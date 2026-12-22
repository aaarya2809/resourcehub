# Phase 2 limitations

- Logout clears the current browser cookie. A copied signed token remains usable until expiry. Roles are fetched from MongoDB on authenticated requests. An open page can show stale information until refresh or another API request.
- Login throttling counts failed requests per IP within one process, five per 15 minutes. Restarts clear counters. Shared IPs can share limits. Review trusted proxy configuration and shared storage before scaling.
- Deploy the UI and API on the same site over HTTPS with the exact browser origin configured. Serve the SPA entry point on direct page loads. Cross-site cookies are unsupported.
- Dashboards are placeholders. Role checks on future sensitive APIs must run on the server. The current restricted HTTP endpoint exists only in tests.
- The developer's full backend audit found two moderate development dependency vulnerabilities involving nodemon and minimatch. The backend production and frontend audits found zero vulnerabilities.
- The developer verified live frontend and backend communication, Atlas connectivity, the registered name on the regular dashboard and access with a configured administrator account. Atlas transactions, live member denial, session expiry, logout, recovery and responsive layouts remain unverified.
- The sandbox blocked localhost binding with `EPERM`. Independent [MacBook verification](TESTING.md) covered all 17 backend tests, including registration throttling.
- Registration counts all attempts separately from login, five per IP per 15 minutes. The same process and shared IP limitations apply. HTTP 409 for existing emails still reveals membership. Review duplicate-account messaging before public deployment.
