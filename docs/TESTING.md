# ResourceHub verification

## Phase 7 verification

Client tests increased from 39 to 44 passing. Both lint checks and the production build passed. Server tests exited 1 with listen EPERM on 127.0.0.1, initially 8 passed, 3 failed and 24 skipped, finally 9 passed, 3 failed and 25 skipped. The scoped query unit test ran. Database-backed regression cases remain unverified.

The booking list previously made one request plus a detail request per distinct resource (up to 51 total by inspection). The client regression now observes one initial booking request, one catalogue request on opening the selector and one booking request on applying a filter. The server unit test verifies one projected query for 50 repeated IDs and zero for an empty page. Per-resource React state updates were removed. Actual render timings and database execution plans remain unmeasured.

Browser checks pending at 375, 768, 1024 and 1440 px. Exercise guest, member and admin routes with isolated data. Check keyboard order, mobile menu, Escape and focus return, live announcements, zoom, contrast, chart and table overflow, pagination, inactive resources, expired sessions, conflicting writes and downloaded CSV contents.

Registry DNS failed with `getaddrinfo ENOTFOUND registry.npmjs.org` on the server runtime audit. Both client audits were deferred under the same network restriction. All three results are unknown. Run independently with registry access and compare runtime findings with development tooling.

```sh
npm --prefix server audit --omit=dev
npm --prefix client audit
npm --prefix client audit --omit=dev
```

Run `npm --prefix server test` where temporary loopback listeners and the MongoDB test binary are available. The integration suites use temporary databases including bookingReplica. Verify owner-only history, inactive labels, admin visibility, conflict races and rollback before release.

## Phase 6 — Task 1 dashboard queries

The Code0 sandbox denied local listeners with `listen EPERM 127.0.0.1`.
This blocked Supertest and the temporary MongoDB replica set. The last
sandbox run of `npm --prefix server test` reported 7 failed and 2 passed
files, with 3 failed, 8 passed and 22 skipped tests. The dashboard integration
checks did not run. Server lint and `git diff --check` passed.

The developer independently ran `npm --prefix server test` on a MacBook
at base 7793b2f with Task 1 changes. All 9 files and 33 tests passed in
4.03 s, including dashboard.test.js (1/1). Server lint and git diff checking
also passed. This run predates the reporting endpoints.

### Phase 6 final working tree

| Check | Result |
| --- | --- |
| npm --prefix client test | 11/11 files, 39/39 tests passed in 1.68 s |
| git diff --check | Passed for tracked changes |
| npm --prefix client run lint | Passed |
| npm --prefix server run lint | Passed |
| npm --prefix client run build | Passed in 892 ms |
| Backend after Task 1 | Pending local verification. No repeat of blocked localhost run. |
| Both dependency audits | DNS failed with ENOTFOUND registry.npmjs.org. No vulnerability result. |

Run these from the checkout root on a machine with localhost and npm registry access. The server tests use temporary MongoDB. No Atlas connection or external seed is required.

```sh
npm --prefix server test
npm --prefix server audit --omit=dev
npm --prefix client audit
git diff --check
```

Record the final file and test totals, including reports.test.js, and both audit summaries. The new cases cover administrator access, rejected filters and bodies, IST endpoints, missing resources, cancellation, empty CSV, formula protection, quoting, pagination and overflow.

### Manual checks pending

Repeat on desktop (1440 px), tablet (768 px) and mobile (390 px) using disposable local data.

1. As a member, verify six cards, the first-booking state, both resource shortcuts and My Bookings. Select a resource, book a future slot, return and refresh. Check IST times, next reservation and recent activity. Cancel and refresh. Check cancelled increases and upcoming decreases.
2. Confirm another member's bookings stay private. Open /admin/dashboard and /admin/reports directly as a member and expect access denied. Sign out and confirm protected links require sign-in.
3. As an administrator, verify nine cards, both reservation lists and all four charts against local fixtures. Confirm management links and Reports work. On narrow screens confirm navigation closes after selection and table scrolling stays within the panel.
4. Check the last 30 IST days, exact midnight boundaries, invalid ranges, optional resource ID and empty results. Page forward and apply a different filter to reset to page one. Confirm category and resource totals reconcile across pages.
5. Edit the draft without applying and download. Inspect the filename, header, all applied groups and counts against unchanged data. Check quotes, line breaks and protected formula prefixes in a text editor. Confirm an over-limit export asks for narrower filters.
6. Simulate a failed load, retry and expire the session. Confirm stale dashboard or report data disappears.

## Phase 5 — 2026-12-24

### Independent MacBook verification reported by the developer

| Suite | Files passed | Tests passed | Duration |
| --- | --- | --- | --- |
| Backend | 8/8 | 32/32 | 3.81 s |
| Frontend | 9/9 | 32/32 | 1.55 s |
| Total | 17/17 | 64/64 | |

Both linters passed. The production build passed in 840 ms. The backend production dependency audit and frontend dependency audit each reported zero vulnerabilities. Git diff checking passed. Private environment files were ignored and untracked.

The developer reported completing Phase 5 manual browser testing. No individual scenario outcomes or screenshots were supplied. Phase 4 manual Postman testing remains deferred.

### Earlier implementation run

From the repository root, `npm --prefix client test` passed 32 tests across 9 files with mocked API calls. `npm --prefix client run lint` passed without diagnostics. `npm --prefix client run build` passed in 945 ms. No live database was used.

### Browser checklist for future regression testing

Use isolated accounts and disposable data only.

1. As a member, book across midnight IST. Verify both endpoints in history and details, try an overlap and cancel. Confirm retained history, denial at /admin/bookings and isolation from another member.
2. As an admin, filter and paginate all bookings. Check actor IDs, cancel another member’s future booking and verify it in that member’s history.
3. Check inactive resources, mobile layout, keyboard focus after dialogs and competing confirmations in two sessions.

## Phase 4 — 2026-12-24

Run from the checkout root with dependencies installed. Allow loopback listeners and access to the MongoDB test binary if uncached. Booking tests create a disposable single-node replica set and check its loopback URI before connecting. The standalone suite checks refusal without partial writes. No Atlas connection or private environment setup is needed.

```sh
npm --prefix server test
npm --prefix server run lint
npm --prefix client test
npm --prefix client run lint
npm --prefix client run build
npm --prefix server audit --omit=dev
npm --prefix client audit
```

The developer independently verified the original Phase 4 changes on a MacBook. Backend passed 27/27 across eight files, frontend passed 17/17 across five files, both lints and Git diff checking passed, and the production build took 846 ms. Backend production and frontend audits each reported zero vulnerabilities. This resolves the initial sandbox loopback and registry DNS verification gaps for that revision.

Five additional booking tests were added during review. Backend lint passed. The expanded sandbox run collected 32 tests with 8 passed, 3 failed and 21 skipped because loopback binding failed (EPERM). The subsequent independent MacBook run passed 32/32 tests across 8/8 files in 3.83 seconds, including 9/9 booking tests and all five new regression cases. Backend lint passed after the additions. The developer confirmed that Git ignores both untracked environment files, `server/.env` and `client/.env`. Concurrent request tests exercise possible orderings without guaranteeing a particular interleaving.

### Manual Postman check on a disposable database (deferred)

Automated API integration and database tests passed. The developer deferred manual Postman testing because the Postman app or Desktop Agent was not working on the MacBook. The steps below are for future verification.

1. From the repository root with server dependencies installed, run the following in a separate terminal. It injects a single local replica into the app, generates a temporary signing key and creates three fictional accounts. Leave the terminal open. Do not use the normal server or seed commands for this check.

```sh
cd server
node --input-type=module <<'NODE'
import { randomBytes } from 'node:crypto'
import mongoose from 'mongoose'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { createApp } from './src/app.js'
import { readConfig } from './src/config/env.js'
import { userModel } from './src/models/User.js'
import { register } from './src/services/authService.js'
const replica = await MongoMemoryReplSet.create({ replSet: {
  name: 'postman', count: 1, ip: '127.0.0.1', storageEngine: 'wiredTiger'
} })
const connection = mongoose.createConnection()
try {
  const uri = replica.getUri('postman')
  if (uri !== 'mongodb://127.0.0.1:' + replica.servers[0].instanceInfo.port +
    '/postman?replicaSet=postman') throw Error('Unexpected URI')
  await connection.openUri(uri, { directConnection: true })
  const config = readConfig({ NODE_ENV: 'test', JWT_SECRET: randomBytes(32).toString('hex') })
  for (const name of ['admin','owner','other']) {
    await register(userModel(connection), {
      name, email: name+'@example.org', password: 'LocalOnly!9274'
    }, name === 'admin' ? 'admin' : 'user')
  }
  const server = createApp({ ...config, connection }).listen(5104, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.once('listening', () => console.log('Ready on http://127.0.0.1:5104/api'))
    process.once('SIGINT', () => server.close(resolve))
  })
} finally {
  try { await connection.close() } finally { await replica.stop() }
}
NODE
```

2. Wait for Ready. In Postman Desktop use a local collection with base URL `http://127.0.0.1:5104/api`. Use the cookie jar, clear any existing resourcehub cookie for 127.0.0.1 and disable redirects. For every POST and PATCH select raw JSON and send these headers.

```http
Origin: http://localhost:5173
X-ResourceHub-Request: 1
Content-Type: application/json
```

3. GET `/bookings` before login should return 401. POST `/auth/login` with `{"email":"admin@example.org","password":"LocalOnly!9274"}` should return 200 and set the resourcehub cookie. Repeat login with owner or other as the email prefix whenever changing identities. GET `/auth/me` to confirm each switch.
4. As admin POST `/resources` with `{"name":"Demo","category":"Meeting Room","description":"Local only","location":"East","capacity":4}`. Expect 201. Save data._id as collection variable `rid`.
5. Sign in as owner. Use a future UTC date throughout, replacing 2030-06-01 if necessary. GET `/resources/{{rid}}/availability?startAt=2030-06-01T09:00Z&endAt=2030-06-01T10:00Z` should return 200 and data.available true.
6. POST `/bookings` with `{"resourceId":"{{rid}}","startAt":"2030-06-01T09:00Z","endAt":"2030-06-01T10:00Z"}`. Expect 201 and data.status confirmed. Save data._id as `bid`. Repeat availability for false. Retry creation with 09:30–10:30 for 409, then 10:00–11:00 for 201. Keep the original bid. Omitting the custom header should return 403. Sending equal start and end with all headers should return 400.
7. GET `/bookings?resourceId={{rid}}&status=confirmed&page=1&limit=1` should return 200 with total 2 and one item. GET `/bookings/{{bid}}` should return 200. Sign in as other. The list should have total 0. Both detail and PATCH `/bookings/{{bid}}/cancel` with `{}` should return 404.
8. As owner PATCH `/bookings/{{bid}}/cancel` with `{}`. Expect 200 with cancelled status, cancelledAt and cancelledBy. Repeat for 409. The original interval should be available again. GET `/bookings?resourceId={{rid}}&status=cancelled` should include bid.
9. As admin PATCH `/resources/{{rid}}/status` with `{"isActive":false}` for 200. As owner retry the original creation and availability for 404. The original booking detail should still return 200. Stop the disposable server with Ctrl+C and clear the local test cookie.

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
