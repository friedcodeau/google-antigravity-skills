---
name: egm-design-review
description: >-
  Apply Google's Elephant-Goldfish Model (EGM) for spec-first engineering and
  adversarial fresh-eyes review before writing code and after implementation.
  Use when designing non-trivial features, drafting checklists/specs, reviewing
  design docs or diffs with a zero-context Goldfish subagent (`invoke_subagent`),
  or when the user asks for an EGM / fresh-eyes / spec-first review.
---

# Elephant-Goldfish Model (EGM) Workflow

Adapted from Google's open-source [`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model) (Apache-2.0) as a self-contained Antigravity skill.

Two personas prevent confirmation bias and "auto-scaling mistakes":
- **The Elephant (high-context builder):** Holds full project vision, reads live code and invariants, drafts the plan/checklist, executes approved edits, and triages review findings.
- **The Goldfish (zero-context reviewer):** A fresh subagent spawned via `invoke_subagent` with **no conversational history** and **no authorial justification**. It inspects only the artifact or diff and attacks blind spots.

## Core Rules

- **Non-sycophantic posture:** Ground agreement in live code evidence; lead with risks, defects, and trade-offs.
- **No speculative coding:** Do not edit repository code during critique or spec review. Wait for explicit approval (`exec` / Proceed) after the checklist is written.
- **True context separation:** A same-context review is *not* a Goldfish review. Always spawn a fresh subagent via `invoke_subagent` (use `research` role with read-only access when reviewing plans/diffs).
- **Assumption tags:**
  - `[⚠️ UNVERIFIED]` — External contract or behavior not yet verified from source/docs.
  - `[⏳ ACK]` — Accepted assumption where factual evidence is unavailable; requires a scheduled empirical test.
- **Binary review contract for Goldfish:** Return `[✅ LGTM]` only on strictly zero material findings. If any finding exists, report findings only tagged `[P0]` (blocker), `[P1]` (defect), `[P2]` (polish), or `[P3]` (nit) — never output `LGTM` alongside findings.

## 5-Step Protocol

### 1. Critique Pause (Elephant)
1. Read target files, direct callers/tests, and relevant READMEs/docs before proposing solutions.
2. Flag inaccessible external contracts as `[⚠️ UNVERIFIED]`.
3. Open with a single-paragraph `> **BLUF:**` summarizing whether the approach is ready for a checklist or blocked, plus key risks.
4. When multiple viable approaches exist, list the trade-offs briefly and recommend one.
5. Wait for the user to align and approve generating the checklist.

### 2. Execution Checklist (Elephant)
Create or update `egm_checklist.md` (in the artifact directory or project root if requested):
- List each change target (files to create/modify/delete and key commands) as a `- [ ]` task with brief rationale.
- List edge cases, failure modes, deferred empirical tests, `[⚠️ UNVERIFIED]` / `[⏳ ACK]` items, and explicit exclusions/non-goals.
- Record the Git baseline commit (`git rev-parse HEAD`) before making edits.
- **Adaptive gating:** If the task touches 2+ production code files, async/concurrency logic, public APIs, security/auth, or carries `[⚠️ UNVERIFIED]`/`[⏳ ACK]` tags, recommend a Goldfish spec review before implementing.

### 3. Goldfish Spec Review (Fresh Subagent)
Spawn a fresh subagent via `invoke_subagent` passing **only**:
- The task requirements
- The full contents of `egm_checklist.md`
- Any explicit exclusions/accepted `CONTEST` rationales (do **not** pass chat history or justifications)

Evaluate strictly on:
1. **Scope Containment & YAGNI** — no unrequested abstractions or scope creep.
2. **Contract & Invariant Tagging** — external/untested boundaries tagged `[⚠️ UNVERIFIED]` or `[⏳ ACK]`.
3. **Edge Cases & Failure Modes** — errors, timeouts, nulls, retries, and boundary conditions mapped.
4. **Test Plan Actionability** — concrete, runnable verification steps.

Do not perform AST/code-diff checks during spec review.

### 4. Execute & Verify (Elephant)
After approval (`exec` / Proceed):
1. Implement only unchecked checklist items — no unrequested refactors outside scope.
2. Run relevant tests/checks. Fix mechanical failures within checklist scope; never weaken assertions.
3. Escalate immediately if an error repeats, convergence stalls, or a fix requires out-of-scope edits.
4. Mark completed items `- [x]` and summarize test results.

### 5. Goldfish Diff Review & Triage
Spawn a fresh subagent via `invoke_subagent` with:
- The checklist (if active) and complete diff (`git diff <baseline>` plus new untracked files)
- **No** conversation history or author excuses

Instruct the Goldfish reviewer to check:
1. **Concurrency & State Safety** — race conditions, stale state, async mutations.
2. **Boundary Conditions** — null/undefined, off-by-one, unhandled error paths.
3. **Test Coverage & Regressions** — explicit tests for new logic and edge paths.
4. **YAGNI Audit** — removable parameters, helpers, or abstractions.
5. **Lingering Tags** — unresolved `[⚠️ UNVERIFIED]` or `[⏳ ACK]` tags.

**Triage (Elephant):** Group findings continuously as `[1] [P0]`, `[2] [P1]`, etc. under:
- **`PROPOSE FIX`** — verified defects/gaps with concrete file+line references and proposed patch.
- **`CONTEST`** — false alarms or out-of-scope nits with concrete code evidence.

Present the triage summary (`> **BLUF:** [🛠️ X FIX | 🛡️ Y CONTEST]`) and ask the user before applying fixes.
