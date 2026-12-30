# Security baseline

- Tenant isolation is a release blocker.
- Use secure HTTP-only, SameSite cookies for browser sessions.
- Implement CSRF/origin protections for state-changing cookie-authenticated routes.
- Hash passwords with Argon2id or bcrypt using a suitable work factor.
- Rate-limit login, password reset, import and public search endpoints.
- Validate all request bodies, query strings and path params with Zod.
- Allowlist file types and enforce upload size limits; scan files where infrastructure permits.
- Store secrets only in deployment secret managers / environment variables.
- Restrict CORS to configured application domains.
- Apply Helmet security headers and avoid leaking stack traces.
- Record privileged changes and publication events in append-only audit records.
- Back up MongoDB and periodically test restoration.
- Do not store prescription/customer health information in v1.
