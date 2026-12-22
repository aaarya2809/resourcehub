# Phase 2 limitations

- Logout clears the current browser cookie. A copied signed token remains usable until expiry. Roles are fetched from MongoDB on authenticated requests. An open page can show stale information until refresh or another API request.
- Login throttling counts failed requests per IP within one process, five per 15 minutes. Restarts clear counters. Shared IPs can share limits. Review trusted proxy configuration and shared storage before scaling.
- Deploy the UI and API on the same site over HTTPS with the exact browser origin configured. Serve the SPA entry point on direct page loads. Cross-site cookies are unsupported.
- Dashboards are placeholders. Role checks on future sensitive APIs must run on the server. The current restricted HTTP endpoint exists only in tests.
- The last developer audit reported two moderate development findings via nodemon and minimatch. Current counts are unknown because registry DNS failed. No forced upgrades were applied.
- The developer verified live frontend and backend communication, Atlas connectivity, the registered name on the regular dashboard and access with a configured administrator account. Atlas transactions, live member denial, session expiry, logout, recovery and responsive layouts remain unverified.
- Loopback restrictions left three HTTP tests failed at setup and five database tests skipped. See [testing](TESTING.md) for rerun instructions.
- Registration accepts requests without a rate limit and returns 409 for existing emails. This can reveal membership and allows repeated expensive password hashing. Review registration limits and duplicate-account messaging before public deployment.
