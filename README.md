# Google Antigravity Skills

[![CI](https://github.com/friedcodeau/google-antigravity-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/friedcodeau/google-antigravity-skills/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/friedcodeau/google-antigravity-skills)](LICENSE)
[![npm](https://img.shields.io/npm/v/google-antigravity-skills)](https://www.npmjs.com/package/google-antigravity-skills)
[![VS Marketplace](https://img.shields.io/visual-studio-marketplace/v/friedcode.google-antigravity-skills)](https://marketplace.visualstudio.com/items?itemName=friedcode.google-antigravity-skills)
[![Open VSX](https://img.shields.io/open-vsx/v/friedcode/google-antigravity-skills)](https://open-vsx.org/extension/friedcode/google-antigravity-skills)

**A single-source curated library where the top Google, Gemini, and Antigravity Agent Skills live.**

Every skill in this repository follows the [Agent Skills](https://agentskills.io) open standard and the [Google Antigravity Customization System](https://antigravity.google/docs/skills.md) (`skills/<name>/SKILL.md`), distributed from one repo across **VS Code Marketplace**, **Open VSX**, **npm**, and **Antigravity CLI**.

---

## Quick Install

### Option 1: VS Code Marketplace / Open VSX Extension
Install **`friedcode.google-antigravity-skills`** in **VS Code**, **Antigravity IDE**, **Cursor**, **Windsurf**, or **VSCodium**:

```bash
code --install-extension friedcode.google-antigravity-skills
```

- Opens a **Google Antigravity Skills** sidebar showing live global & workspace sync status for every skill.
- One-click commands to sync all (or selected) skills to `~/.gemini/config/skills/` or `<workspace>/.agents/skills/`.
- Automatically registers all bundled skills via VS Code's native `contributes.chatSkills` contribution point.
- Uses SHA-256 manifest tracking so your own custom skills and local edits are never silently overwritten.

### Option 2: npm CLI (`npx`)
Install globally for all Antigravity projects on your machine or into a single project workspace:

```bash
# Install all curated skills globally (~/.gemini/config/skills)
npx google-antigravity-skills install

# Install into a project workspace (.agents/skills)
npx google-antigravity-skills install --workspace .

# Pick specific skills or preview with --dry-run
npx google-antigravity-skills install --skill egm-design-review,google-code-review --dry-run

# Inspect catalog, sync status, or uninstall managed skills
npx google-antigravity-skills list
npx google-antigravity-skills status
npx google-antigravity-skills doctor
npx google-antigravity-skills uninstall --global
```

### Option 3: Antigravity Native Plugin (`agy`)
```bash
agy plugin install https://github.com/friedcodeau/google-antigravity-skills
```

### Option 4: Direct Git / Shell Script or `npx skills`
```bash
# Shell installer into ~/.gemini/config/skills/ (or --workspace <dir>)
git clone https://github.com/friedcodeau/google-antigravity-skills.git /tmp/google-antigravity-skills
bash /tmp/google-antigravity-skills/scripts/install.sh
rm -rf /tmp/google-antigravity-skills

# Or via the open skills CLI
npx skills add friedcodeau/google-antigravity-skills --list
```

---

## Skill Catalog (10 Skills)

### Direct Official Google & Gemini Skills

| Skill | Category | What It Does | Upstream Source |
| :--- | :--- | :--- | :--- |
| [`finding-google-skills`](skills/finding-google-skills/SKILL.md) | Catalog Router | On-demand router across 200+ official Google Cloud, AI, Identity, Analytics, and Ads skills without bloating context. | [`google/skills`](https://github.com/google/skills) |
| [`gemini-frontend-design`](skills/gemini-frontend-design/SKILL.md) | Frontend & UI | Gemini 4–tuned web design craft covering layout, color, typography, custom imagery, copy, and motion. | [`google-gemini/demolab`](https://github.com/google-gemini/demolab) |
| [`deep-research`](skills/deep-research/SKILL.md) | Research | Orchestrates parallel subagents to investigate complex topics against primary sources and synthesize cited reports. | [`google-gemini/demolab`](https://github.com/google-gemini/demolab) |
| [`gemini-embeddings-rag`](skills/gemini-embeddings-rag/SKILL.md) | AI / RAG | Gemini embeddings (`gemini-embedding-2` / `001`), vector DB selection, chunking, and managed File Search RAG. | [`google-gemini/gemini-skills`](https://github.com/google-gemini/gemini-skills) |
| [`sign-in-with-google-web`](skills/sign-in-with-google-web/SKILL.md) | Auth & Identity | Secure Sign In With Google (GIS, One Tap / FedCM, BFF & TMB token verification, CSP/COOP headers, PWA patterns). | [`google/skills`](https://github.com/google/skills) |
| [`extract-design-md`](skills/extract-design-md/SKILL.md) | Design Systems | Extracts a `DESIGN.md` design system from Vue, React, Svelte, Angular, plain HTML/CSS source code, or a live URL. | [`google-labs-code/stitch-skills`](https://github.com/google-labs-code/stitch-skills) |

### Google Engineering Repositories Converted into Standalone Skills

| Skill | Category | What It Does | Upstream Source |
| :--- | :--- | :--- | :--- |
| [`egm-design-review`](skills/egm-design-review/SKILL.md) | Spec & Review | Self-contained 5-step **Elephant–Goldfish Model (EGM)** protocol: critique pause, execution checklist, zero-context Goldfish subagent spec & diff reviews, and `PROPOSE FIX` / `CONTEST` triage. | [`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model) |
| [`google-code-review`](skills/google-code-review/SKILL.md) | Code Review | Google's official code-health review standard, 10-point review checklist, `Nit:`/`Optional:`/`FYI:` labels, small PR splitting, and strong PR descriptions. | [`google/eng-practices`](https://github.com/google/eng-practices) |
| [`google-web-style`](skills/google-web-style/SKILL.md) | Web Standards | Concise TypeScript, JavaScript, and HTML/CSS defaults (named exports, `unknown` over `any`, `interface` over object `type`, naming, JSDoc, semantic HTML, clean CSS). | [`google/styleguide`](https://github.com/google/styleguide) |
| [`google-osv-security-scan`](skills/google-osv-security-scan/SKILL.md) | Security / CI | Dependency, lockfile, container image, and SPDX license vulnerability scanning using Google's OSV-Scanner v2 and OSV.dev. | [`google/osv-scanner`](https://github.com/google/osv-scanner) |

---

## Development & Publishing

```bash
npm install
npm run validate:skills # Check every skills/<name>/SKILL.md frontmatter
npm run sync:manifest   # Validate skills/ and sync package.json contributes.chatSkills
npm run typecheck       # TypeScript strict check
npm run compile         # Bundle extension, CLI, and programmatic API
npm test                # Run core unit & integration tests
npm run package         # Build .vsix for VS Code Marketplace & Open VSX
npm run build:npm       # Stage self-contained npm package in ./dist-npm
```

Tagging `vX.Y.Z` (matching `package.json` `version`) triggers `.github/workflows/release.yml` to publish simultaneously to Visual Studio Marketplace (OIDC), Open VSX (`OVSX_PAT`), npm (`NPM_TOKEN`), and GitHub Releases.

---

## Attribution & License

This repository curates and adapts open-source skills and engineering documentation published by Google under Apache-2.0 / CC-BY-3.0 licenses:

- [`google/skills`](https://github.com/google/skills)
- [`google-gemini/demolab`](https://github.com/google-gemini/demolab)
- [`google-gemini/gemini-skills`](https://github.com/google-gemini/gemini-skills)
- [`google-labs-code/stitch-skills`](https://github.com/google-labs-code/stitch-skills)
- [`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model)
- [`google/eng-practices`](https://github.com/google/eng-practices)
- [`google/styleguide`](https://github.com/google/styleguide)
- [`google/osv-scanner`](https://github.com/google/osv-scanner)

See [LICENSE](LICENSE) for the Apache-2.0 terms and [NOTICE](NOTICE) for upstream attribution.

Community guidelines: [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), and [SECURITY.md](SECURITY.md).
