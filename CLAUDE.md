# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

End-to-end UI tests for theCaseWork (https://app.thecasework.com), written with WebdriverIO 10 + Mocha in **plain JavaScript (ES modules)**. AGENTS.md describes a TypeScript layout (`wdio.conf.ts`, `*.e2e.ts`); that does not match this repo — the real files are `wdio.conf.js` and `test/specs/*.js`. The rest of AGENTS.md (async-only, prefer user-facing selectors / `data-testid`, use `npx wdio session` to explore) applies.

## Commands

- Install: `npm install`
- Run all specs: `npx wdio run wdio.conf.js`
- Run one spec: `npx wdio run wdio.conf.js --spec test/specs/clientCredits.js`
- Explore the live app from the shell: see `.agents/skills/wdio-session/SKILL.md` (`npx wdio session open chrome https://app.thecasework.com`, then `exec`, `snapshot -i`, `find`). Long `exec` scripts are best piped from a file: `npx wdio session exec < script.js`.

There is no build or lint step.

## Layout

- `test/specs/` — one spec per component: `notes.js`, `expenseTypes.js`, `clientCredits.js`, `caseExpenses.js`.
- `test/pageobjects/` — one page object per screen: getters for selectors, methods for actions. `common.js` holds shared helpers used by every spec: `logIn()` (built on `login.js`), toast helpers, `clearTypeAndLeave()`, and date/calendar helpers.
- `test/pageobjects/mylogin.js` — QA credentials; **gitignored**, must exist locally.
- `test/fixtures/` — files used for upload tests.
- Test IDs in spec names (`NT-01`, `ET-04`, `CR-07`, `EX-12`) match the test case tables in the team's test plan doc; keep them in sync when adding or renaming tests.

## How the specs are structured

- Every spec file runs in its own browser session, so each starts with `before(() => Common.logIn())`. `logIn()` waits for the logout button and refreshes once if the app sticks on a loading spinner after login (this happens regularly).
- `maxInstances: 1` in `wdio.conf.js` is deliberate: parallel logins to the same shared QA account make one of them hang.
- Specs create their own data with a `Date.now()` suffix and clean it up in `after()`: client credits create and delete a throwaway client; case expenses create an expense type in Account Settings first (the Add Expense dropdown is fed by Account Settings > Case Data Types > Expense Types) and remove it afterwards. Notes cannot be deleted, so each notes run leaves one note on the first case.
- Each spec ends with a `describe('Known bugs')` block of tests that are **expected to fail** until the app is fixed. Don't "fix" them by weakening the assertion.

## App quirks that affect test code

- `$` is strict in this setup: a selector matching more than one element throws `StrictSelectorError`. Use `$$(...).find(...)` or a more specific selector.
- `setValue()` does not reliably replace text in the app's textareas and money inputs (it can append, e.g. `"5"` + `"12.35"` → `"512.35"`). Use `Common.clearTypeAndLeave(input, text)` (select-all, delete, type, Tab). Validation messages only appear after the field is left (Tab) and, for "required" errors, only after it has been typed in and cleared.
- Row action buttons (Edit/Delete) are hidden until hover and hovering is unreliable; use the row's always-visible `button[aria-label="More items"]` menu and `[data-testid="custom-data-table-context-menu-item-<Edit|Delete>"]`, then `confirmation-dialog-confirm-button`. Expense type rows are the exception: hover the name, then click `case-data-type-<name>`.
- Toasts (`.fui-ToastTitle`) stack and can cover buttons; call `Common.dismissToasts()` after asserting one. `Common.toast(title)` returns the whole toast for text checks.
- WebdriverIO text selectors (`span=...`) fail on text containing `<` or `&`; match a unique substring with `span*=`.
- Tables show dates as `M/D/YYYY` without leading zeros; date inputs show `Date.toDateString()` format. Date picker days are `button[aria-label="<day>, <Month>, <year>"]`.
- Left-nav test ids: `vert-nav-cases`, `vert-nav-clients-parties`, `vert-nav-account-settings`, etc.
