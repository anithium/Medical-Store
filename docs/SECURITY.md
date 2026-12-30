# Security baseline

## Implemented controls

- Tenant isolation is enforced by tenant resolution, tenant-scoped database filters and an authenticated tenant-ID match.
- Browser sessions use bcrypt password hashes and HTTP-only, SameSite cookies; production cookies are Secure.
- Cookie-authenticated mutations require an exact configured frontend Origin.
- JWTs are issuer-validated, expire after eight hours and are checked against the current active user record on every admin request. Role changes and account disablement take effect on the next request.
- Login is rate-limited separately; a general API rate limit is also enabled.
- Request bodies use Zod validation; public responses select only the disclosure fields required by the website.
- Expired / archived licences and ended pharmacist appointments are excluded from public disclosure.
- PTR / PTC are omitted from public retail pharmacy APIs.
- Stock publication snapshots are immutable at the application layer, versioned per tenant and fingerprinted with SHA-256.
- Privileged mutations and publication events are recorded in tenant-scoped audit logs.
- Image uploads use a signed Cloudinary request. The Cloudinary API secret stays on the backend; the dashboard client validates JPG, PNG and WebP files up to 5 MB. Configure Cloudinary upload restrictions as an additional account-side control.
- Admin team access is owner-only. Owners can create, disable, change role and reset manager/staff accounts; disabled accounts cannot continue using an existing session.
- Every administrator can change their own password after verifying the current password; the session is renewed and the action is audited.
- Sample records use an explicit `isDemo` flag and public warning. Sample identifiers are intentionally invalid and demo pages are excluded from the sitemap.

## Operational requirements

- Store secrets only in environment variables / secret managers. Never commit `.env`, `.env.local`, real licence scans or production credentials.
- Set a unique random `SESSION_SECRET` of at least 32 characters.
- Configure CORS and `FRONTEND_URL` to the exact trusted application origin.
- Use HTTPS in production and secure database network access.
- Keep Cloudinary credentials server-side and restrict the Cloudinary account / upload folder to the application.
- Back up MongoDB and periodically test restoration.
- Review audit logs and access accounts regularly.
- Do not store prescription/customer health information in v1.

## Remaining security work

- Add automated tenant-isolation, auth, upload and publication integration tests.
- Add MFA, invitation acceptance, password expiry / forced first-login password change and session revocation controls.
- Add malware scanning, image transformation and uploaded-asset deletion lifecycle.
- Run dependency vulnerability remediation and automated security scanning before production.
- Review retention, consent-document evidence and privacy notices with qualified counsel.
- Add monitoring, alerting and incident-response procedures.

**Consent limitation:** The current pharmacist workflow records an explicit admin confirmation, timestamp, consent text version and acting account. This is useful audit metadata but does not replace a signed consent record or legal review of the photo-consent process.
