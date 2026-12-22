---
name: google-code-review
description: >-
  Review pull requests, diffs, and code changes or prepare clean, small CLs/PRs
  using Google's official Engineering Practices (eng-practices). Use when asked
  to review a PR/diff, write review feedback, split a large change into smaller
  PRs, write a strong PR/CL description, or respond to code review comments.
---

# Google Code Review & PR Practices

Distilled from Google's official [`google/eng-practices`](https://github.com/google/eng-practices) Code Review Developer Guide.

## Core Standard

Approve a change once it **definitely improves the overall code health of the codebase**, even if it isn't perfect.
- Favor **continuous improvement** over blocking for days/weeks on perfection.
- Never approve changes that **worsen** overall code health (except documented emergencies).
- If a rule is explicitly violated without clear justification, leave a clear, reasoned comment.
- If a change is mostly good with minor suggestions, approve with **`LGTM with comments`** and mark optional feedback clearly.

## What to Look For in a Review

Check every changed line (with context of the surrounding file/system):

1. **Design** — Is this the most important check? Yes: do the pieces interact sensibly, belong in this codebase/layer, and avoid over-engineering?
2. **Functionality** — Does it do what the author intends, and is it good for end users? Watch for edge cases, concurrency bugs, deadlocks, and security flaws.
3. **Complexity** — Can a reader understand it quickly? Watch for unnecessary abstraction or speculative code built for hypothetical future needs (**YAGNI**).
4. **Tests** — Are unit/integration tests included in the same PR (unless trivial/exempt)? Do they actually test behavior and fail when the code is broken?
5. **Naming** — Do names clearly convey purpose without being cryptic or needlessly verbose?
6. **Comments** — Do comments explain **why**, not *what* the code already says? (If code needs a paragraph to explain what it does, simplify the code.)
7. **Style** — Does it follow the repo's style guide? Separate style nits from bugs/design issues.
8. **Consistency** — Does it follow established patterns in the repo (or deliberately improve them with clear scope)?
9. **Documentation** — Are READMEs, API docs, or config docs updated if user-facing behavior changed?
10. **Good Things** — Explicitly call out clean designs, strong tests, or simplifications you want to reinforce.

## Writing Review Comments

- **Comment on the code, never the developer.**
  - Bad: "Why did you use threads here?"
  - Good: "The concurrency here adds complexity without a measurable benefit. Keeping this single-threaded would simplify maintenance."
- **Explain why** the change matters (correctness, readability, maintenance, performance).
- **Balance guidance:** Point out the problem and let the author decide when possible; provide concrete code suggestions when that saves ambiguity or teaches a better pattern.
- **Label severity explicitly:**
  - *(no prefix)* — Required before merge.
  - **`Nit:`** — Minor polish; technically nicer, not a blocker.
  - **`Optional:` / `Consider:`** — Worth considering, not strictly required.
  - **`FYI:`** — Informational context for future work; no change expected in this PR.
- **Require clarity in code, not just review replies.** If a reviewer didn't understand a block, the author should simplify the code or add a concise *why* comment rather than explaining only in the PR thread.

## Authoring Small PRs / CLs

Aim for **one self-contained change** per PR:
- Minimal scope addressing **just one thing**, including its **related tests**.
- Leaves the build working and users unaffected.
- **Separate refactors from behavior changes** whenever possible.
- **How to split large changes:**
  - **Stacking** — sequential dependent PRs.
  - **By files / horizontal** — shared library/data layer first, then CLI/API, then UI.
  - **By feature / vertical** — end-to-end minimal slice first, then follow-up features.
- If a PR must stay large, explain *why* in the description.

## Writing Strong PR / CL Descriptions

- **First line:** Short imperative summary of *what* is being done (standalone, readable in git log/search). Avoid vague titles like "Fix bug" or "Update code".
- **Body:** Informative explanation of **what** changed and **why** — context, trade-offs, alternatives rejected, bugs/issues fixed (`Fixes #123`), and how it was verified.
- **Note shortcomings:** Mention any known follow-up items or intentional temporary workarounds.
- Review and tighten generated descriptions before submitting.

## Handling Review Comments & Conflicts

- Don't take critique personally; treat it as feedback on the code.
- If you disagree, respond with facts, tests, and code-health reasoning (never just "I'll clean it up later" — either fix it now or file a tracked bug/TODO if genuinely out of scope).
- Escalate unresolved disagreements quickly to a quick sync or tech lead rather than looping in comments.
