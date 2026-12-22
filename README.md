# Google Antigravity Skills

**A single-source curated library where the top Google, Gemini, and Antigravity Agent Skills live.**

Every skill in this repository follows the [Agent Skills](https://agentskills.io) open standard and the [Google Antigravity Customization System](https://antigravity.google/docs/skills.md) (`skills/<name>/SKILL.md`), packaged with a native `plugin.json` so you can install the entire library once and use it across all of your projects.

---

## Quick Install

### Option 1: Install as an Antigravity Plugin (Recommended)
```bash
agy plugin install https://github.com/friedcodeau/google-antigravity-skills
```

### Option 2: Install Globally for All Projects on Your Machine
Copies every skill into `~/.gemini/config/skills/` (Antigravity's global discovery path):
```bash
git clone https://github.com/friedcodeau/google-antigravity-skills.git /tmp/google-antigravity-skills
bash /tmp/google-antigravity-skills/scripts/install.sh
rm -rf /tmp/google-antigravity-skills
```

### Option 3: Install into a Single Project Workspace
Copies every skill into `<project>/.agents/skills/` so it can be committed and shared with your team:
```bash
bash /path/to/google-antigravity-skills/scripts/install.sh --workspace /path/to/your/project
```

### Option 4: Install Individual Skills via `npx skills`
```bash
npx skills add friedcodeau/google-antigravity-skills --list
npx skills add friedcodeau/google-antigravity-skills --skill egm-design-review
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

## Repository Layout

```text
google-antigravity-skills/
├── plugin.json                # Native Antigravity plugin manifest
├── README.md                  # Catalog & installation guide
├── LICENSE                    # Apache-2.0
├── scripts/
│   └── install.sh             # Global (~/.gemini/config/skills) or workspace installer
└── skills/
    ├── deep-research/
    ├── egm-design-review/
    ├── extract-design-md/
    ├── finding-google-skills/
    ├── gemini-embeddings-rag/
    ├── gemini-frontend-design/
    ├── google-code-review/
    ├── google-osv-security-scan/
    ├── google-web-style/
    └── sign-in-with-google-web/
```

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

See [LICENSE](LICENSE) for full license terms.
