# Phase 2 verification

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

## Results on 2026-12-22

| Check | Evidence |
| --- | --- |
| Live integration | Developer confirmed frontend and backend communication and a successful Atlas connection. |
| Regular account | Developer opened the dashboard and saw the registered user's name. |
| Administrator | Developer configured the account and opened the admin dashboard. |
| Git | Developer and reviewer confirmed formatting and ignore rules. Neither private .env path is tracked. |
| Client | 7/7 mocked tests passed. ESLint and production build passed. |
| Server | ESLint passed. Of 16 tests, 8 passed, 3 HTTP tests failed at socket setup and 5 database tests were skipped after fixture startup failed. Loopback binding returned `EPERM`. |
| Dependency audits | All three commands failed with registry DNS error `ENOTFOUND`. Current counts are unknown. |

Rerun the server suite with local ports available and the audits with registry access. Dashboard access alone does not establish that a regular account is denied administrator access.

## Remaining manual checks

Use a separate development setup with a disposable database and test accounts only. Keep the actual Atlas configuration untouched. Start both services as described in README. Use the exact configured origin. Do not capture cookies or private values in screenshots or logs.

1. At 375 px and desktop width, tab through the forms. Check focus, password toggle, validation and busy states. Register a disposable member, confirm redirect to login and try a duplicate email.
2. Sign in, refresh /dashboard, and open /admin/dashboard directly. Confirm the member sees access denied. Sign out, refresh and verify the login redirect.
3. With a disposable admin, refresh /admin/dashboard and switch between dashboards. Retry the seed for an existing disposable account and confirm refusal.
4. Check expiry by waiting for a short configured session to expire and refreshing. Stop the API and reload a protected page, then restart and retry. Check that failed logout is reported and the welcome health retry still works.

See [activity log](CODE0_ACTIVITY_LOG.md) for observed results.
