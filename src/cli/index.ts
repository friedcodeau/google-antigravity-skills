import * as fs from 'fs';
import * as path from 'path';
import {
  discoverSkills,
  getInstallStatus,
  installSkills,
  PACKAGE_NAME,
  resolveTargetDir,
  uninstallManagedSkills,
} from '../core/skills';
import type { InstallScope } from '../core/types';

function readPackageVersion(): string {
  const candidates = [
    path.resolve(__dirname, '..', 'package.json'),
    path.resolve(__dirname, '..', '..', 'package.json'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(candidate, 'utf8')) as { version?: string };
        if (parsed.version) {
          return parsed.version;
        }
      } catch {
        // continue
      }
    }
  }
  return '0.1.0';
}

function resolveBundledSkillsDir(): string {
  const candidates = [
    path.resolve(__dirname, '..', 'skills'),
    path.resolve(__dirname, '..', '..', 'skills'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Could not locate bundled skills/ directory.');
}

interface ParsedArgs {
  command: string;
  scope: InstallScope;
  workspaceDir?: string;
  customDir?: string;
  skillNames: string[];
  force: boolean;
  dryRun: boolean;
  json: boolean;
  help: boolean;
  version: boolean;
}

function parseArgs(argv: string[]): ParsedArgs {
  const result: ParsedArgs = {
    command: 'help',
    scope: 'global',
    skillNames: [],
    force: false,
    dryRun: false,
    json: false,
    help: false,
    version: false,
  };

  const positional: string[] = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      result.help = true;
    } else if (arg === '-v' || arg === '--version') {
      result.version = true;
    } else if (arg === '-g' || arg === '--global') {
      result.scope = 'global';
    } else if (arg === '-w' || arg === '--workspace') {
      result.scope = 'workspace';
      const next = argv[i + 1];
      if (next && !next.startsWith('-')) {
        result.workspaceDir = next;
        i += 1;
      }
    } else if (arg === '--target' || arg === '--dir') {
      const next = argv[i + 1];
      if (!next) {
        throw new Error(`${arg} requires a directory path.`);
      }
      result.scope = 'custom';
      result.customDir = next;
      i += 1;
    } else if (arg === '--skill' || arg === '--skills' || arg === '-s') {
      const next = argv[i + 1];
      if (!next) {
        throw new Error(`${arg} requires a comma-separated list of skill names.`);
      }
      for (const name of next.split(',').map((s) => s.trim()).filter(Boolean)) {
        result.skillNames.push(name);
      }
      i += 1;
    } else if (arg === '--force' || arg === '-f') {
      result.force = true;
    } else if (arg === '--dry-run') {
      result.dryRun = true;
    } else if (arg === '--json') {
      result.json = true;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown flag: ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  if (positional.length > 0) {
    result.command = positional[0];
  } else if (!result.help && !result.version) {
    result.help = true;
  }

  return result;
}

function printHelp(version: string): void {
  console.log(`${PACKAGE_NAME} v${version}

Single-source CLI for curated Google, Gemini, and Antigravity Agent Skills.

Usage:
  ${PACKAGE_NAME} <command> [options]

Commands:
  install     Install or sync curated skills (defaults to ~/.gemini/config/skills)
  list        List all bundled skills and descriptions
  status      Show install/sync status for global or workspace skills
  doctor      Validate bundled skills and check global/workspace target paths
  uninstall   Remove only skills managed by ${PACKAGE_NAME}

Options:
  -g, --global                 Target Antigravity global directory (~/.gemini/config/skills)
  -w, --workspace [dir]        Target project workspace (<dir or cwd>/.agents/skills)
  --target <dir>               Target a custom directory path (supports ~)
  -s, --skill <a,b>            Filter to specific comma-separated skill names
  -f, --force                  Overwrite locally modified or unmanaged skill folders
  --dry-run                    Preview actions without writing or deleting files
  --json                       Emit machine-readable JSON output
  -v, --version                Print version
  -h, --help                   Show this help message

Examples:
  npx ${PACKAGE_NAME} install
  npx ${PACKAGE_NAME} install --workspace .
  npx ${PACKAGE_NAME} install --skill egm-design-review,google-code-review
  npx ${PACKAGE_NAME} status --json
  npx ${PACKAGE_NAME} uninstall --global`);
}

function main(): void {
  const version = readPackageVersion();
  const args = parseArgs(process.argv.slice(2));

  if (args.version) {
    console.log(version);
    return;
  }
  if (args.help || args.command === 'help') {
    printHelp(version);
    return;
  }

  const skillsDir = resolveBundledSkillsDir();

  if (args.command === 'list') {
    const skills = discoverSkills(skillsDir);
    if (args.json) {
      console.log(
        JSON.stringify(
          skills.map((s) => ({
            name: s.name,
            description: s.description,
            license: s.license,
            files: s.files.length,
          })),
          null,
          2
        )
      );
      return;
    }
    console.log(`Bundled Google Antigravity Skills (${skills.length}):\n`);
    for (const skill of skills) {
      const shortDesc =
        skill.description.length > 96 ? `${skill.description.slice(0, 93)}...` : skill.description;
      console.log(`  ${skill.name.padEnd(26)} ${shortDesc}`);
    }
    return;
  }

  if (args.command === 'doctor') {
    const skills = discoverSkills(skillsDir);
    const globalDir = resolveTargetDir('global');
    const workspaceDir = resolveTargetDir('workspace');
    const report = {
      version,
      bundledSkillsDir: skillsDir,
      bundledCount: skills.length,
      globalDir,
      globalExists: fs.existsSync(globalDir),
      workspaceDir,
      workspaceExists: fs.existsSync(workspaceDir),
      status: 'ok',
    };
    if (args.json) {
      console.log(JSON.stringify(report, null, 2));
      return;
    }
    console.log(`Doctor OK (${PACKAGE_NAME} v${version})`);
    console.log(`  Bundled skills:  ${skills.length} validated (${skillsDir})`);
    console.log(`  Global target:   ${globalDir} (${report.globalExists ? 'exists' : 'not created yet'})`);
    console.log(`  Workspace target:${workspaceDir} (${report.workspaceExists ? 'exists' : 'not created yet'})`);
    return;
  }

  const targetDir = resolveTargetDir(args.scope, {
    workspaceDir: args.workspaceDir,
    customDir: args.customDir,
  });

  if (args.command === 'status') {
    const statuses = getInstallStatus(skillsDir, targetDir);
    if (args.json) {
      console.log(
        JSON.stringify(
          {
            targetDir,
            skills: statuses.map((s) => ({
              name: s.skill.name,
              state: s.state,
              targetPath: s.targetPath,
            })),
          },
          null,
          2
        )
      );
      return;
    }
    console.log(`Skills status in ${targetDir}:\n`);
    for (const entry of statuses) {
      console.log(`  ${entry.skill.name.padEnd(26)} [${entry.state}]`);
    }
    return;
  }

  if (args.command === 'install' || args.command === 'sync') {
    const res = installSkills(skillsDir, targetDir, {
      skillNames: args.skillNames.length > 0 ? args.skillNames : undefined,
      force: args.force,
      dryRun: args.dryRun,
      packageVersion: version,
    });
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    const prefix = res.dryRun ? '[dry-run] ' : '';
    console.log(`${prefix}Synced skills -> ${res.targetDir}\n`);
    for (const item of res.actions) {
      console.log(`  ${item.name.padEnd(26)} ${item.action}`);
    }
    const skipped = res.actions.filter(
      (a) => a.action === 'skipped-modified' || a.action === 'skipped-unmanaged'
    );
    if (skipped.length > 0) {
      console.log('\nRe-run with --force to overwrite skipped local/unmanaged skill directories.');
    }
    return;
  }

  if (args.command === 'uninstall' || args.command === 'remove') {
    const res = uninstallManagedSkills(targetDir, {
      skillNames: args.skillNames.length > 0 ? args.skillNames : undefined,
      dryRun: args.dryRun,
    });
    if (args.json) {
      console.log(JSON.stringify(res, null, 2));
      return;
    }
    const prefix = res.dryRun ? '[dry-run] ' : '';
    if (res.removed.length === 0) {
      console.log(`${prefix}No managed skills found to remove in ${res.targetDir}.`);
    } else {
      console.log(`${prefix}Removed ${res.removed.length} managed skill(s) from ${res.targetDir}:`);
      for (const name of res.removed) {
        console.log(`  - ${name}`);
      }
    }
    return;
  }

  throw new Error(`Unknown command: ${args.command}. Run "${PACKAGE_NAME} --help" for usage.`);
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Error: ${message}`);
  process.exit(1);
}
