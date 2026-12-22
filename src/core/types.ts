export type InstallScope = 'global' | 'workspace' | 'custom';

export type SkillSyncState = 'installed' | 'outdated' | 'modified' | 'unmanaged' | 'not-installed';

export interface SkillFrontmatter {
  name: string;
  description: string;
  license?: string;
}

export interface SkillRecord {
  name: string;
  description: string;
  license?: string;
  dirPath: string;
  skillFilePath: string;
  files: string[];
  contentHash: string;
}

export interface ManagedSkillEntry {
  contentHash: string;
  installedAt: string;
}

export interface SyncManifest {
  schemaVersion: 1;
  packageName: string;
  packageVersion: string;
  updatedAt: string;
  skills: Record<string, ManagedSkillEntry>;
}

export interface SkillStatusEntry {
  skill: SkillRecord;
  state: SkillSyncState;
  installedHash?: string;
  targetPath: string;
}

export interface InstallOptions {
  skillNames?: string[];
  force?: boolean;
  dryRun?: boolean;
  packageVersion?: string;
}

export interface InstallAction {
  name: string;
  action: 'installed' | 'updated' | 'unchanged' | 'skipped-modified' | 'skipped-unmanaged';
  targetPath: string;
}

export interface InstallResult {
  targetDir: string;
  dryRun: boolean;
  actions: InstallAction[];
}

export interface UninstallOptions {
  skillNames?: string[];
  dryRun?: boolean;
}

export interface UninstallResult {
  targetDir: string;
  dryRun: boolean;
  removed: string[];
  skipped: string[];
}
