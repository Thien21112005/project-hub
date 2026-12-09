import type { CategoryRepository } from '@main/repositories/category.repo';
import type { ProjectRepository } from '@main/repositories/project.repo';
import type { SettingRepository } from '@main/repositories/setting.repo';
import type {
  CreateProjectInput,
  ProjectDto,
  ProjectFilter,
  UpdateProjectInput
} from '@shared/types/project';

const ACTIVE_STATUS_NAME = 'Đang làm';
const DROPPED_STATUS_NAME = 'Đã bỏ';

export class ProjectService {
  constructor(
    private readonly projectRepo: ProjectRepository,
    private readonly categoryRepo: CategoryRepository,
    private readonly settingRepo: SettingRepository
  ) {}

  list(filter?: ProjectFilter): ProjectDto[] {
    return this.projectRepo.list(filter);
  }

  getById(id: number): ProjectDto | undefined {
    return this.projectRepo.getById(id);
  }

  private isWipExceeded(): boolean {
    const activeStatus = this.categoryRepo.findByGroupAndName('status', ACTIVE_STATUS_NAME);
    if (!activeStatus) return false;
    const { wipLimit } = this.settingRepo.getAll();
    const activeProjects = this.projectRepo.list({
      statusId: activeStatus.id,
      includeArchived: false
    });
    return activeProjects.length > wipLimit;
  }

  create(input: CreateProjectInput): { project: ProjectDto; wipExceeded: boolean } {
    const project = this.projectRepo.create(input);
    return {
      project,
      wipExceeded: this.isWipExceeded()
    };
  }

  update(
    id: number,
    input: UpdateProjectInput
  ): { project: ProjectDto; wipExceeded: boolean } | undefined {
    const project = this.projectRepo.update(id, input);
    if (!project) return undefined;
    return {
      project,
      wipExceeded: this.isWipExceeded()
    };
  }

  archive(id: number): ProjectDto | undefined {
    const droppedStatus = this.categoryRepo.findByGroupAndName('status', DROPPED_STATUS_NAME);
    return this.projectRepo.update(id, {
      archived: true,
      ...(droppedStatus ? { statusId: droppedStatus.id } : {})
    });
  }

  hardDelete(id: number): boolean {
    return this.projectRepo.hardDelete(id);
  }
}
