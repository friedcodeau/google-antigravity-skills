import * as vscode from 'vscode';
import { getInstallStatus } from '../core/skills';
import type { SkillRecord, SkillSyncState } from '../core/types';

export class SkillTreeItem extends vscode.TreeItem {
  constructor(
    public readonly skill: SkillRecord,
    public readonly globalState: SkillSyncState,
    public readonly workspaceState?: SkillSyncState
  ) {
    super(skill.name, vscode.TreeItemCollapsibleState.None);
    this.contextValue = 'skill';
    this.description = formatStatusLabel(globalState, workspaceState);
    this.tooltip = buildTooltip(skill, globalState, workspaceState);
    this.iconPath = selectIcon(globalState, workspaceState);
    this.command = {
      command: 'googleAntigravitySkills.openSkill',
      title: 'View Skill Instructions',
      arguments: [this],
    };
  }
}

function formatStatusLabel(globalState: SkillSyncState, workspaceState?: SkillSyncState): string {
  const parts: string[] = [];
  if (globalState === 'installed') {
    parts.push('Global');
  } else if (globalState === 'outdated') {
    parts.push('Global (Update)');
  } else if (globalState === 'modified') {
    parts.push('Global (Modified)');
  } else if (globalState === 'unmanaged') {
    parts.push('Global (Custom)');
  }

  if (workspaceState === 'installed') {
    parts.push('Workspace');
  } else if (workspaceState === 'outdated') {
    parts.push('Workspace (Update)');
  } else if (workspaceState === 'modified') {
    parts.push('Workspace (Modified)');
  }

  return parts.length > 0 ? parts.join(' • ') : 'Not synced';
}

function selectIcon(globalState: SkillSyncState, workspaceState?: SkillSyncState): vscode.ThemeIcon {
  if (globalState === 'outdated' || workspaceState === 'outdated') {
    return new vscode.ThemeIcon('cloud-download', new vscode.ThemeColor('charts.yellow'));
  }
  if (globalState === 'installed' || workspaceState === 'installed') {
    return new vscode.ThemeIcon('pass-filled', new vscode.ThemeColor('charts.green'));
  }
  if (globalState === 'modified' || workspaceState === 'modified') {
    return new vscode.ThemeIcon('edit', new vscode.ThemeColor('charts.blue'));
  }
  return new vscode.ThemeIcon('sparkle');
}

function buildTooltip(
  skill: SkillRecord,
  globalState: SkillSyncState,
  workspaceState?: SkillSyncState
): vscode.MarkdownString {
  const md = new vscode.MarkdownString(undefined, true);
  md.appendMarkdown(`### ${skill.name}\n\n`);
  md.appendMarkdown(`${skill.description}\n\n`);
  md.appendMarkdown(`- **Global status:** \`${globalState}\`\n`);
  if (workspaceState) {
    md.appendMarkdown(`- **Workspace status:** \`${workspaceState}\`\n`);
  }
  md.appendMarkdown(`- **Files bundled:** ${skill.files.length}\n`);
  return md;
}

export class SkillsTreeProvider implements vscode.TreeDataProvider<SkillTreeItem> {
  private readonly _onDidChangeTreeData = new vscode.EventEmitter<SkillTreeItem | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(
    private readonly skillsRoot: string,
    private readonly getGlobalDir: () => string,
    private readonly getWorkspaceDir: () => string | undefined
  ) {}

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: SkillTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: SkillTreeItem): SkillTreeItem[] {
    if (element) {
      return [];
    }
    const globalStatuses = getInstallStatus(this.skillsRoot, this.getGlobalDir());
    const wsDir = this.getWorkspaceDir();
    const wsMap = new Map<string, SkillSyncState>();
    if (wsDir) {
      for (const entry of getInstallStatus(this.skillsRoot, wsDir)) {
        wsMap.set(entry.skill.name, entry.state);
      }
    }

    return globalStatuses.map(
      (entry) => new SkillTreeItem(entry.skill, entry.state, wsMap.get(entry.skill.name))
    );
  }
}
