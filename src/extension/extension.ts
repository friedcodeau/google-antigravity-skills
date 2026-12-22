import * as path from 'path';
import * as vscode from 'vscode';
import {
  discoverSkills,
  installSkills,
  resolveTargetDir,
  uninstallManagedSkills,
} from '../core/skills';
import type { InstallResult } from '../core/types';
import { SkillsTreeProvider, SkillTreeItem } from './skillsTreeProvider';

const LAST_VERSION_KEY = 'googleAntigravitySkills.lastPromptedVersion';

function getConfiguredGlobalDir(): string {
  const cfg = vscode.workspace.getConfiguration('googleAntigravitySkills');
  const custom = cfg.get<string>('globalSkillsPath', '').trim();
  return resolveTargetDir('global', { customDir: custom || undefined });
}

function getActiveWorkspaceSkillsDir(): string | undefined {
  const folder = vscode.workspace.workspaceFolders?.[0];
  if (!folder) {
    return undefined;
  }
  return resolveTargetDir('workspace', { workspaceDir: folder.uri.fsPath });
}

function summarizeResult(result: InstallResult): string {
  const installed = result.actions.filter((a) => a.action === 'installed').length;
  const updated = result.actions.filter((a) => a.action === 'updated').length;
  const unchanged = result.actions.filter((a) => a.action === 'unchanged').length;
  const skipped = result.actions.filter(
    (a) => a.action === 'skipped-modified' || a.action === 'skipped-unmanaged'
  ).length;

  const parts: string[] = [];
  if (installed > 0) parts.push(`${installed} installed`);
  if (updated > 0) parts.push(`${updated} updated`);
  if (unchanged > 0) parts.push(`${unchanged} already up to date`);
  if (skipped > 0) parts.push(`${skipped} skipped (local changes)`);

  return `${parts.join(', ')} -> ${result.targetDir}`;
}

async function runSyncWithConflictPrompt(
  skillsRoot: string,
  targetDir: string,
  version: string,
  skillNames?: string[]
): Promise<InstallResult> {
  const result = installSkills(skillsRoot, targetDir, {
    skillNames,
    packageVersion: version,
  });

  const skipped = result.actions.filter(
    (a) => a.action === 'skipped-modified' || a.action === 'skipped-unmanaged'
  );
  if (skipped.length > 0) {
    const names = skipped.map((s) => s.name).join(', ');
    const choice = await vscode.window.showWarningMessage(
      `Skipped ${skipped.length} skill(s) with local/unmanaged changes (${names}). Overwrite them with bundled versions?`,
      'Overwrite',
      'Keep Local'
    );
    if (choice === 'Overwrite') {
      return installSkills(skillsRoot, targetDir, {
        skillNames: skipped.map((s) => s.name),
        force: true,
        packageVersion: version,
      });
    }
  }
  return result;
}

export function activate(context: vscode.ExtensionContext): void {
  const skillsRoot = path.join(context.extensionPath, 'skills');
  const version = (context.extension.packageJSON as { version?: string }).version ?? '0.1.0';

  const treeProvider = new SkillsTreeProvider(
    skillsRoot,
    getConfiguredGlobalDir,
    getActiveWorkspaceSkillsDir
  );

  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('googleAntigravitySkills.catalog', treeProvider)
  );

  const installGlobalCmd = vscode.commands.registerCommand(
    'googleAntigravitySkills.installGlobal',
    async () => {
      try {
        const targetDir = getConfiguredGlobalDir();
        const result = await runSyncWithConflictPrompt(skillsRoot, targetDir, version);
        treeProvider.refresh();
        vscode.window.showInformationMessage(`Google Antigravity Skills: ${summarizeResult(result)}`);
      } catch (err) {
        vscode.window.showErrorMessage(
          `Failed to sync global skills: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }
  );

  const installWorkspaceCmd = vscode.commands.registerCommand(
    'googleAntigravitySkills.installWorkspace',
    async () => {
      const targetDir = getActiveWorkspaceSkillsDir();
      if (!targetDir) {
        vscode.window.showWarningMessage(
          'Open a workspace folder first to install skills into .agents/skills.'
        );
        return;
      }
      try {
        const result = await runSyncWithConflictPrompt(skillsRoot, targetDir, version);
        treeProvider.refresh();
        vscode.window.showInformationMessage(`Google Antigravity Skills: ${summarizeResult(result)}`);
      } catch (err) {
        vscode.window.showErrorMessage(
          `Failed to sync workspace skills: ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }
  );

  const installSelectedCmd = vscode.commands.registerCommand(
    'googleAntigravitySkills.installSelected',
    async () => {
      const skills = discoverSkills(skillsRoot);
      const picked = await vscode.window.showQuickPick(
        skills.map((s) => ({
          label: s.name,
          description: s.description.slice(0, 90),
          picked: true,
        })),
        {
          canPickMany: true,
          title: 'Select Google Antigravity Skills to Install',
          placeHolder: 'Choose one or more skills',
        }
      );
      if (!picked || picked.length === 0) {
        return;
      }

      const scopeChoice = await vscode.window.showQuickPick(
        [
          {
            label: 'Global (~/.gemini/config/skills)',
            description: 'Available across all Antigravity projects on this machine',
            scope: 'global' as const,
          },
          {
            label: 'Workspace (.agents/skills)',
            description: 'Scoped to the currently open project folder',
            scope: 'workspace' as const,
          },
        ],
        { title: 'Choose Target Scope' }
      );
      if (!scopeChoice) {
        return;
      }

      const targetDir =
        scopeChoice.scope === 'global' ? getConfiguredGlobalDir() : getActiveWorkspaceSkillsDir();
      if (!targetDir) {
        vscode.window.showWarningMessage(
          'Open a workspace folder first to install skills into .agents/skills.'
        );
        return;
      }

      const result = await runSyncWithConflictPrompt(
        skillsRoot,
        targetDir,
        version,
        picked.map((p) => p.label)
      );
      treeProvider.refresh();
      vscode.window.showInformationMessage(`Google Antigravity Skills: ${summarizeResult(result)}`);
    }
  );

  const installSingleGlobalCmd = vscode.commands.registerCommand(
    'googleAntigravitySkills.installSingleGlobal',
    async (item?: SkillTreeItem) => {
      if (!item) return;
      const targetDir = getConfiguredGlobalDir();
      const result = await runSyncWithConflictPrompt(skillsRoot, targetDir, version, [
        item.skill.name,
      ]);
      treeProvider.refresh();
      vscode.window.showInformationMessage(`Google Antigravity Skills: ${summarizeResult(result)}`);
    }
  );

  const installSingleWorkspaceCmd = vscode.commands.registerCommand(
    'googleAntigravitySkills.installSingleWorkspace',
    async (item?: SkillTreeItem) => {
      if (!item) return;
      const targetDir = getActiveWorkspaceSkillsDir();
      if (!targetDir) {
        vscode.window.showWarningMessage(
          'Open a workspace folder first to install skills into .agents/skills.'
        );
        return;
      }
      const result = await runSyncWithConflictPrompt(skillsRoot, targetDir, version, [
        item.skill.name,
      ]);
      treeProvider.refresh();
      vscode.window.showInformationMessage(`Google Antigravity Skills: ${summarizeResult(result)}`);
    }
  );

  const openSkillCmd = vscode.commands.registerCommand(
    'googleAntigravitySkills.openSkill',
    async (item?: SkillTreeItem) => {
      let skillFilePath = item?.skill.skillFilePath;
      if (!skillFilePath) {
        const skills = discoverSkills(skillsRoot);
        const picked = await vscode.window.showQuickPick(
          skills.map((s) => ({
            label: s.name,
            description: s.description.slice(0, 90),
            skillFilePath: s.skillFilePath,
          })),
          { title: 'Open Google Antigravity Skill Instructions' }
        );
        if (!picked) return;
        skillFilePath = picked.skillFilePath;
      }
      const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(skillFilePath));
      await vscode.window.showTextDocument(doc, { preview: true });
    }
  );

  const uninstallGlobalCmd = vscode.commands.registerCommand(
    'googleAntigravitySkills.uninstallGlobal',
    async () => {
      const targetDir = getConfiguredGlobalDir();
      const confirm = await vscode.window.showWarningMessage(
        `Remove all managed Google Antigravity skills from ${targetDir}? (Your custom skills will not be touched.)`,
        { modal: true },
        'Uninstall'
      );
      if (confirm !== 'Uninstall') {
        return;
      }
      const res = uninstallManagedSkills(targetDir);
      treeProvider.refresh();
      vscode.window.showInformationMessage(
        res.removed.length > 0
          ? `Removed ${res.removed.length} managed skill(s) from ${targetDir}.`
          : `No managed skills found in ${targetDir}.`
      );
    }
  );

  const refreshCmd = vscode.commands.registerCommand('googleAntigravitySkills.refresh', () => {
    treeProvider.refresh();
  });

  context.subscriptions.push(
    installGlobalCmd,
    installWorkspaceCmd,
    installSelectedCmd,
    installSingleGlobalCmd,
    installSingleWorkspaceCmd,
    openSkillCmd,
    uninstallGlobalCmd,
    refreshCmd
  );

  void handleStartupSync(context, skillsRoot, version, treeProvider);
}

async function handleStartupSync(
  context: vscode.ExtensionContext,
  skillsRoot: string,
  version: string,
  treeProvider: SkillsTreeProvider
): Promise<void> {
  const lastVersion = context.globalState.get<string>(LAST_VERSION_KEY);
  if (lastVersion === version) {
    return;
  }

  const cfg = vscode.workspace.getConfiguration('googleAntigravitySkills');
  const autoSync = cfg.get<boolean>('autoSyncGlobal', false);

  if (autoSync) {
    try {
      const targetDir = getConfiguredGlobalDir();
      const result = installSkills(skillsRoot, targetDir, { packageVersion: version });
      await context.globalState.update(LAST_VERSION_KEY, version);
      treeProvider.refresh();
      const changed = result.actions.filter(
        (a) => a.action === 'installed' || a.action === 'updated'
      ).length;
      if (changed > 0) {
        vscode.window.showInformationMessage(
          `Google Antigravity Skills v${version}: auto-synced ${changed} skill(s) to ${targetDir}.`
        );
      }
    } catch {
      // Do not surface noisy errors during background startup
    }
    return;
  }

  await context.globalState.update(LAST_VERSION_KEY, version);
  const label = lastVersion
    ? `Google Antigravity Skills updated to v${version}. Sync updated skills now?`
    : `Google Antigravity Skills v${version} installed. Sync curated Google skills to Antigravity?`;

  const choice = await vscode.window.showInformationMessage(
    label,
    'Sync Globally (~/.gemini/config/skills)',
    'Sync to Workspace (.agents/skills)',
    'Later'
  );
  if (choice === 'Sync Globally (~/.gemini/config/skills)') {
    await vscode.commands.executeCommand('googleAntigravitySkills.installGlobal');
  } else if (choice === 'Sync to Workspace (.agents/skills)') {
    await vscode.commands.executeCommand('googleAntigravitySkills.installWorkspace');
  }
}

export function deactivate(): void {
  // Nothing to clean up
}
