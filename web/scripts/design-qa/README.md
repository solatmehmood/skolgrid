# Design QA scripts (exact-copy verification)

Compare the live app (`http://127.0.0.1:3010`, dev server running) against `design-preview/*-locked.html`.
Requires Chrome at `/usr/bin/google-chrome` and `playwright-core` (override path with `PLAYWRIGHT_CORE`).
Run from a scratch folder — scripts write their diff files into the current directory.

## Roles

Every script is role-aware. Select the role with `ROLE=<key>` (or `--role=<key>`); **default is `superadmin`**,
so the original Super Admin commands are unchanged. Role config (design file, login, page → route map, sidebar labels,
regions, sub-views) lives in `roles.cjs`.

| ROLE | Design | App login | Pages → routes |
|---|---|---|---|
| `superadmin` (default) | `super-admin-locked.html` | `/login` · `owner@ilmchain.com` / `Ilmchain@2026` | `sa-*` → `/super-admin/*` |
| `group` (Executive Principal) | `executive-principal-locked.html` | `/beacons/login` · `principal@beacons.edu` / `Beacons@2026` | `gp-overview` `/executive` · `gp-campus` `/executive/campuses` · `gp-staff` `/executive/staff` · `gp-finance` `/executive/finance` · `gp-ops` `/executive/ops` · `gp-notices` `/executive/notices` · `gp-guides` `/executive/guides` |
| `admin` (School Admin) | `school-admin-locked.html` | `/beacons/login` · `admin.c1@beacons.edu` / `Beacons@2026` | `ad-overview` `/admin` · `ad-setup` `/admin/setup` · `ad-students` `/admin/students` · `ad-siblings` `/admin/siblings` · `ad-online` `/admin/online` · `ad-tests` `/admin/test-schedule` · `ad-test-reports` `/admin/test-reports` · `ad-ptm` `/admin/ptm` · `ad-reports` `/admin/reports` · `ad-expenses` `/admin/expenses` · `ad-complaints` `/admin/complaints` · `ad-guides` `/admin/guides` (+ sub-view account-settings `/admin/settings`; app-only `/admin/attendance` smoke only) |
| `accountant` | `accountant-locked.html` | `/beacons/login` · `accounts.c1@beacons.edu` / `Beacons@2026` | `ac-overview` `/accountant` · `ac-classes` `/accountant/class-fees` · `ac-challans` `/accountant/challans` · `ac-collections` `/accountant/collections` · `ac-defaulters` `/accountant/defaulters` · `ac-guides` `/accountant/guides` (+ sub-views class-sheet, challans-structure, account-settings `/accountant/settings`; overlaydiff2 10 `ac-*` cases; smoke `smoke-accountant.cjs`; app-only `/accountant/[...slug]` smoke only) |
| `teacher` | `teacher-locked.html` | `/beacons/login` · `sarah.ahmed@beacons.edu` / `Beacons@2026` | `t-overview` `/teacher` · `t-attendance` `/teacher/attendance` · `t-diary` `/teacher/diary` · `t-online` `/teacher/online` · `t-tests` `/teacher/tests` · `t-marks` `/teacher/exams` · `t-feedback` `/teacher/feedback` · `t-ptm` `/teacher/ptm` · `t-guides` `/teacher/guides` (+ sub-views ov-tab-online/ptm/diary, account-settings `/teacher/settings`; overlaydiff2 `t-*` cases; smoke `smoke-teacher.cjs`; app-only `/teacher/students` smoke only) |
| `parent` | `parent-locked.html` | `/beacons/login` · `imran.malik@family.pk` / `Beacons@2026` | `p-overview` `/parent` · `p-fees` `/parent/fees` · `p-diary` `/parent/diary` · `p-online` `/parent/online` · `p-tests` `/parent/tests` · `p-report` `/parent/report-card` · `p-complaints` `/parent/complaints` · `p-ptm` `/parent/ptm` · `p-guides` `/parent/guides` (+ account-settings `/parent/settings`; overlaydiff2 `p-*` cases; smoke `smoke-parent.cjs`) |

Add a role: add an entry to `ROLES` in `roles.cjs`, cases to `overlaydiff2.cjs`, and a smoke file like `smoke-group.cjs`.

## Super Admin (default)

```bash
mkdir -p /tmp/ilmchain-qa && cd /tmp/ilmchain-qa
S=$(git rev-parse --show-toplevel)/web/scripts/design-qa
node $S/capture.cjs        # design reference DOM + screenshots → $QA_OUT/ref (default /tmp/ilmchain-qa/ref)
node $S/strict.cjs         # pages: tag+class+text+icon diff per region (#content #sidebar .topbar #bnav)
node $S/overlaydiff2.cjs   # 11 drawers/modals: same strict diff
node $S/anim.cjs           # running animations per page (design vs app)
node $S/smoke.cjs          # 28 click-through interactions + console/page errors
```

## Executive Principal (`ROLE=group`)

```bash
mkdir -p /tmp/ilmchain-qa/group && cd /tmp/ilmchain-qa/group
export ROLE=group S=$(git rev-parse --show-toplevel)/web/scripts/design-qa
node $S/capture.cjs                    # → /tmp/ilmchain-qa/group/ref (7 pages, DOM json + -d 1440x900 / -m 375x812 png)
SHOTS=1 node $S/strict.cjs             # 7 pages × #content #sidebar .topbar #bnav #ticker, then campus sub-views
                                       #   (campus-explore + campus-sub-{students,staff,fees,expenses,attendance,results});
                                       #   SHOTS=1 also saves app-<page>-d/-m.png. PAGES=gp-overview,gp-campus limits pages,
                                       #   SUBS=0 skips sub-views, SUBS=campus-explore limits them.
node $S/overlaydiff2.cjs               # 15 executive drawers/modals (CASES=gs-add,gs-del limits;
                                       #   DESIGN_ONLY=1 dumps the design side only — use it to validate a new case)
node $S/anim.cjs                       # running animations after sidebar nav, 7 pages + re-entry
node $S/smoke.cjs                      # → smoke-group.cjs: 70 click-through steps (every design action + toast text)
TARGET=design node $S/smoke.cjs        # same steps on the locked design — must be 70/70; a design FAIL = broken case
node $S/inventory.cjs                  # design-only behaviour inventory → inventory.md + inventory-<page>.json
SETUP="sgExploreCampus('1-DHA')" TAG=explore PAGES=gp-campus node $S/inventory.cjs   # inventory a sub-view
```

`inventory.cjs` lists every `data-action` / `onclick` / `data-change` / `data-input` / `onchange` / `oninput` /
`form[data-submit]` in `#content` + `#ticker`, clicks each unique one on a fresh design load and records the effect
(page change, drawer/modal title + inner actions, toasts, menus, re-render, new actions that appear) plus the toast
strings reachable from the handler source and the page's entry animations. It is the developer's port checklist.

Allowed (not GAP) for `group`: app data (campus names/numbers, dates, tenant slug `beacons`, bell count) and the
user-approved app-only sidebar item **Complaints And Feedback** (`/executive/complaints`) after "Attendance And Issues".

## School Admin (`ROLE=admin`)

```bash
mkdir -p /tmp/ilmchain-qa/admin && cd /tmp/ilmchain-qa/admin
export ROLE=admin S=$(git rev-parse --show-toplevel)/web/scripts/design-qa
node $S/capture.cjs; node $S/inventory.cjs         # refs → /tmp/ilmchain-qa/admin/ref, inventory.md
SHOTS=1 node $S/strict.cjs                          # 12 pages × #content #sidebar .topbar #bnav #ticker + account-settings
node $S/overlaydiff2.cjs                            # 26 drawers/modals (CASES_ADMIN; all modals open as drawer — modal/m-* vs drawer/d-* is expected)
node $S/anim.cjs
node $S/smoke.cjs                                   # → smoke-admin.cjs (~104 steps; GROUPS=shell,setup,… limits). TARGET=design must be 93/93
```
Data-dependent steps skip with a `(DATA: …)` line. `ad-ptm-edit` / PTM smoke create a PTM first (app store has none).
`ad-edit-fee` deactivates the Accountant first (Edit fee shows only without an active Accountant); the design's own Edit fee
button cannot be clicked (its `onclick` stopPropagation blocks the delegated handler), so the case calls `A['edit-fee']` directly.

## Accountant (`ROLE=accountant`)

```bash
mkdir -p /tmp/ilmchain-qa/accountant && cd /tmp/ilmchain-qa/accountant
export ROLE=accountant S=$(git rev-parse --show-toplevel)/web/scripts/design-qa
node $S/capture.cjs; node $S/inventory.cjs         # refs → /tmp/ilmchain-qa/accountant/ref, inventory.md
SETUP="ui.acCls='Class One-A';ui.acView='sheet';ui.acSt='all';render()" TAG=sheet PAGES=ac-classes node $S/inventory.cjs
SETUP="ui.chTab='structure';render()" TAG=structure PAGES=ac-challans node $S/inventory.cjs
SHOTS=1 node $S/strict.cjs                          # 6 pages × 5 regions + class-sheet, challans-structure, account-settings
node $S/overlaydiff2.cjs                            # 10 ac-* cases (modal/m-* vs drawer/d-* expected)
node $S/anim.cjs
node $S/smoke.cjs                                   # → smoke-accountant.cjs (95 steps app; TARGET=design must be 92/92)
```
Design smoke reloads the design before every step (design keeps `ui.*` filter/view state across pages).
Reminder toasts: design "SMS and email", app "WhatsApp and email" (no-SMS rule) — regex accepts both.

## Teacher (`ROLE=teacher`)

```bash
mkdir -p /tmp/ilmchain-qa/teacher && cd /tmp/ilmchain-qa/teacher
export ROLE=teacher S=$(git rev-parse --show-toplevel)/web/scripts/design-qa
node $S/capture.cjs; node $S/inventory.cjs         # refs → /tmp/ilmchain-qa/teacher/ref, inventory.md
SHOTS=1 node $S/strict.cjs                          # 9 pages × 5 regions + ov-tab-online/ptm/diary + account-settings
MOBILE=1 node $S/overlaydiff2.cjs                   # CASES_TEACHER (+ 375px overlay screenshots ov-*-m.png)
node $S/anim.cjs
node $S/smoke.cjs                                   # → smoke-teacher.cjs; TARGET=design must be all OK
```
Design bug: teacher CSV buttons call undefined `downloadCSV()` (pageerror) — the design smoke passes on that error; the app must download + toast.
Overlay cases pick rows by state (Homework/Notice diary, Ended/Scheduled class, Upcoming/Completed PTM, feedback with replies).

## Form errors (`formcheck.cjs`, every role)

```bash
cd /tmp/ilmchain-qa && ROLE=admin node $S/formcheck.cjs     # CASES=ad-exp,ad-test limits; DUMP=1 prints each overlay's field labels
```
Design `formError()` parity per form: message text, `.show` replay on a same-message re-submit (MutationObserver on `.form-error`),
`.invalid` on empty required fields (`.field` whose `.lbl` has `<i>`), mark removed on the next input, error scrolled into view,
overlay still open (invalid input not saved), last toast + document-wide `.invalid` count (toast-path forms). Steps: `[]` = submit
defaults, `[[label, value], …]` = set fields by label then submit (`'@dup'` = first staff email, upper-cased). Replaces the lost
scratch scripts `invalid.cjs` / `fe.cjs` (QA round 5, 2026-12-11). Prints `SAME`/`DIFF` per step and `TOTAL DIFF n`.

## Reading results

Every non-zero diff must be classified as **DATA** (app mock data differs — allowed)
or **GAP** (markup, class, icon, label, order, behaviour — must be fixed). `st-*.diff` / `st-sub-*.diff` / `ov-*.diff` hold details.

## Parent (`ROLE=parent`)

```bash
mkdir -p /tmp/ilmchain-qa/parent && cd /tmp/ilmchain-qa/parent
export ROLE=parent S=$(git rev-parse --show-toplevel)/web/scripts/design-qa
node $S/capture.cjs; node $S/inventory.cjs         # refs -> /tmp/ilmchain-qa/parent/ref, inventory.md
SHOTS=1 node $S/strict.cjs                          # 9 pages x 5 regions + account-settings
MOBILE=1 node $S/overlaydiff2.cjs                   # CASES_PARENT (16)
node $S/anim.cjs
node $S/smoke.cjs                                   # -> smoke-parent.cjs (75 steps); TARGET=design must be 75/75
```
