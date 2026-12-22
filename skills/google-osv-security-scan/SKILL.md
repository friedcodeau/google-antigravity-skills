---
name: google-osv-security-scan
description: >-
  Scan project dependencies, lockfiles, container images, and licenses for known
  vulnerabilities using Google's OSV-Scanner (`google/osv-scanner` / OSV.dev).
  Use when auditing dependencies for CVEs, hardening CI/CD pipelines, checking
  license compliance, investigating supply-chain risks, or remediating vulnerable
  npm/composer/pip/go/cargo/maven packages.
---

# Google OSV-Scanner Dependency & Security Audit

Converted from Google's official [`google/osv-scanner`](https://github.com/google/osv-scanner) (backed by [OSV.dev](https://osv.dev/) and [OSV-Scalibr](https://github.com/google/osv-scalibr)).

## Supported Ecosystems

- **Languages:** C/C++, Dart, Elixir, Go, Java, JavaScript/TypeScript, PHP, Python, R, Ruby, Rust.
- **Lockfiles / manifests:** `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `composer.lock`, `requirements.txt`, `poetry.lock`, `Pipfile.lock`, `go.mod`, `Cargo.lock`, `pom.xml`, `Gemfile.lock`, `pubspec.lock`, and more.
- **Containers:** Alpine, Debian, Ubuntu OS layers plus Go, Java, Node, and Python artifacts inside images.

## Workflow

### 1. Check Availability & Install (if needed)
```bash
command -v osv-scanner || go install github.com/google/osv-scanner/v2/cmd/osv-scanner@latest
```
If Go isn't available or a pinned binary is preferred, download a release binary from `https://github.com/google/osv-scanner/releases`. Do **not** skip scanning silently if `osv-scanner` is unavailable — report it and offer native fallbacks (`npm audit`, `composer audit`, `pip-audit`) or direct OSV.dev API checks.

### 2. Scan Source Directory & Lockfiles
```bash
# Recursive scan of the repository
osv-scanner scan source -r .

# Machine-readable JSON output for triage or CI gating
osv-scanner scan source -r --format=json --output=osv-report.json .

# Scan specific lockfile explicitly
osv-scanner scan source -L package-lock.json
```
*(OSV-Scanner v2 uses `scan source` / `scan image`. If an older v1 binary is installed, use `osv-scanner -r .`.)*

### 3. Scan Container Images (when Dockerfiles/images exist)
```bash
osv-scanner scan image my-image:tag
```

### 4. License Compliance Check
Uses `deps.dev` data to verify dependency licenses against an SPDX allowlist:
```bash
# Summary of all dependency licenses
osv-scanner scan source -r --licenses .

# Enforce allowed SPDX licenses (fails on disallowed licenses)
osv-scanner scan source -r --licenses="MIT,Apache-2.0,BSD-2-Clause,BSD-3-Clause,ISC" .
```

### 5. Offline / Air-Gapped Mode
```bash
osv-scanner scan source --offline --download-offline-databases -r .
```
No package names leave the host after the initial database sync.

### 6. Triage & Remediate Vulnerabilities
Prioritize findings by:
1. **Reachability / Exposure** — direct production dependency vs. dev-only/transitive. Call-graph reachability analysis reduces false positives where supported.
2. **Severity (CVSS / EPSS)** — fix Critical/High internet-exposed issues first.
3. **Fix Availability** — check whether a patched version exists in the OSV advisory (`fixed` field).

**Guided remediation (experimental, npm/Maven — only run on trusted repos!):**
> **Safety warning:** `osv-scanner fix` can execute package manager scripts or contact registries defined in the repo. Review lockfiles/manifests and run only on trusted projects.

```bash
# Non-interactive minimal in-place lockfile upgrade (npm)
osv-scanner fix \
  --max-depth=3 \
  --min-severity=5 \
  --ignore-dev \
  --strategy=in-place \
  -L package-lock.json

# Interactive remediation (npm)
osv-scanner fix -M package.json -L package-lock.json
```

### 7. CI/CD Gating Pattern
In GitHub Actions or CI pipelines, run `osv-scanner scan source -r --format=sarif` or use the official reusable action / CLI exit codes (non-zero exit when vulnerabilities are found). Document any temporarily ignored CVEs in `osv-scanner.toml` with:
- Advisory ID (`id = "GHSA-..."`)
- `ignoreUntil = YYYY-MM-DD` (always set an expiration date!)
- `reason` explaining why the vulnerability is unreachable or mitigated.

### 8. Verification & Privacy Note
- Re-run `osv-scanner scan source -r .` after upgrading dependencies and run the project's full test/build suite.
- Privacy: online mode sends only package names, versions, ecosystems, and hashes to `osv.dev` / `deps.dev` — **never source code**.
