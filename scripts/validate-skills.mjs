#!/usr/bin/env node
/**
 * Validates Agent Skills frontmatter for every skills/<name>/SKILL.md.
 * Spec: https://agentskills.io/specification
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const skillsDir = path.join(repoRoot, 'skills');

const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_NAME = 64;
const MAX_DESCRIPTION = 1024;
const MAX_COMPATIBILITY = 500;

function fail(errors, message) {
  errors.push(message);
}

function unquote(value) {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseFrontmatter(markdown, sourceLabel, errors) {
  const normalized = markdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    fail(errors, `${sourceLabel}: missing YAML frontmatter opening delimiter`);
    return null;
  }
  const endIdx = normalized.indexOf('\n---', 4);
  if (endIdx === -1) {
    fail(errors, `${sourceLabel}: missing YAML frontmatter closing delimiter`);
    return null;
  }

  const body = normalized.slice(endIdx + 4).replace(/^\n/, '');
  if (body.trim().length === 0) {
    fail(errors, `${sourceLabel}: SKILL.md body is empty`);
  }

  const lines = normalized.slice(4, endIdx).split('\n');
  const fields = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '' || line.trim().startsWith('#')) {
      i += 1;
      continue;
    }
    const topMatch = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line);
    if (!topMatch) {
      fail(errors, `${sourceLabel}: could not parse frontmatter line: ${line}`);
      i += 1;
      continue;
    }
    const key = topMatch[1];
    const rawVal = topMatch[2].trim();

    if (rawVal === '>' || rawVal === '>-' || rawVal === '|' || rawVal === '|-') {
      const folded = rawVal.startsWith('>');
      const collected = [];
      i += 1;
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        collected.push(lines[i].trim());
        i += 1;
      }
      fields[key] = (
        folded ? collected.filter((part) => part.length > 0).join(' ') : collected.join('\n')
      ).trim();
      continue;
    }

    if (rawVal === '') {
      i += 1;
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === '')) {
        i += 1;
      }
      fields[key] = '';
      continue;
    }

    fields[key] = unquote(rawVal);
    i += 1;
  }

  return fields;
}

function validateSkill(dirName, errors) {
  const skillFile = path.join(skillsDir, dirName, 'SKILL.md');
  const label = `skills/${dirName}/SKILL.md`;
  if (!fs.existsSync(skillFile)) {
    fail(errors, `skills/${dirName}: missing SKILL.md`);
    return;
  }

  const fields = parseFrontmatter(fs.readFileSync(skillFile, 'utf8'), label, errors);
  if (!fields) {
    return;
  }

  const name = (fields.name ?? '').trim();
  const description = (fields.description ?? '').trim();
  const license = fields.license?.trim();
  const compatibility = fields.compatibility?.trim();

  if (!name) {
    fail(errors, `${label}: missing required "name"`);
  } else {
    if (name.length > MAX_NAME) {
      fail(errors, `${label}: name exceeds ${MAX_NAME} characters`);
    }
    if (!NAME_RE.test(name)) {
      fail(
        errors,
        `${label}: name "${name}" must be lowercase alphanumeric with single hyphens`
      );
    }
    if (name !== dirName) {
      fail(errors, `${label}: name "${name}" does not match directory "${dirName}"`);
    }
  }

  if (!description) {
    fail(errors, `${label}: missing required "description"`);
  } else if (description.length > MAX_DESCRIPTION) {
    fail(
      errors,
      `${label}: description is ${description.length} characters (max ${MAX_DESCRIPTION})`
    );
  }

  if (license !== undefined && license.length === 0) {
    fail(errors, `${label}: license is present but empty`);
  }

  if (compatibility !== undefined) {
    if (compatibility.length === 0) {
      fail(errors, `${label}: compatibility is present but empty`);
    } else if (compatibility.length > MAX_COMPATIBILITY) {
      fail(
        errors,
        `${label}: compatibility exceeds ${MAX_COMPATIBILITY} characters`
      );
    }
  }
}

if (!fs.existsSync(skillsDir)) {
  console.error('skills/ directory not found');
  process.exit(1);
}

const entries = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
  .sort((a, b) => a.name.localeCompare(b.name));

if (entries.length === 0) {
  console.error('No skill directories found under skills/');
  process.exit(1);
}

const errors = [];
for (const entry of entries) {
  validateSkill(entry.name, errors);
}

if (errors.length > 0) {
  console.error(`Skill frontmatter validation failed (${errors.length}):`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`Skill frontmatter OK: ${entries.length} skills validated.`);
