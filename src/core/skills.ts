import * as crypto from 'crypto';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import type {
  InstallAction,
  InstallOptions,
  InstallResult,
  InstallScope,
  SkillFrontmatter,
  SkillRecord,
  SkillStatusEntry,
  SkillSyncState,
  SyncManifest,
  UninstallOptions,
  UninstallResult,
} from './types';

export const PACKAGE_NAME = 'google-antigravity-skills';
export const MANIFEST_FILENAME = '.google-antigravity-skills-manifest.json';
const VALID_SKILL_NAME_RE = /^[a-z0-9-]+$/;

/**
 * Expands a leading `~` or `~/` (or `~\` on Windows) to the user's home directory.
 */
export function expandHome(inputPath: string, homeDir: string = os.homedir()): string {
  if (inputPath === '~') {
    return homeDir;
  }
  if (inputPath.startsWith('~/') || inputPath.startsWith('~\\')) {
    return path.join(homeDir, inputPath.slice(2));
  }
  return inputPath;
}

/**
 * Resolves the target skills directory for a given install scope.
 */
export function resolveTargetDir(
  scope: InstallScope,
  options?: { workspaceDir?: string; customDir?: string; homeDir?: string }
): string {
  const homeDir = options?.homeDir ?? os.homedir();
  if (scope === 'global') {
    if (options?.customDir && options.customDir.trim().length > 0) {
      return path.resolve(expandHome(options.customDir.trim(), homeDir));
    }
    return path.join(homeDir, '.gemini', 'config', 'skills');
  }
  if (scope === 'workspace') {
    const base = options?.workspaceDir ? path.resolve(options.workspaceDir) : process.cwd();
    return path.join(base, '.agents', 'skills');
  }
  if (!options?.customDir || options.customDir.trim().length === 0) {
    throw new Error('customDir is required when scope is "custom".');
  }
  return path.resolve(expandHome(options.customDir.trim(), homeDir));
}

/**
 * Parses top-level YAML frontmatter fields (`name`, `description`, `license`)
 * from a SKILL.md document without external YAML dependencies.
 */
export function parseSkillFrontmatter(markdown: string, sourceLabel: string): SkillFrontmatter {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    throw new Error(`Missing YAML frontmatter opening delimiter in ${sourceLabel}`);
  }
  const endIdx = normalized.indexOf('\n---', 4);
  if (endIdx === -1) {
    throw new Error(`Missing YAML frontmatter closing delimiter in ${sourceLabel}`);
  }
  const block = normalized.slice(4, endIdx);
  const lines = block.split('\n');

  const fields: Record<string, string> = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const topMatch = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line);
    if (!topMatch) {
      i += 1;
      continue;
    }
    const key = topMatch[1];
    const rawVal = topMatch[2].trim();

    if (rawVal === '>' || rawVal === '>-' || rawVal === '|' || rawVal === '|-') {
      const folded = rawVal.startsWith('>');
      const collected: string[] = [];
      i += 1;
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        collected.push(lines[i].trim());
        i += 1;
      }
      const joined = folded
        ? collected.filter((l) => l.length > 0).join(' ')
        : collected.join('\n').trim();
      fields[key] = joined.trim();
      continue;
    }

    if (rawVal === '') {
      // Nested map or sequence (e.g., metadata:); skip indented children.
      i += 1;
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        i += 1;
      }
      continue;
    }

    fields[key] = unquoteYamlString(rawVal);
    i += 1;
  }

  const name = (fields.name ?? '').trim();
  const description = (fields.description ?? '').trim();
  const license = fields.license?.trim() || undefined;

  if (!name) {
    throw new Error(`Missing required "name" field in frontmatter of ${sourceLabel}`);
  }
  if (!VALID_SKILL_NAME_RE.test(name)) {
    throw new Error(
      `Invalid skill name "${name}" in ${sourceLabel}: must match ${VALID_SKILL_NAME_RE}`
    );
  }
  if (!description) {
    throw new Error(`Missing required "description" field in frontmatter of ${sourceLabel}`);
  }

  return { name, description, license };
}

function unquoteYamlString(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

/**
 * Recursively lists all files under a directory as sorted POSIX-style relative paths.
 */
export function listRelativeFiles(dirPath: string): string[] {
  const results: string[] = [];
  function walk(current: string, prefix: string): void {
    const entries = fs.readdirSync(current, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name === '.DS_Store' || entry.name === 'Thumbs.db') {
        continue;
      }
      const fullPath = path.join(current, entry.name);
      const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(fullPath, relPath);
      } else if (entry.isFile()) {
        results.push(relPath);
      }
    }
  }
  if (fs.existsSync(dirPath)) {
    walk(dirPath, '');
  }
  return results;
}

/**
 * Computes a deterministic SHA-256 hash over every file path and file content in a skill directory.
 */
export function computeDirectoryHash(dirPath: string): string {
  const hash = crypto.createHash('sha256');
  const relFiles = listRelativeFiles(dirPath);
  for (const rel of relFiles) {
    hash.update(`FILE:${rel}\n`);
    const content = fs.readFileSync(path.join(dirPath, rel));
    hash.update(content);
    hash.update('\n');
  }
  return hash.digest('hex');
}

/**
 * Discovers and validates all skills inside `skillsRoot`.
 */
export function discoverSkills(skillsRoot: string): SkillRecord[] {
  if (!fs.existsSync(skillsRoot)) {
    throw new Error(`Skills directory not found: ${skillsRoot}`);
  }
  const entries = fs.readdirSync(skillsRoot, { withFileTypes: true });
  const records: SkillRecord[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith('.')) {
      continue;
    }
    const dirPath = path.join(skillsRoot, entry.name);
    const skillFilePath = path.join(dirPath, 'SKILL.md');
    if (!fs.existsSync(skillFilePath)) {
      continue;
    }
    const markdown = fs.readFileSync(skillFilePath, 'utf8');
    const fm = parseSkillFrontmatter(markdown, skillFilePath);
    if (fm.name !== entry.name) {
      throw new Error(
        `Skill folder "${entry.name}" does not match frontmatter name "${fm.name}" in ${skillFilePath}`
      );
    }
    const files = listRelativeFiles(dirPath);
    const contentHash = computeDirectoryHash(dirPath);
    records.push({
      name: fm.name,
      description: fm.description,
      license: fm.license,
      dirPath,
      skillFilePath,
      files,
      contentHash,
    });
  }

  records.sort((a, b) => a.name.localeCompare(b.name));
  return records;
}

export function readManifest(targetDir: string): SyncManifest | null {
  const manifestPath = path.join(targetDir, MANIFEST_FILENAME);
  if (!fs.existsSync(manifestPath)) {
    return null;
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as SyncManifest;
    if (parsed && parsed.schemaVersion === 1 && typeof parsed.skills === 'object') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeManifest(targetDir: string, manifest: SyncManifest): void {
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(
    path.join(targetDir, MANIFEST_FILENAME),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );
}

function copyDirectoryRecursive(srcDir: string, destDir: string): void {
  fs.rmSync(destDir, { recursive: true, force: true });
  fs.mkdirSync(destDir, { recursive: true });
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === '.DS_Store' || entry.name === 'Thumbs.db') {
      continue;
    }
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryRecursive(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      const mode = fs.statSync(srcPath).mode;
      fs.chmodSync(destPath, mode);
    }
  }
}

/**
 * Inspects installation status of each bundled skill against `targetDir`.
 */
export function getInstallStatus(skillsRoot: string, targetDir: string): SkillStatusEntry[] {
  const bundled = discoverSkills(skillsRoot);
  const manifest = readManifest(targetDir);

  return bundled.map((skill) => {
    const targetPath = path.join(targetDir, skill.name);
    const exists = fs.existsSync(path.join(targetPath, 'SKILL.md'));
    if (!exists) {
      return { skill, state: 'not-installed' as SkillSyncState, targetPath };
    }

    const installedHash = computeDirectoryHash(targetPath);
    if (installedHash === skill.contentHash) {
      return { skill, state: 'installed' as SkillSyncState, installedHash, targetPath };
    }

    const managed = manifest?.skills[skill.name];
    if (!managed) {
      return { skill, state: 'unmanaged' as SkillSyncState, installedHash, targetPath };
    }

    if (installedHash === managed.contentHash) {
      return { skill, state: 'outdated' as SkillSyncState, installedHash, targetPath };
    }

    return { skill, state: 'modified' as SkillSyncState, installedHash, targetPath };
  });
}

/**
 * Installs or updates bundled skills into `targetDir`, tracking managed skills in a manifest
 * so unrelated user skills or local edits are never silently destroyed.
 */
export function installSkills(
  skillsRoot: string,
  targetDir: string,
  options: InstallOptions = {}
): InstallResult {
  const bundled = discoverSkills(skillsRoot);
  const selectedNames = options.skillNames && options.skillNames.length > 0
    ? new Set(options.skillNames)
    : null;

  if (selectedNames) {
    const available = new Set(bundled.map((s) => s.name));
    const unknown = [...selectedNames].filter((n) => !available.has(n));
    if (unknown.length > 0) {
      throw new Error(`Unknown skill(s): ${unknown.join(', ')}`);
    }
  }

  const statuses = getInstallStatus(skillsRoot, targetDir).filter((entry) =>
    selectedNames ? selectedNames.has(entry.skill.name) : true
  );

  const existingManifest = readManifest(targetDir);
  const now = new Date().toISOString();
  const nextManifest: SyncManifest = {
    schemaVersion: 1,
    packageName: PACKAGE_NAME,
    packageVersion: options.packageVersion ?? existingManifest?.packageVersion ?? '0.1.0',
    updatedAt: now,
    skills: { ...(existingManifest?.skills ?? {}) },
  };

  const actions: InstallAction[] = [];

  for (const entry of statuses) {
    const { skill, state, targetPath } = entry;

    if (state === 'installed') {
      // Ensure manifest tracks it even if it was previously copied manually with identical contents.
      nextManifest.skills[skill.name] = {
        contentHash: skill.contentHash,
        installedAt: existingManifest?.skills[skill.name]?.installedAt ?? now,
      };
      actions.push({ name: skill.name, action: 'unchanged', targetPath });
      continue;
    }

    if (state === 'modified' && !options.force) {
      actions.push({ name: skill.name, action: 'skipped-modified', targetPath });
      continue;
    }

    if (state === 'unmanaged' && !options.force) {
      actions.push({ name: skill.name, action: 'skipped-unmanaged', targetPath });
      continue;
    }

    if (!options.dryRun) {
      fs.mkdirSync(targetDir, { recursive: true });
      copyDirectoryRecursive(skill.dirPath, targetPath);
    }

    nextManifest.skills[skill.name] = {
      contentHash: skill.contentHash,
      installedAt: now,
    };

    actions.push({
      name: skill.name,
      action: state === 'not-installed' ? 'installed' : 'updated',
      targetPath,
    });
  }

  if (!options.dryRun) {
    writeManifest(targetDir, nextManifest);
  }

  return {
    targetDir,
    dryRun: Boolean(options.dryRun),
    actions,
  };
}

/**
 * Removes only skills managed by this package from `targetDir`.
 */
export function uninstallManagedSkills(
  targetDir: string,
  options: UninstallOptions = {}
): UninstallResult {
  const manifest = readManifest(targetDir);
  if (!manifest) {
    return {
      targetDir,
      dryRun: Boolean(options.dryRun),
      removed: [],
      skipped: options.skillNames ?? [],
    };
  }

  const requested =
    options.skillNames && options.skillNames.length > 0
      ? options.skillNames
      : Object.keys(manifest.skills).sort();

  const removed: string[] = [];
  const skipped: string[] = [];

  for (const name of requested) {
    if (!manifest.skills[name]) {
      skipped.push(name);
      continue;
    }
    const targetPath = path.join(targetDir, name);
    if (!options.dryRun) {
      fs.rmSync(targetPath, { recursive: true, force: true });
      delete manifest.skills[name];
    }
    removed.push(name);
  }

  if (!options.dryRun) {
    if (Object.keys(manifest.skills).length === 0) {
      fs.rmSync(path.join(targetDir, MANIFEST_FILENAME), { force: true });
    } else {
      manifest.updatedAt = new Date().toISOString();
      writeManifest(targetDir, manifest);
    }
  }

  return {
    targetDir,
    dryRun: Boolean(options.dryRun),
    removed,
    skipped,
  };
}
