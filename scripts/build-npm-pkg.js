const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'dist-npm');

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === '.DS_Store' || entry.name === 'Thumbs.db') {
      continue;
    }
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      fs.chmodSync(destPath, fs.statSync(srcPath).mode);
    }
  }
}

async function main() {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outDir, 'dist'), { recursive: true });

  const cliOut = path.join(outDir, 'dist', 'cli.js');
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'cli', 'index.ts')],
    outfile: cliOut,
    bundle: true,
    minify: true,
    sourcemap: false,
    platform: 'node',
    target: 'node18',
    format: 'cjs',
    banner: { js: '#!/usr/bin/env node' },
  });
  fs.chmodSync(cliOut, 0o755);

  const apiOut = path.join(outDir, 'dist', 'index.js');
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'index.ts')],
    outfile: apiOut,
    bundle: true,
    minify: true,
    sourcemap: false,
    platform: 'node',
    target: 'node18',
    format: 'cjs',
  });

  // Minimal declaration file matching src/index.ts exports
  const dts = `export type InstallScope = 'global' | 'workspace' | 'custom';
export type SkillSyncState = 'installed' | 'outdated' | 'modified' | 'unmanaged' | 'not-installed';
export interface SkillRecord {
  name: string;
  description: string;
  license?: string;
  dirPath: string;
  skillFilePath: string;
  files: string[];
  contentHash: string;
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
export declare function getBundledSkillsDir(): string;
export declare function listBundledSkills(): SkillRecord[];
export declare function syncBundledSkills(
  scope?: InstallScope,
  options?: InstallOptions & { workspaceDir?: string; customDir?: string }
): InstallResult;
export declare function checkBundledStatus(
  scope?: InstallScope,
  options?: { workspaceDir?: string; customDir?: string }
): SkillStatusEntry[];
export declare function removeBundledSkills(
  scope?: InstallScope,
  options?: UninstallOptions & { workspaceDir?: string; customDir?: string }
): UninstallResult;
`;
  fs.writeFileSync(path.join(outDir, 'dist', 'index.d.ts'), dts, 'utf8');

  copyDir(path.join(rootDir, 'skills'), path.join(outDir, 'skills'));
  fs.copyFileSync(path.join(rootDir, 'README.md'), path.join(outDir, 'README.md'));
  fs.copyFileSync(path.join(rootDir, 'LICENSE'), path.join(outDir, 'LICENSE'));
  fs.copyFileSync(path.join(rootDir, 'NOTICE'), path.join(outDir, 'NOTICE'));

  const npmPkg = {
    name: 'google-antigravity-skills',
    version: rootPkg.version,
    description: rootPkg.description,
    license: rootPkg.license,
    author: rootPkg.author,
    repository: rootPkg.repository,
    bugs: rootPkg.bugs,
    homepage: rootPkg.homepage,
    keywords: rootPkg.keywords,
    main: './dist/index.js',
    types: './dist/index.d.ts',
    bin: {
      'google-antigravity-skills': './dist/cli.js',
    },
    files: ['dist', 'skills', 'README.md', 'LICENSE', 'NOTICE'],
    engines: {
      node: '>=18.0.0',
    },
    publishConfig: {
      access: 'public',
    },
  };

  fs.writeFileSync(
    path.join(outDir, 'package.json'),
    JSON.stringify(npmPkg, null, 2) + '\n',
    'utf8'
  );
  console.log(`Built npm package google-antigravity-skills@${rootPkg.version} in ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
