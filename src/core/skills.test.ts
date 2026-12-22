import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {
  discoverSkills,
  expandHome,
  getInstallStatus,
  installSkills,
  MANIFEST_FILENAME,
  parseSkillFrontmatter,
  resolveTargetDir,
  uninstallManagedSkills,
} from './skills';

const REPO_SKILLS_DIR = path.resolve(process.cwd(), 'skills');

function makeTempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

describe('parseSkillFrontmatter', () => {
  it('parses folded multiline descriptions and metadata blocks', () => {
    const md = [
      '---',
      'name: sample-skill',
      'metadata:',
      '  version: "1.0.0"',
      'description: >-',
      '  Line one of description',
      '  and line two.',
      'license: Apache-2.0',
      '---',
      '# Body',
    ].join('\n');

    const fm = parseSkillFrontmatter(md, 'sample-skill/SKILL.md');
    assert.equal(fm.name, 'sample-skill');
    assert.equal(fm.description, 'Line one of description and line two.');
    assert.equal(fm.license, 'Apache-2.0');
  });

  it('rejects invalid skill names with uppercase or colons', () => {
    const md = '---\nname: stitch::BadName\ndescription: test\n---\n';
    assert.throws(() => parseSkillFrontmatter(md, 'bad/SKILL.md'), /Invalid skill name/);
  });
});

describe('resolveTargetDir & expandHome', () => {
  it('resolves global, workspace, and tilde-expanded paths', () => {
    assert.equal(expandHome('~/custom', '/home/tester'), path.join('/home/tester', 'custom'));
    assert.equal(
      resolveTargetDir('global', { homeDir: '/home/tester' }),
      path.join('/home/tester', '.gemini', 'config', 'skills')
    );
    assert.equal(
      resolveTargetDir('workspace', { workspaceDir: '/tmp/my-app' }),
      path.join('/tmp/my-app', '.agents', 'skills')
    );
  });
});

describe('discoverSkills on repository skills/', () => {
  it('discovers all 10 curated Google skills with valid frontmatter', () => {
    const skills = discoverSkills(REPO_SKILLS_DIR);
    assert.ok(skills.length >= 10, `Expected at least 10 skills, got ${skills.length}`);
    const names = skills.map((s) => s.name);
    assert.ok(names.includes('egm-design-review'));
    assert.ok(names.includes('extract-design-md'));
    assert.ok(names.includes('finding-google-skills'));
    for (const s of skills) {
      assert.ok(s.description.length > 20);
      assert.ok(s.contentHash.length === 64);
    }
  });
});

describe('installSkills, status tracking, drift protection, and uninstall', () => {
  it('installs, detects local edits, respects --force, and leaves unrelated custom skills untouched', () => {
    const targetDir = makeTempDir('gaskills-test-');
    try {
      // Pre-create an unrelated user custom skill
      const customSkillDir = path.join(targetDir, 'my-custom-skill');
      fs.mkdirSync(customSkillDir, { recursive: true });
      fs.writeFileSync(
        path.join(customSkillDir, 'SKILL.md'),
        '---\nname: my-custom-skill\ndescription: User skill\n---\n# Custom\n'
      );

      // Dry-run does not write files
      const dryRes = installSkills(REPO_SKILLS_DIR, targetDir, {
        skillNames: ['deep-research', 'egm-design-review'],
        dryRun: true,
      });
      assert.equal(dryRes.actions.length, 2);
      assert.equal(dryRes.actions[0].action, 'installed');
      assert.equal(fs.existsSync(path.join(targetDir, 'deep-research')), false);

      // Real install of 2 skills
      const res = installSkills(REPO_SKILLS_DIR, targetDir, {
        skillNames: ['deep-research', 'egm-design-review'],
        packageVersion: '0.1.0',
      });
      assert.deepEqual(
        res.actions.map((a) => a.action),
        ['installed', 'installed']
      );
      assert.ok(fs.existsSync(path.join(targetDir, MANIFEST_FILENAME)));

      // Re-running reports unchanged
      const res2 = installSkills(REPO_SKILLS_DIR, targetDir, {
        skillNames: ['deep-research', 'egm-design-review'],
      });
      assert.deepEqual(
        res2.actions.map((a) => a.action),
        ['unchanged', 'unchanged']
      );

      // Modify a managed skill locally -> should be detected as modified and skipped without --force
      fs.appendFileSync(path.join(targetDir, 'deep-research', 'SKILL.md'), '\n# Local edit\n');
      const statusAfterEdit = getInstallStatus(REPO_SKILLS_DIR, targetDir);
      const drStatus = statusAfterEdit.find((s) => s.skill.name === 'deep-research');
      assert.equal(drStatus?.state, 'modified');

      const resNoForce = installSkills(REPO_SKILLS_DIR, targetDir, {
        skillNames: ['deep-research'],
      });
      assert.equal(resNoForce.actions[0].action, 'skipped-modified');

      // With --force it updates cleanly
      const resForce = installSkills(REPO_SKILLS_DIR, targetDir, {
        skillNames: ['deep-research'],
        force: true,
      });
      assert.equal(resForce.actions[0].action, 'updated');

      // Uninstall removes only managed skills, preserving user's custom skill
      const uninst = uninstallManagedSkills(targetDir);
      assert.deepEqual(uninst.removed.sort(), ['deep-research', 'egm-design-review']);
      assert.equal(fs.existsSync(path.join(targetDir, 'deep-research')), false);
      assert.equal(fs.existsSync(path.join(targetDir, MANIFEST_FILENAME)), false);
      assert.equal(fs.existsSync(path.join(customSkillDir, 'SKILL.md')), true);
    } finally {
      fs.rmSync(targetDir, { recursive: true, force: true });
    }
  });
});
