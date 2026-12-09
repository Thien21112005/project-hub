import type { ProjectHubApi } from '@shared/types/ipc';

declare global {
  interface Window {
    projectHub: ProjectHubApi;
  }
}

