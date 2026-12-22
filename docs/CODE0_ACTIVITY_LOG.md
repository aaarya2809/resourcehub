# ResourceHub activity log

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
