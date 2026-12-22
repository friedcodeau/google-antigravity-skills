import * as path from 'path';
import {
  discoverSkills,
  getInstallStatus,
  installSkills,
  resolveTargetDir,
  uninstallManagedSkills,
} from './core/skills';
import type {
  InstallOptions,
  InstallResult,
  InstallScope,
  SkillRecord,
  SkillStatusEntry,
  UninstallOptions,
  UninstallResult,
} from './core/types';

export type {
  InstallAction,
  InstallOptions,
  InstallResult,
  InstallScope,
  ManagedSkillEntry,
  SkillFrontmatter,
  SkillRecord,
  SkillStatusEntry,
  SkillSyncState,
  SyncManifest,
  UninstallOptions,
  UninstallResult,
} from './core/types';

export {
  computeDirectoryHash,
  discoverSkills,
  expandHome,
  getInstallStatus,
  installSkills,
  MANIFEST_FILENAME,
  PACKAGE_NAME,
  parseSkillFrontmatter,
  readManifest,
  resolveTargetDir,
  uninstallManagedSkills,
} from './core/skills';

/**
 * Resolves the bundled `skills/` directory shipped alongside this package.
 */
export function getBundledSkillsDir(): string {
  return path.resolve(__dirname, '..', 'skills');
}

/**
 * Lists all curated Google/Gemini/Antigravity skills bundled in this package.
 */
export function listBundledSkills(): SkillRecord[] {
  return discoverSkills(getBundledSkillsDir());
}

/**
 * Installs bundled skills into the requested scope (`global`, `workspace`, or `custom`).
 */
export function syncBundledSkills(
  scope: InstallScope = 'global',
  options?: InstallOptions & { workspaceDir?: string; customDir?: string }
): InstallResult {
  const targetDir = resolveTargetDir(scope, {
    workspaceDir: options?.workspaceDir,
    customDir: options?.customDir,
  });
  return installSkills(getBundledSkillsDir(), targetDir, options);
}

/**
 * Checks sync status of bundled skills in the requested scope.
 */
export function checkBundledStatus(
  scope: InstallScope = 'global',
  options?: { workspaceDir?: string; customDir?: string }
): SkillStatusEntry[] {
  const targetDir = resolveTargetDir(scope, {
    workspaceDir: options?.workspaceDir,
    customDir: options?.customDir,
  });
  return getInstallStatus(getBundledSkillsDir(), targetDir);
}

/**
 * Removes managed skills installed by this package from the requested scope.
 */
export function removeBundledSkills(
  scope: InstallScope = 'global',
  options?: UninstallOptions & { workspaceDir?: string; customDir?: string }
): UninstallResult {
  const targetDir = resolveTargetDir(scope, {
    workspaceDir: options?.workspaceDir,
    customDir: options?.customDir,
  });
  return uninstallManagedSkills(targetDir, options);
}
