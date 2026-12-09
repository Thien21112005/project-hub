import ExcelJS from 'exceljs';
import type Database from 'better-sqlite3';
import type { CategoryRepository } from '@main/repositories/category.repo';
import type { ProjectRepository } from '@main/repositories/project.repo';
import { createProjectSchema } from '@shared/schemas/project.schema';
import type {
  CategoryGroup,
  CreateProjectInput,
  ExcelImportPreview,
  ExcelImportResult,
  ExcelImportRowError
} from '@shared/types/project';

interface ParsedProjectRow {
  rowNumber: number;
  code?: string;
  input: CreateProjectInput;
}

function cellToString(value: ExcelJS.CellValue): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'object') {
    if ('text' in value && typeof value.text === 'string') return value.text.trim();
    if ('result' in value && value.result !== undefined) return cellToString(value.result);
    if ('richText' in value && Array.isArray(value.richText)) {
      return value.richText.map((r) => r.text).join('').trim();
    }
    return '';
  }
  return String(value).trim();
}

function parseProgress(raw: string): number {
  if (!raw) return 0;
  const cleaned = raw.replace('%', '').trim();
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return 0;
  // Excel percentage cells often store 0.65 for 65%
  const normalized = num > 0 && num <= 1 && !raw.includes('%') ? Math.round(num * 100) : Math.round(num);
  return Math.max(0, Math.min(100, normalized));
}

function normalizeHeader(h: string): string {
  return h
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function normalizeDate(raw: string): string | null {
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(raw);
  if (dmy?.[1] && dmy[2] && dmy[3]) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  return null;
}

export class ExcelImportService {
  constructor(
    private readonly projectRepo: ProjectRepository,
    private readonly categoryRepo: CategoryRepository,
    private readonly sqlite: Database.Database
  ) {}

  private resolveCategoryId(group: CategoryGroup, name: string, autoCreate: boolean): number | null {
    if (!name.trim()) return null;
    const found = this.categoryRepo.findByGroupAndName(group, name);
    if (found) return found.id;
    if (!autoCreate) return null;
    return this.categoryRepo.create({ group, name: name.trim(), color: '#64748B' }).id;
  }

  private async parseWorkbook(
    filePath: string,
    autoCreateCategories: boolean
  ): Promise<{ rows: ParsedProjectRow[]; duplicateCodes: string[]; errors: ExcelImportRowError[] }> {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(filePath);

    const sheet =
      workbook.worksheets.find((ws) => normalizeHeader(ws.name).includes('du an')) ??
      workbook.worksheets[0];

    if (!sheet) {
      return {
        rows: [],
        duplicateCodes: [],
        errors: [{ row: 1, reason: 'Không tìm thấy worksheet nào trong file Excel' }]
      };
    }

    const headerRow = sheet.getRow(1);
    const colMap = new Map<string, number>();
    headerRow.eachCell((cell, colNumber) => {
      const key = normalizeHeader(cellToString(cell.value));
      if (key) colMap.set(key, colNumber);
    });

    const getCol = (row: ExcelJS.Row, ...candidates: string[]): string => {
      for (const candidate of candidates) {
        for (const [header, colIdx] of colMap.entries()) {
          if (header.includes(candidate)) {
            return cellToString(row.getCell(colIdx).value);
          }
        }
      }
      return '';
    };

    const parsedRows: ParsedProjectRow[] = [];
    const duplicateCodes: string[] = [];
    const errors: ExcelImportRowError[] = [];
    const seenCodesInFile = new Set<string>();

    for (let r = 2; r <= sheet.rowCount; r++) {
      const row = sheet.getRow(r);
      const name = getCol(row, 'ten du an', 'name');
      const code = getCol(row, 'ma', 'code');
      const nextStep = getCol(row, 'buoc tiep theo', 'next step', 'nextstep');

      // Skip completely empty rows
      if (!name && !code && !nextStep) continue;

      if (code) {
        const existsInDb = this.projectRepo.getByCode(code);
        if (existsInDb || seenCodesInFile.has(code)) {
          duplicateCodes.push(code);
          continue;
        }
        seenCodesInFile.add(code);
      }

      const techRaw = getCol(row, 'tech stack', 'tech');
      const techStack = techRaw
        ? techRaw
            .split(/[,;|]/)
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      const linkOrFolder = getCol(row, 'thu muc', 'folder');
      const repoOrLink = getCol(row, 'repo', 'link');
      const repoUrl = /^https?:\/\//.test(repoOrLink) ? repoOrLink : null;
      const folderPath = linkOrFolder || (!repoUrl && repoOrLink ? repoOrLink : null);

      const candidate = {
        name,
        typeId: this.resolveCategoryId('type', getCol(row, 'loai', 'type'), autoCreateCategories),
        sizeId: this.resolveCategoryId('size', getCol(row, 'quy mo', 'size'), autoCreateCategories),
        statusId: this.resolveCategoryId(
          'status',
          getCol(row, 'trang thai', 'status'),
          autoCreateCategories
        ),
        priorityId: this.resolveCategoryId(
          'priority',
          getCol(row, 'uu tien', 'priority'),
          autoCreateCategories
        ),
        progress: parseProgress(getCol(row, 'tien do', 'progress')),
        description: getCol(row, 'mo ta', 'description') || null,
        nextStep: nextStep || null,
        startDate: normalizeDate(getCol(row, 'ngay bat dau', 'start')),
        deadline: normalizeDate(getCol(row, 'deadline', 'han')),
        folderPath,
        repoUrl,
        notes: getCol(row, 'ghi chu', 'notes') || null,
        techStack
      };

      const validated = createProjectSchema.safeParse(candidate);
      if (!validated.success) {
        errors.push({
          row: r,
          reason: validated.error.issues.map((i) => i.message).join('; ')
        });
        continue;
      }

      parsedRows.push({
        rowNumber: r,
        code: code || undefined,
        input: validated.data
      });
    }

    return { rows: parsedRows, duplicateCodes, errors };
  }

  async preview(filePath: string): Promise<ExcelImportPreview> {
    const { rows, duplicateCodes, errors } = await this.parseWorkbook(filePath, false);
    return {
      totalRows: rows.length + duplicateCodes.length + errors.length,
      validRows: rows.length,
      duplicateCodes,
      errors
    };
  }

  async importFile(filePath: string): Promise<ExcelImportResult> {
    const { rows, duplicateCodes, errors } = await this.parseWorkbook(filePath, true);

    const runTx = this.sqlite.transaction(() => {
      let imported = 0;
      for (const item of rows) {
        this.projectRepo.create(item.input, item.code);
        imported += 1;
      }
      return imported;
    });

    const imported = runTx();
    return {
      imported,
      skipped: duplicateCodes.length,
      errors
    };
  }
}
