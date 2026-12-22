# Contributing

Thanks for helping improve **Google Antigravity Skills**. This repository is a curated catalog of Google, Gemini, and Antigravity Agent Skills, plus the VS Code extension, CLI, and install scripts that distribute them.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to contribute

- Report bugs with the [bug report template](.github/ISSUE_TEMPLATE/bug_report.yml)
- Request a new skill with the [new skill request template](.github/ISSUE_TEMPLATE/skill_request.yml)
- Improve an existing skill's instructions, references, or scripts
- Propose a new skill that is clearly sourced, licensed, and useful across projects
- Fix packaging, docs, tests, or the installer/CLI/extension

Security issues should **not** be filed as public GitHub issues. Follow [SECURITY.md](SECURITY.md).

## Development setup

```bash
git clone https://github.com/friedcodeau/google-antigravity-skills.git
cd google-antigravity-skills
npm install
npm run validate:skills
npm run check:manifest
npm run typecheck
npm test
```

Useful scripts:

| Command | Purpose |
| :--- | :--- |
| `npm run validate:skills` | Check every `skills/<name>/SKILL.md` frontmatter |
| `npm run sync:manifest` | Rewrite `package.json` `contributes.chatSkills` from `skills/` |
| `npm run check:manifest` | Fail if the VS Code skill manifest is out of date |
| `npm test` | Run core unit and integration tests |
| `npm run compile` | Bundle the extension, CLI, and API |

## Adding or updating a skill

Each skill lives in `skills/<skill-name>/` and must contain `SKILL.md`.

1. Use a directory name that matches the Agent Skills `name` field: lowercase letters, numbers, and hyphens; 1–64 characters; no leading, trailing, or consecutive hyphens.
2. Start `SKILL.md` with YAML frontmatter. Required fields:
   - `name` — must match the directory name
   - `description` — 1–1024 characters; say what the skill does **and** when an agent should use it
3. Optional frontmatter: `license`, `compatibility`, `metadata`, `allowed-tools`.
4. Keep the skill body actionable. Put long reference material in `references/`, helpers in `scripts/`, and templates in `assets/` or `examples/`.
5. Preserve upstream attribution and license notices. If the skill is adapted from another project, name the source and keep required copyright text.
6. Add or update the skill's row in the [README](README.md) catalog.
7. Run `npm run validate:skills && npm run sync:manifest`.
8. Open a pull request using the template. Explain the source, license, and why the skill belongs in this curated set.

Agents working in this repository should also follow [AGENTS.md](AGENTS.md).

## Pull request checklist

- The change is focused and described clearly
- Skill frontmatter validates
- `package.json` `contributes.chatSkills` is in sync
- Tests and typecheck pass
- README, NOTICE, or skill files are updated when attribution or the catalog changes
- No secrets, tokens, or private data are committed

## License of contributions

This repository is licensed under Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE). By submitting a contribution, you agree that it is licensed under the same terms, unless you clearly mark it otherwise and the maintainers accept that exception.
