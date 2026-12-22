#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const skillsDir = path.join(repoRoot, 'skills');
const pkgPath = path.join(repoRoot, 'package.json');
const checkOnly = process.argv.includes('--check');

const VALID_NAME_RE = /^[a-z0-9-]+$/;

function parseFrontmatterNameAndDesc(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
  if (!raw.startsWith('---\n')) {
    throw new Error(`Missing frontmatter start in ${filePath}`);
  }
  const end = raw.indexOf('\n---', 4);
  if (end === -1) {
    throw new Error(`Missing frontmatter end in ${filePath}`);
  }
  const fm = raw.slice(4, end);
  const nameMatch = /^name:\s*["']?([^"'\n]+)["']?\s*$/m.exec(fm);
  const descMatch = /^description:\s*(.+)$/m.exec(fm);
  if (!nameMatch) {
    throw new Error(`Missing "name" in ${filePath}`);
  }
  if (!descMatch) {
    throw new Error(`Missing "description" in ${filePath}`);
  }
  const name = nameMatch[1].trim();
  if (!VALID_NAME_RE.test(name)) {
    throw new Error(`Invalid skill name "${name}" in ${filePath}`);
  }
  return name;
}

const entries = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((e) => e.isDirectory() && !e.name.startsWith('.'))
  .sort((a, b) => a.name.localeCompare(b.name));

const chatSkills = [];
for (const entry of entries) {
  const skillFile = path.join(skillsDir, entry.name, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    throw new Error(`Skill directory skills/${entry.name} is missing SKILL.md`);
  }
  const fmName = parseFrontmatterNameAndDesc(skillFile);
  if (fmName !== entry.name) {
    throw new Error(
      `Skill directory "skills/${entry.name}" does not match frontmatter name "${fmName}"`
    );
  }
  chatSkills.push({ path: `./skills/${entry.name}/SKILL.md` });
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const currentChatSkills = pkg.contributes?.chatSkills ?? [];
const currentJson = JSON.stringify(currentChatSkills);
const nextJson = JSON.stringify(chatSkills);

if (checkOnly) {
  if (currentJson !== nextJson) {
    console.error(
      'package.json contributes.chatSkills is out of sync with skills/. Run `npm run sync:manifest`.'
    );
    process.exit(1);
  }
  console.log(`Manifest check OK: ${chatSkills.length} skills validated and synced.`);
  process.exit(0);
}

pkg.contributes = pkg.contributes ?? {};
pkg.contributes.chatSkills = chatSkills;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log(`Synced ${chatSkills.length} skills into package.json contributes.chatSkills.`);
