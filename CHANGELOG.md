# Changelog

All notable changes to **Google Antigravity Skills** will be documented in this file.

## [Unreleased]

### Added
- Canonical Apache-2.0 `LICENSE` text so GitHub can detect the license, plus a `NOTICE` file for upstream attribution.
- Community files: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, issue templates, pull request template, and `AGENTS.md`.
- CI validation of every skill's `SKILL.md` frontmatter, README badges, and a GitHub social preview image.

## [0.1.0] - 2026-12-22

### Added
- **10 curated Google, Gemini, and Antigravity Agent Skills** bundled under `skills/`:
  - `finding-google-skills`, `gemini-frontend-design`, `deep-research`, `gemini-embeddings-rag`, `sign-in-with-google-web`, `extract-design-md`, `egm-design-review`, `google-code-review`, `google-web-style`, and `google-osv-security-scan`.
- **VS Code & Open VSX Extension (`friedcode.google-antigravity-skills`)**:
  - Dedicated **Google Antigravity Skills** Activity Bar sidebar with live global & workspace sync status.
  - One-click sync to Antigravity global (`~/.gemini/config/skills/`) and project workspace (`.agents/skills/`).
  - Native VS Code `contributes.chatSkills` registration for Copilot/Chat slash-command discovery.
  - Safe SHA-256 manifest tracking so user custom skills and local edits are never silently overwritten.
- **npm Package & CLI (`google-antigravity-skills`)**:
  - Zero-dependency CLI (`npx google-antigravity-skills install | list | status | doctor | uninstall`).
  - Programmatic Node.js API and bundled `skills/` folder compatible with `npx skills` / `skills-npm`.
- **Automated CI/CD**: GitHub Actions workflows for manifest checks, tests, VSIX packaging, and multi-registry publishing (VS Code Marketplace OIDC, Open VSX, npm, GitHub Releases).
