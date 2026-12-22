---
name: google-web-style
description: >-
  Enforce Google's official TypeScript, JavaScript, and HTML/CSS style guides
  (`google/styleguide`). Use when writing, refactoring, or auditing TypeScript,
  JavaScript, HTML, CSS, or frontend component code (Vue, React, Angular,
  vanilla web) for naming, type safety, module structure, formatting, and
  maintainability conventions — unless the repository has its own overriding
  linter/formatter rules.
---

# Google Web Style Guide (TypeScript, JavaScript, HTML/CSS)

Distilled from Google's official [`google/styleguide`](https://github.com/google/styleguide) (`tsguide.md`, `jsguide.md`, `htmlcssguide.md`). Always respect an existing repository's ESLint/Prettier/tsconfig rules first; apply these defaults when none override them.

## TypeScript (`tsguide.md`)

### Exports, Imports & Modules
- Use **named exports** (`export function foo`, `export class Bar`). **Do not use default exports** — named exports keep import names consistent across the codebase and simplify refactoring.
- Use `import type { Foo }` / `export type { Foo }` for type-only imports/exports so runtime bundles stay clean.
- Use module imports rather than TypeScript `namespace` blocks.
- Do not use `export * from '...'` lazily for public APIs if it hides symbol origins; prefer explicit re-exports when curating a barrel.

### Type System Safety
- **Avoid `any`.** Prefer `unknown` when the type isn't known statically, then narrow with type guards or schema validation. If `any` is unavoidable, justify it with a concise comment.
- **Avoid `{}` as a type** (it matches any non-nullish value, not "empty object"). Use `unknown`, `Record<string, unknown>`, or an explicit interface.
- **Prefer `interface` over `type` literal aliases** for object shapes (better error messages and extensibility). Use `type` for unions, intersections, mapped/conditional types, and function aliases.
- **Rely on type inference** for trivially inferred local variables (`const count = 0`, `const name = 'alice'`), while explicitly typing function return types on exported/public APIs and complex helpers.
- Use `T[]` for simple array types and `Array<...>` for complex/union element types (`Array<string | number>`).
- Prefer **undefined** over `null` for optional/absent values unless an external API/DOM contract requires `null`. Do not invent dual `T | null | undefined` types unnecessarily.
- Use **structural typing** — don't require nominal hacks or redundant casts (`as Foo`) where proper typing works. Avoid non-null assertion `!` unless the invariant is immediately proven and commented.
- Never use wrapper object types (`String`, `Number`, `Boolean`, `Object`); use primitives (`string`, `number`, `boolean`).
- Use `readonly` / `ReadonlyArray<T>` where mutation is not intended.

### Language Features
- Always use `const` by default, `let` only when reassigned. **Never use `var`.**
- Always use strict equality (`===` / `!==`), except `== null` / `!= null` when intentionally checking both `null` and `undefined`.
- Always use braces `{}` for `if`, `else`, `for`, `while`, `do` blocks (no braceless multi-line or subtle single-line control flow).
- Avoid `Array.prototype.forEach` with side-effect-heavy callbacks when `for...of` is clearer and supports `break`/`continue`/`await`.
- Never use `for...in` over arrays; use `for...of` or index loops.
- Throw `Error` instances (`throw new Error(...)`), never raw strings or literals.
- Never mutate builtin prototypes or use `with` / `eval` / `new Function`.
- Prefer `#private` or TypeScript `private readonly` fields cleanly; avoid parameter-property clutter without doc comments when ambiguity exists.
- Prefer arrow functions for callbacks and concise local helpers; named `function` declarations for top-level/hoisted functions.

### Naming Conventions
- **`UpperCamelCase`**: classes, interfaces, type aliases, enums, decorators, type parameters (`T`, `TKey`).
- **`lowerCamelCase`**: variables, parameters, functions, methods, properties, module aliases.
- **`CONSTANT_CASE`**: immutable module-level constants whose values are deeply fixed (not mutable objects/arrays).
- Never use Hungarian notation (`strName`, `IInterface` prefix — prefer `Foo`, not `IFoo`) or trailing/leading underscores for privacy in TypeScript.
- Make names descriptive; avoid cryptic abbreviations unless universally standard (`id`, `url`, `http`, `db`, `ui`).

### Comments & Documentation
- Use JSDoc (`/** ... */`) on all exported classes, functions, interfaces, and non-obvious public properties.
- Describe **what** callers need to know (contracts, edge cases, thrown errors, units) — not redundant type restatements (`@param {string}` is omitted in TypeScript because types already live in signatures!).
- Place doc comments *before* decorators.

## HTML & CSS (`htmlcssguide.md`)

- **Protocol:** Use HTTPS (`https://`) for embedded resources; avoid protocol-relative URLs (`//...`).
- **Semantics & Accessibility:** Use semantic HTML elements (`<button>`, `<nav>`, `<main>`, `<header>`, `<label>`, `<table>`) for their intended purpose rather than clickable `<div>`/`<span>`. Provide `alt` text for meaningful images (or `alt=""` for decorative).
- **Indentation & Formatting:** Consistent 2-space indentation; lowercase element/attribute names and CSS properties; omit trailing whitespace; always use double quotes for HTML attributes.
- **Separation of Concerns:** Keep structure (HTML), presentation (CSS), and behavior (JS/TS) cleanly separated; avoid inline styles and inline event handlers (`onclick="..."`).
- **CSS Rules:**
  - Prefer meaningful, modular class names (avoid ID selectors for styling and overly deep descendant chains).
  - Use shorthand properties where clearer (`margin`, `padding`, `border`), omit units after `0` values (`margin: 0`), and include leading `0` on decimals (`0.5em`).
  - Use single quotes in CSS string literals where needed; keep 1 declaration per line with a trailing semicolon.
  - Order properties consistently or alphabetically inside a rule block for quick scanning.
  - Avoid `!important` unless overriding unavoidable third-party styles (and document why).
