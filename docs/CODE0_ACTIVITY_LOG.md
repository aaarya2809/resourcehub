# ResourceHub activity log

## 2026-12-24 — Phase 7

Work item 6b2cec7118b0984e7716153a on code0/resourcehub-phase-7.

1. Recorded client baseline (39 tests) and added IST boundary cases. Registry DNS blocked audits. Loopback binding blocked server integration tests.
2. Improved focus, navigation, auth feedback, pending states and request errors.
3. Updated dashboard cards and charts, catalogue status, responsive actions and pagination.
4. Added lazy resource search with cancellation, scoped pagination, keyboard controls and historical choices.
5. Integrated booking and report filters with applied IST ranges and CSV state. Replaced detail requests with a scoped label query.
6. Inspected session, role, request, query and CSV controls. Restricted inactive names on personal dashboards and added scoped projection tests. No dependency changes.
7. Client tests passed 44/44, both linters and production build passed. JS grew from 377.26 to 381.74 kB (gzip 123.21 to 124.28). CSS grew from 19.08 to 23.64 kB (gzip 4.52 to 5.20). Server test exit 1 with loopback EPERM, 9 passed, 3 failed, 25 skipped. Browser checks pending. See TESTING.md and KNOWN_LIMITATIONS.md for remaining verification.

## 2026-12-24 — Phase 6

Work item 6b2ce5321b66acaa64d11959 on code0/resourcehub-phase-6 added personal and administrator summaries, booking indexes, IST reports, CSV export, dashboards, CSS charts and protected navigation. Added backend and frontend tests and updated authentication fixtures. Security review identified unparsed GET bodies, so dashboard validators now reject nonempty or transfer-encoded bodies. Booking writes were unchanged. See [verification](TESTING.md) for independent results and pending checks.

## 2026-12-24 — Phase 5

Closed the Phase 5 implementation review covering API integration, IST conversion, stale availability checks, duplicate submissions, conflicts, cancellation, access controls, paginated history and error handling.

The developer reported 64/64 automated tests passing independently on a MacBook, both linters passing, a successful 840 ms production build, zero vulnerabilities in both scoped audits and a clean Git diff check. The developer also reported completing manual browser testing. Phase 4 manual Postman testing stays deferred.

Recorded a resource-name selector for Phase 7 to replace manual resource ID entry.

Added IST booking review and confirmation, role-specific history, filters, detail reads and cancellation. Reviewed protected routes, session expiry, request headers and strict write fields. Kept the backend and dependencies unchanged. See [verification](TESTING.md) for run results.

## 2026-12-22
- Analyzed assessment requirements and agreed on the MERN architecture, booking rules and Phase 1 scope.
- Verified the existing checkout and origin URL. GitHub HEAD lookup failed at DNS resolution.
- Began project setup with Git exclusions and package manifests.
- git check-ignore confirmed client/.env and server/.env are excluded.
- npm --prefix client install exited 1 (ENOTFOUND registry.npmjs.org). npm --prefix client ls --depth=0 reported missing dependencies. Stopped at the first task. Server installation, implementation, tests, lint, build, health, Atlas and manual checks remain pending.

### Resumed after user installation

- Reused both local installations and lockfiles. Both npm ls --depth=0 checks exited 0. Git exclusions verified for both .env files, node_modules folders and client/dist.
- Added Express app and startup modules, restricted CORS, Helmet, JSON errors, environment validation, Atlas connection and ping, health script, ESLint and Vitest with Supertest.
- Server ESLint passed. Three of six tests passed covering configuration, health, origin handling and JSON 404 in process. Three Supertest tests failed before requests with listen EPERM on loopback, including after retry. Added a safe listener diagnostic to check:health and confirmed EPERM there too.
- Added Vite, Tailwind, welcome page, Axios health check and retry, public URL example and Testing Library coverage. Fixed an initial ESLint error for a dynamic icon. Final client lint, two mocked tests and production build passed.
- Documented setup and verification. Pending local server tests, live health, Atlas ping, transaction capability and manual browser review. No Phase 2 work or push.

### Local backend verification and port alignment

- The developer independently ran both backend test files in VS Code. All 6 tests passed. macOS Control Center occupied port 5000, so the developer started Express on 5001 and confirmed HTTP 200 from GET /api/health.
- Updated Express and Axios defaults and README to use 5001. Both environment examples already matched. Private environment files were left untouched.
- Atlas is unconfigured. Database connectivity, transaction support and live frontend integration remain unverified.
- Two moderate backend findings were reported. The npm registry lookup failed with ENOTFOUND. The offline audit had no findings and cannot confirm current advisory status. Package names, impact and fixes remain pending an online audit.
- The server lockfile flags ESLint 9.39.5 as unsupported. It is a development dependency. Deferred a major upgrade for separate compatibility testing. No dependency changes.
- After the edit, direct assertions for the default port and explicit override passed. Both linters, both mocked client tests, the Vite build and git diff --check passed.

### Final Phase 1 review on 2026-12-22

- The developer configured the Atlas cluster, database user, IP access and private server environment on the MacBook. Express reported a connected database on 5001 after the startup ping. The Vite page on 5173 showed the green API online indicator. The developer confirmed HTTP 200 and 6/6 backend tests across two files. This supersedes the earlier pending connection and integration entries.
- Checked the working tree, port defaults, CORS origin, startup ping and Axios URL. Git ignore checks confirmed both private environment paths, dependency folders and client build output are excluded. No private environment files, PEM or key files appeared in the index. No credentials were inspected.
- Reran both linters, client tests (2/2 with mocked API) and Vite production build successfully. Backend rerun passed 3/6 here. The three Supertest cases still hit listen EPERM on loopback. Local verification above covers these tests. The separate check:health script has no confirmed successful run.
- Both online npm audits failed with registry DNS errors. The two previously reported moderate server findings remain unclassified. Both lockfiles flag ESLint 9.39.5 as deprecated development tooling. No upgrades applied. Retry npm --prefix server audit, npm --prefix server audit --omit=dev and npm --prefix client audit with registry access.
- Reviewed the responsive grid and wrapping status controls in source. Check card labels near the 640px three-column breakpoint, mobile layout and zoom in a browser. The indicator refreshes on load or manual retry. Atlas transaction capability remains untested.
- Updated README startup instructions and verification history. No Phase 2 changes or push.

### Phase 1 follow-up — local audit and health verification

- The developer completed the audits locally after the earlier registry DNS failures. The frontend and production-only backend audits each reported zero vulnerabilities. The full backend audit reported two moderate findings involving the indirect dependency `minimatch` through `nodemon`.
- The developer ran `npm audit fix` in `server/`. Both moderate findings remained. Recorded this as a known development dependency limitation. No forced fix or breaking upgrade was applied during this review.
- Verified the installed path with `npm --prefix server ls minimatch --all`. Nodemon 3.1.14 uses minimatch 10.2.6. ESLint uses a separate minimatch 3.1.5. The finding counts come from the developer's local audit.
- The developer confirmed Atlas connectivity and HTTP 200 from `GET /api/health` with the database connected. Rechecked both private environment paths with `git check-ignore` without opening either file.
- The previous local backend result (6/6) and mocked frontend result (2/2) remain the last reported suite results. No new post-fix suite results were supplied. The health check confirms connectivity only.

## Phase 2 baseline — 2026-12-22

Developer verified on MacBook in VS Code that server tests passed 6/6, server lint passed, client tests passed 2/2 and Vite built 1743 modules in 743 ms. Git diff formatting passed and both private env paths were ignored. Developer confirmed push of 7e0fbcc and reviewed server/package.json with mongodb-memory-server ^12.1.0 added for development and existing direct versions unchanged.

CodeZero server run hit localhost EPERM (3 passed, 3 blocked). Client ESLint passed. Git diff --check was clean and git check-ignore matched both env files. The local .code0/tasks work item is machine-specific.

## Phase 2 implementation — 2026-12-22

Added /.code0/ to .gitignore for local task state. Kept the existing development dependency changes. Added isolated MongoDB fixtures, auth configuration, model, manual seed, registration, JWT session and role middleware, client session restoration, forms and guarded dashboards. No private files accessed, real seed, Atlas tests, commits or pushes.

- npm --prefix client test passed 7/7 after correcting password toggle wording and jsdom toast checks. Client lint passed. Vite built 1772 modules in 861 ms.
- npm --prefix server run lint passed. A validation regression found by the new tests was fixed with explicit string field checks. npm --prefix server test finished with 8 passed, 3 failed at localhost listen EPERM and 5 skipped because mongodb-memory-server could not bind. Elevated execution also encountered EPERM. No external database fallback.
- Server production, full server and client audits returned ENOTFOUND registry.npmjs.org even after retries. Prior counts are historical.
- Full local server suite, refreshed audits and manual browser verification remain pending. See TESTING.md.

## Phase 2 review — 2026-12-22

- The developer confirmed frontend and backend communication, Atlas connectivity, the registered user's name on the regular dashboard, administrator account setup and access to the admin dashboard. These observations supersede the corresponding pending items above.
- Rechecked Git formatting and ignore rules. Both private environment files are ignored and untracked. Reviewed tracked changes and untracked source, tests, examples and documentation. Found no live credentials or unrelated generated files. Sample passwords occur in tests.
- Reran both linters, the client build and seven mocked client tests successfully. Server tests recorded 8 passes, 3 HTTP failures and 5 skips because loopback binding returned EPERM. All three npm audits failed at registry DNS resolution.
- Recorded registration abuse risks in [limitations](KNOWN_LIMITATIONS.md). The administrator guard has a mocked client test, but live denial for a regular user remains unchecked and the server role integration test was skipped. See [testing](TESTING.md) for remaining checks.

## Phase 2 registration limit — 2026-12-22

- Added a separate five-attempt registration allowance per IP per 15 minutes before validation. Successful registrations count. Login still counts failures only. Duplicate emails still return 409 and can reveal membership.
- Added tests for the sixth request and independent counters in both directions. Server lint passed. Vitest with environment file loading disabled recorded 8 passes, 3 failures and 6 skips on both the initial run and elevated retry. Local socket binding failed with `EPERM` before the auth suites could run.
- The developer overcame the sandbox localhost restriction by running the suite independently on a MacBook. All 17 tests in 5 files passed in 3.32 seconds, including both rate limits, authentication, authorization, sessions, health and application tests. Successful and invalid registrations counted independently of login.
- Local backend production and frontend audits reported zero vulnerabilities. The full backend audit reported two moderate development dependency vulnerabilities involving nodemon and minimatch. The developer confirmed Git diff formatting passed and both private environment files were ignored.

## Phase 3 resource management — 2026-12-22

- Worked in chat on code0/resourcehub-phase-3 at ba797f6 after task controls remained unavailable. Left the panel unchanged. Baseline diff was empty. Localhost EPERM blocked the sandbox server baseline (8 passed, 3 failed, 6 skipped). The developer independently reported 17 backend passes across five files. The client baseline passed 7 tests here.
- Added isolated resource tests, connection-scoped model, validation, authenticated reads, administrator writes and PATCH CSRF checks. Added shared navigation and dashboard totals, catalogue and details, administrator forms and confirmation dialogs. Switched filters to explicit submission after a multi-character input test failed. Fixed a duplicate-submit error with disabled form fields.
- Added a confirmation-gated local sample script and isolated rerun tests. Did not run the seed command. Updated usage, API, verification and limitations documentation.
- Final client suite passed 17 tests in five files. Both linters and the client production build passed. The expanded backend suite still encountered localhost EPERM (8 passed, 3 failed, 11 skipped). Added further validation cases during review. Independent post-change backend and manual browser checks remain pending.

## Phase 3 follow-up — 2026-12-23

- The developer independently verified the expanded suite on a MacBook. Backend passed 22/22 across seven files in 3.59 s and frontend passed 17/17 across five files in 1.23 s with React key warnings. Both linters, build and Git formatting passed. Both private environment files were reported ignored. Backend production and frontend audits each reported zero vulnerabilities. The prior backend development findings remain open.
- The developer confirmed administrator login, layout, sidebar navigation, Manage Resources, creation and editing. Other manual checks remain listed in TESTING.md.
- Kept the request identity private to useResources and passed explicit filter and pagination props on both pages. Client tests passed 17/17 in 1.20 s with no warnings. Client lint and production build passed. The sandbox backend suite was not repeated.
- Reviewed the working tree, including untracked files, for credential exposure, scope, authorization, CSRF, visibility and write validation. Updated Phase 3 documentation.

## Independent frontend regression — 2026-12-23

- After the React key correction, the developer reported 17/17 frontend tests passing in 5/5 files in 1.22 s on the MacBook without key-spreading warnings. Frontend lint passed and the production build succeeded in 838 ms. The 22/22 backend result predates the frontend correction.
- The developer reconfirmed the administrator management page and resource creation. The remaining manual checks and two moderate development dependency findings stay open.
- Reviewed 13 modified and 23 untracked files against the Phase 3 scope. The local main and feature branch tips both pointed to ba797f6. This follow-up changed documentation only.

## Phase 4 — 2026-12-24

- Submitted the plan to original work item 6b2b656318b0984e7715b246. A duplicate opened during resumption and remained unused. After approval and the developer's confirmation that the previous session was idle, continued on code0/resourcehub-phase-4 from e13384f.
- Worked through seven tasks covering isolated tests, models and indexes, session and CSRF checks, transactions, retrieval and availability, cancellation and verification. Kept the resource version server-controlled. The active-resource increment serializes competing creates before the half-open interval check. Cancellation preserves actor, time and history.
- The sandbox blocked loopback listeners (EPERM) and registry DNS (ENOTFOUND). The developer independently reported 27/27 backend tests in eight files, 17/17 frontend tests in five files, both lints and Git diff check passing, a production build in 846 ms and zero findings in backend production and frontend audits.
- Reviewed all seven new files and tracked integration changes. Added five tests covering partial overlap across competing requests, independent resources, post-insert rollback, cancellation races and ownership, historical bookings and deactivation races. Backend lint passed. The expanded sandbox run had 8 passed, 3 failed and 21 skipped due to loopback restrictions. No Atlas writes, frontend implementation, commit, merge or push.
- The developer independently verified the expanded suite on a MacBook. All 32 backend tests passed across 8 files in 3.83 seconds, including 9 booking tests and all five added regressions. Backend lint passed after the additions. The earlier frontend result remains 17/17. Both scoped audits were clean, frontend lint, the production build and Git diff check passed, and both private .env files were ignored and untracked.
- Automated API integration and database tests passed. The developer deferred manual Postman testing because the Postman app or Desktop Agent was not working on the MacBook.
