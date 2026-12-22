# Security Policy

## Supported versions

Security fixes are applied to the latest published release of this repository
and to the `main` branch.

| Version | Supported |
| ------- | --------- |
| 0.1.x   | Yes       |

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security reports.

Report vulnerabilities privately through
[GitHub Security Advisories](https://github.com/friedcodeau/google-antigravity-skills/security/advisories/new).

Include:

- A description of the issue and its impact
- Steps to reproduce, or a proof of concept if you have one
- Affected skill, CLI, extension, or installer path
- Any suggested fix, if you already have one

You should receive an acknowledgement within 7 days. We will keep you updated
as the report is triaged and fixed.

## Scope

This policy covers:

- The curated skills in `skills/`
- The npm CLI and programmatic API
- The VS Code / Open VSX extension
- Install scripts and GitHub Actions workflows in this repository

Vulnerabilities in upstream Google projects should also be reported to those
projects. If a bundled skill needs a local mitigation, report it here as well.

## Preferred disclosure

Please give maintainers a reasonable window to investigate and ship a fix
before any public disclosure.
