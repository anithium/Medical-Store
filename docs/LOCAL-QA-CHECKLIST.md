# Local QA Checklist

Run this checklist after `npm run dev` with the local sample tenant.

## Environment and startup

- [ ] MongoDB container is healthy: `docker compose ps`.
- [ ] Backend uses `backend/.env`; frontend uses `frontend/.env.local`.
- [ ] `DEFAULT_PHARMACY_SLUG` matches the demo tenant slug.
- [ ] `npm run seed:demo` completes and prints the public and admin URLs.
- [ ] `GET http://localhost:5000/api/v1/health` returns `status: ok`.
- [ ] Root `http://localhost:3000` redirects to the configured tenant public page.

## Team access

- [ ] Owner can create manager and staff accounts with a temporary password.
- [ ] Manager can manage catalogue and stock but cannot manage team access or verify licences.
- [ ] Staff can update inventory but cannot edit the pharmacy profile, licences or catalogue.
- [ ] Owner can change manager/staff roles, disable accounts and reset passwords.
- [ ] Disabled accounts cannot sign in.
- [ ] Audit log records team account creation and changes without storing passwords.

## Tenant onboarding

- [ ] Run `npm run tenant:create` with a new slug and owner credentials.
- [ ] Confirm the new profile is unpublished and has no invented licence or pharmacist records.
- [ ] Confirm the new tenant cannot access sample-tenant records.

## Public website

- [ ] Local sample-data warning is visible.
- [ ] Sample licence and pharmacist identifiers are clearly marked as invalid placeholders.
- [ ] Public profile shows the pharmacy name, licence holder, licensed address, contact and opening hours.
- [ ] Only verified, active, unexpired licences are shown.
- [ ] Active pharmacist details and image are shown.
- [ ] Public stock shows the publication timestamp in Asia/Kolkata time.
- [ ] Medicine search and availability filters work.
- [ ] Retail mode does not expose PTR, PTC or internal quantities.
- [ ] Stale or missing stock displays a warning.
- [ ] PvPI link and toll-free number are separate from the pharmacy website QR.
- [ ] No cart, checkout, prescription upload or patient account appears.

## Admin workspace

- [ ] Sign in with the local demo owner credentials.\n- [ ] Change password with current password and a new 12+ character password; confirm the session remains valid.
- [ ] Refresh preserves the authenticated dashboard session.
- [ ] Edit pharmacy profile and verify that changes unpublish it until reviewed.
- [ ] Add / edit / archive a licence; only an owner can mark a licence verified.
- [ ] Expired licences cannot satisfy profile publication requirements.
- [ ] Add pharmacist only after confirming the consent checkbox; verify consent version and actor are recorded.
- [ ] Pharmacist photo is not editable through the ordinary profile patch route.
- [ ] Add / edit / archive a medicine or medical device.
- [ ] CSV upload opens a preview; duplicate SKUs are rejected with row feedback.
- [ ] XLSX upload reads the first worksheet and rejects unsupported headers / oversized files.
- [ ] Inventory changes do not modify an existing published snapshot.
- [ ] Stock publication creates a new version and SHA-256 fingerprint.
- [ ] Publication history and audit log are tenant-scoped.
- [ ] QR poster points to the tenant public page and prints correctly on A4.

## Hospital / in-patient mode

- [ ] Configure hospital / in-patient mode.
- [ ] Add catalogue rows with manufacturer, brand, generic, PTR and PTC.
- [ ] Attempt publication with missing required price fields; API should reject it.
- [ ] Complete the fields and publish; public stock shows PTR / PTC.
- [ ] Switch back to retail mode; public retail API omits PTR / PTC.

## Tenant isolation and security

- [ ] A session for one tenant cannot read or mutate another tenant's admin records.
- [ ] Mutations without the configured Origin are rejected.
- [ ] Login attempts are rate-limited.
- [ ] Session cookies are HTTP-only and secure in production mode.
- [ ] Cloudinary API secret is never returned to the browser.
- [ ] Invalid file types and files over 5 MB are rejected by the upload control.
- [ ] Never publish sample records as real pharmacy disclosures.

## Release checks

- [ ] `npm test` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm run build` passes.
- [ ] Run security / dependency review and resolve critical and high findings.
- [ ] Obtain the signed UP FSDA order and district Drug Inspector clarification before client sign-off.
