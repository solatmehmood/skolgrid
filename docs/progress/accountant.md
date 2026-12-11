# Accountant port — progress / handoff

Any session or agent resuming: read this file, then CLAUDE.md, then `.claude/agents/senior-*.md`, then `docs/modules/school-admin.md` (latest reference port).
Agents MUST update this file at every checkpoint.

## Scope
Design `design-preview/accountant-locked.html` → app role `accountant`, routes `web/src/app/(portal)/accountant/*`, components `web/src/components/accountant/*`.
Login: `/beacons/login` with the `accountant` mock profile (`web/src/lib/services/authService.ts`, password `Beacons@2026`).

## Rules (user)
- Exact layout copy; app dummy data kept as is — never change/reseed data; verify layout only (2026-12-11).
- All modals open as the right-side drawer (kit `DesignModal` → `DesignDrawer`, already global) (2026-12-11).
- Shared shell: add a `ROLE_SHELL.accountant` config hook only; base `design.css` + `design-accountant.css` override (diff vs super-admin `<style>`).
- App pages with no design page: keep them, list them for the user.
- No SMS wording. No commits. No `next build` (lead runs it).

## Plan
Pipeline: dev builds round N while QA verifies round N−1. Round 1 = shell + Overview + 2–3 pages; then remaining pages; then overlays; then fix GAPs → QA PASS.

## Decisions (dev)
- CSS: accountant `<style>` byte-identical to school-admin → `design-accountant.css` = copy of `design-admin.css` rules.
- Shell: `ROLE_SHELL.accountant`; no navGroups; bnav = design BNAV; bell titles through `pf()`.
- Status (Paid/Partial/Due/Overdue) derived from balance + DEMO_TODAY; issued = month-01; receipt "Received by" = session user.
- Per-class/per-student generate → `generateBulkChallans` by grade (no per-student store action); reminders → `markReminded`; `acLog` session-only.
- SMS wording → "WhatsApp and email". CSV exports zipped (app policy).
- Shared: `AdHead role` prop; `ExecutiveAccountView canBrand` (accountant has no branding card); AdminOverlays primitives exported + `FSeg labels`; guides thumbTone maps `ac-class-fees`→`ac-classes`; voucher hex in `lib/design/acMarkup.ts`.
- Discount label shows type only (strip "%" from app `student.discount`), like design.
- QA harness: `roles.cjs` accountant entry + `overlaydiff2.cjs` `CASES_ACCOUNTANT` added by dev (QA: don't duplicate).

## Status log (newest first)
- 2026-12-11 — **DONE.** QA GAP-1 (defaulters CSV toast "1 Students") fixed by lead: `pf()` on the toast in `DefaultersListView.tsx`. Smoke 95/95 (toast now "(1 Student)"), typecheck + lint:tokens clean, production build exit 0. Teacher waits for user go-ahead.
- 2026-12-11 — QA VERDICT **FAIL (1 GAP)**. GAP-1: toast pluralFix missing — Defaulters CSV toast app "Defaulters List Exported (1 Students)" vs design "(1 Student)" (design `toast` wrapper runs `titleFix`→`pluralFix` on #toasts for every toast; app `lib/design/toasts.ts` does not). Fix: apply `pf()` (executive/gpKit.tsx:115, or move it to lib/design) to toast title+desc in `lib/design/toasts.ts` (shared, mirrors design `_toastTC`), or at minimum `DefaultersListView.tsx:46`. Everything else clean: strict 6 pages × 5 regions + class-sheet/challans-structure/account-settings DATA only (also text-stripped structural diff: only data-driven rows/branches, each checked against design template); overlaydiff2 10/10 DATA + approved m-*/d-*; anim DATA (class count) + harness hover rows; smoke-accountant app 95/95 (favicon 404 known) / design 92/92; toast texts design vs app compared line by line (only GAP-1 + approved SMS→WhatsApp); 375px: 6 pages + 2 sub-views + settings + all 10 overlays side-by-side, no horizontal overflow; typecheck + lint:tokens OK; no SMS in web/src. Doc follow-up (non-blocking): docs/modules/accountant.md misses overview attention Open/View All, collections stat clicks + CSV/PDF, defaulters ageing stat filters + CSV/PDF, class directory stat clicks. Evidence /tmp/ilmchain-qa/accountant/.
- 2026-12-11 — QA checkpoint 1: refs captured (/tmp/ilmchain-qa/accountant/ref), inventory (+ sub-view inventories sheet/structure), `smoke-accountant.cjs` added (hooked in smoke.cjs). strict 6 pages + 3 sub-views: DATA only. overlaydiff2 10 cases: DATA + approved m-*/d-* only. anim: capIn/growX counts = class count (DATA); nav-item hover transitions = harness. Smoke validation running.
- 2026-12-11 — Dev: all 6 pages + account settings + 10 overlays ported. `ROLE=accountant` strict pages/subviews and overlaydiff2: DATA only (+ approved modal→drawer). typecheck + lint:tokens OK. SA/group/admin strict re-run after shell/kit edits: DATA only (shared changes are no-op defaults; admin crumb still "School Admin"). Dev server :3010 was down after session restart — restarted by dev. Ready for QA.
- 2026-12-11 — Started (dev moved here after School Admin dev done; School Admin QA final round in parallel). Queue after: Teacher → Parent.

## Next action
None — role done. Optional: add the doc buttons QA listed (Overview attention Open/View All, Collections + Defaulters stat clicks/CSV/PDF, class directory stat clicks) to `docs/modules/accountant.md`.
