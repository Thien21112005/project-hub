import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import type { LauncherRepository } from '@main/repositories/launcher.repo';
import type { IpcErrorCode } from '@shared/types/ipc';
import type { LauncherDto, UpsertLauncherInput } from '@shared/types/project';

export class LauncherError extends Error {
  constructor(
    public readonly code: IpcErrorCode,
    message: string
  ) {
    super(message);
    this.name = 'LauncherError';
  }
}

export interface LauncherExecutor {
  exists: (targetPath: string) => boolean;
  openFolder: (folderPath: string) => Promise<void>;
  spawnProcess: (exePath: string, args: string[]) => void;
}

export function expandEnvPath(rawPath: string, env: NodeJS.ProcessEnv = process.env): string {
  return rawPath.replace(/%([^%]+)%/g, (full, varName: string) => env[varName] ?? full);
}

/**
 * Tokenizes argsTemplate without invoking a shell.
 * Supports quoted tokens and substitutes `{path}` safely as a single argument
 * (preserving spaces in Windows paths).
 */
export function buildLauncherArgs(argsTemplate: string, folderPath: string): string[] {
  const trimmed = argsTemplate.trim();
  if (!trimmed) return [folderPath];

  const tokens: string[] = [];
  const regex = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(trimmed)) !== null) {
    const raw = match[1] ?? match[2] ?? match[3] ?? '';
    tokens.push(raw.replaceAll('{path}', folderPath));
  }

  return tokens.length > 0 ? tokens : [folderPath];
}

export function createDefaultExecutor(
  openPathFn: (target: string) => Promise<string>
): LauncherExecutor {
  return {
    exists: (targetPath: string) => fs.existsSync(targetPath),
    openFolder: async (folderPath: string) => {
      const errorMsg = await openPathFn(folderPath);
      if (errorMsg) {
        throw new LauncherError('LAUNCH_FAILED', errorMsg);
      }
    },
    spawnProcess: (exePath: string, args: string[]) => {
      const child = spawn(exePath, args, {
        shell: false,
        detached: true,
        stdio: 'ignore'
      });
      child.unref();
    }
  };
}

export class LauncherService {
  constructor(
    private readonly launcherRepo: LauncherRepository,
    private readonly executor: LauncherExecutor
  ) {}

  list(): LauncherDto[] {
    return this.launcherRepo.list().map((item) => ({
      ...item,
      pathExists: this.validatePath(item.exePath)
    }));
  }

  upsert(input: UpsertLauncherInput): LauncherDto {
    const saved = this.launcherRepo.upsert(input);
    return {
      ...saved,
      pathExists: this.validatePath(saved.exePath)
    };
  }

  remove(id: number): boolean {
    return this.launcherRepo.remove(id);
  }

  validatePath(targetPath: string): boolean {
    if (!targetPath.trim()) return false;
    const resolved = path.normalize(expandEnvPath(targetPath.trim()));
    return this.executor.exists(resolved);
  }

  async openFolder(folderPath: string): Promise<void> {
    const normalized = path.normalize(expandEnvPath(folderPath.trim()));
    if (!this.executor.exists(normalized)) {
      throw new LauncherError('FOLDER_NOT_FOUND', `Thư mục không tồn tại: ${normalized}`);
    }
    await this.executor.openFolder(normalized);
  }

  openWithLauncher(launcherId: number, folderPath: string): void {
    const launcher = this.launcherRepo.getById(launcherId);
    if (!launcher) {
      throw new LauncherError('LAUNCHER_NOT_FOUND', `Không tìm thấy launcher #${launcherId}`);
    }

    const exePath = path.normalize(expandEnvPath(launcher.exePath.trim()));
    if (!this.executor.exists(exePath)) {
      throw new LauncherError(
        'LAUNCHER_NOT_FOUND',
        `File thực thi của ${launcher.name} không tồn tại: ${exePath}`
      );
    }

    const normalizedFolder = path.normalize(expandEnvPath(folderPath.trim()));
    if (!this.executor.exists(normalizedFolder)) {
      throw new LauncherError('FOLDER_NOT_FOUND', `Thư mục dự án không tồn tại: ${normalizedFolder}`);
    }

    const args = buildLauncherArgs(launcher.argsTemplate, normalizedFolder);
    this.executor.spawnProcess(exePath, args);
  }
}
