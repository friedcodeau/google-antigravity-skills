# Agent instructions

This file tells coding agents how to add or update a skill in
`friedcodeau/google-antigravity-skills`.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the human contributor workflow.
Follow the [Agent Skills specification](https://agentskills.io/specification)
and keep each skill loadable from `skills/<name>/SKILL.md`.

## Repository layout

```
skills/<skill-name>/
  SKILL.md          # required
  references/       # optional long-form docs
  scripts/          # optional helper scripts
  examples/         # optional examples
  assets/           # optional templates or static files
```

Do not put a skill at the repository root. Do not invent extra required files.

## Frontmatter rules

`SKILL.md` must start with YAML frontmatter delimited by `---`.

Required:

- `name`: 1–64 characters, lowercase `a-z`, `0-9`, and hyphens only. Must not
  start or end with a hyphen, must not contain `--`, and **must match the
  parent directory name**.
- `description`: 1–1024 characters. Describe what the skill does **and** when
  to use it. Include trigger phrases an agent would see in a user request.

Optional:

- `license`
- `compatibility` (max 500 characters)
- `metadata` (string keys to string values)
- `allowed-tools`

Validate with:

```bash
npm run validate:skills
```

## Adding a skill

1. Confirm the skill is in scope: Google, Gemini, or Antigravity agent work,
   with a public upstream source or a clearly original contribution.
2. Confirm the license allows redistribution. Prefer Apache-2.0. If the source
   is CC-BY-3.0 or another license, record that in the skill and in `NOTICE`.
3. Create `skills/<skill-name>/SKILL.md` with valid frontmatter and a concise
   body. Prefer progressive disclosure: keep `SKILL.md` focused and move long
   reference material into `references/`.
4. Copy only the files the skill needs. Preserve upstream copyright and license
   headers on copied files.
5. Add a catalog row to `README.md` with the skill name, category, summary, and
   upstream source.
6. If attribution changed, update `NOTICE`.
7. Run:

   ```bash
   npm run validate:skills
   npm run sync:manifest
   npm run check:manifest
   npm test
   ```

8. Do not bump the package version unless a maintainer asked for a release.

## Updating a skill

1. Read the current `SKILL.md` and any `references/` files before editing.
2. Keep `name` and the directory name unchanged unless the skill is being
   renamed. A rename requires updating the directory, frontmatter, README
   catalog, and `npm run sync:manifest`.
3. When refreshing from upstream, re-read the source, keep attribution, and
   note material behavior changes in the pull request.
4. Do not silently drop license fields, copyright notices, or source links.
5. Re-run `npm run validate:skills` and `npm run check:manifest`.

## What not to do

- Do not add skills that require private credentials committed to git.
- Do not vendor entire upstream repositories when a focused skill is enough.
- Do not change `LICENSE` away from the canonical Apache-2.0 text. Put
  copyright and third-party attribution in `NOTICE`.
- Do not skip frontmatter validation because a skill "looks fine".
- Do not overwrite unrelated user skills in install paths; the CLI already
  tracks managed skills in a manifest.

## Pull requests

Use `.github/pull_request_template.md`. Describe the skill change, upstream
source, license, and the validation commands you ran.
