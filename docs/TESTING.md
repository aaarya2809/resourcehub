# ResourceHub verification

## Phase 3 — 2026-12-22 to 2026-12-23

From the checkout root with dependencies installed and localhost binding allowed, run

```sh
npm --prefix server test
npm --prefix client test
npm --prefix server run lint
npm --prefix client run lint
npm --prefix client run build
git diff --check
git status --short --branch
git diff HEAD --stat
```

Supertest and isolatedSuite use local sockets, random test database names, injected connections and temporary memory MongoDB instances. The seed tests call the helper twice and check retained edits and timestamps. No Atlas credentials, manual seed command or database cleanup are required. Client tests mock HTTP and native dialog methods. Inspect untracked files separately from the diff statistics.

### Baseline and sandbox — 2026-12-22

The baseline at ba797f6 was clean. The developer independently reported 17/17 server passes after sandbox EPERM. The client passed 7/7 here. After implementation the client passed 17/17 across five files, both linters passed and Vite built successfully. The expanded backend suite reported 8 passed, 3 failed and 11 skipped when localhost binding failed with EPERM.

### Independent MacBook verification — 2026-12-23

| Developer-reported check | Result |
| --- | --- |
| Backend before React warning fix | 22/22 tests, 7/7 files, 3.59 s |
| Frontend before React warning fix | 17/17 tests, 5/5 files, 1.23 s |
| Backend and frontend lint, production build, Git diff formatting | Passed |
| Backend production audit and frontend audit | 0 vulnerabilities each |
| Private environment files | Both ignored by Git |

The developer manually confirmed administrator login, application layout, sidebar navigation, the Manage Resources page, creation and editing.

### Frontend correction and regression checks — 2026-12-23

The catalogue and management pages now pass explicit props to ResourceFilters and Pagination. The request key stays inside useResources for stale-response handling.

- Sandbox follow-up. All 17 tests in five files passed in 1.20 s without React warnings. Client lint and the production build passed. The backend suite was not repeated.
- Independent MacBook follow-up. The developer confirmed 17/17 frontend tests in 5/5 files passed in 1.22 s with no React key-spreading warnings. Frontend lint passed and the production build succeeded in 838 ms. The developer also confirmed the management page and administrator resource creation.

### Pending manual checks on an approved test deployment

1. At mobile and desktop widths, check skip link, visible keyboard focus, drawer, Escape, modal focus containment and focus restoration.
2. Check both roles, dashboard totals, profile, sign-out success and failure, filters, pagination, detail return and member denial at /admin/resources.
3. With an administrator test account and fictional records, check cancellation, status changes, last-row page correction, count updates and hidden member details. Check retry after failed saves and failed refreshes separately.

## Phase 2 verification

Run in a terminal with localhost access from the checkout root. No Atlas credentials or private env files are needed for these tests. The first server run may download a MongoDB binary.

```sh
npm --prefix server test
npm --prefix server run lint
npm --prefix client test
npm --prefix client run lint
npm --prefix client run build
git diff --check
git check-ignore server/.env client/.env
npm --prefix server audit --omit=dev
npm --prefix server audit
npm --prefix client audit
```

Database tests start mongodb-memory-server on loopback, verify the generated address and random database name, and close only their connection and instance. Never replace this with an Atlas connection. Client tests mock the API.

## Independent MacBook verification on 2026-12-22

The developer ran the backend suite locally to overcome the sandbox's localhost restriction. All 17 tests across 5 files passed in 3.32 seconds, including registration and login throttling, authentication, authorization, sessions, health and application tests. Successful and invalid registrations counted independently of login attempts.

The developer reported zero vulnerabilities in the backend production and frontend audits. The full backend audit reported two moderate development dependency vulnerabilities involving nodemon and minimatch. Git diff formatting passed and Git ignored both private environment files.

## Earlier Phase 2 results on 2026-12-22

| Check | Evidence |
| --- | --- |
| Live integration | Developer confirmed frontend and backend communication and a successful Atlas connection. |
| Regular account | Developer opened the dashboard and saw the registered user's name. |
| Administrator | Developer configured the account and opened the admin dashboard. |
| Git | Developer and reviewer confirmed formatting and ignore rules. Neither private .env path is tracked. |
| Client | 7/7 mocked tests passed. ESLint and production build passed. |
| Server | ESLint passed. Of 16 tests, 8 passed, 3 HTTP tests failed at socket setup and 5 database tests were skipped after fixture startup failed. Loopback binding returned `EPERM`. |
| Dependency audits | All three sandbox commands failed with registry DNS error `ENOTFOUND`. See the independent results above. |

Dashboard access alone does not establish that a regular account is denied administrator access.

## Registration limit verification

Run from the checkout root with loopback access and environment file loading disabled.

```sh
cd server && node --input-type=module -e "import { startVitest } from 'vitest/node'; await startVitest('test', [], { run: true }, { envDir: false })"
```

The authorization suite checks that one signup, one duplicate and three invalid requests exhaust the registration allowance. The sixth request should return 429 while login still succeeds. After five failed logins and a blocked sixth login, invalid registration should still return 400.

The sandbox run and elevated retry each recorded 8 passes, 3 HTTP setup failures and 6 skips. Loopback binding failed with `EPERM`. The registration assertions passed on the developer's MacBook.

## Remaining manual checks

Use a separate development setup with a disposable database and test accounts only. Keep the actual Atlas configuration untouched. Start both services as described in README. Use the exact configured origin. Do not capture cookies or private values in screenshots or logs.

1. At 375 px and desktop width, tab through the forms. Check focus, password toggle, validation and busy states. Register a disposable member, confirm redirect to login and try a duplicate email.
2. Sign in, refresh /dashboard, and open /admin/dashboard directly. Confirm the member sees access denied. Sign out, refresh and verify the login redirect.
3. With a disposable admin, refresh /admin/dashboard and switch between dashboards. Retry the seed for an existing disposable account and confirm refusal.
4. Check expiry by waiting for a short configured session to expire and refreshing. Stop the API and reload a protected page, then restart and retry. Check that failed logout is reported and the welcome health retry still works.

See [activity log](CODE0_ACTIVITY_LOG.md) for observed results.
