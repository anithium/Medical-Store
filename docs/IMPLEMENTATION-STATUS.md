# Implementation status

**Current state:** Maintained local-development foundation with a data-driven pharmacy website, tenant admin workspace and pharmacy disclosure workflows. Hosting and production credentials are intentionally not configured.

## Implemented

### Public pharmacy website
- Root homepage resolves to `DEFAULT_PHARMACY_SLUG`; it no longer renders hard-coded sample pharmacy information.
- A safe local setup page is shown when no default tenant is configured.
- Tenant public profile displays pharmacy name, licence holder, licensed address, verified current licence records, appointed pharmacist name / registration / photograph, contact details and opening hours.
- Public medicine directory supports client-side search and availability filters.
- Published stock displays the publication timestamp in Asia/Kolkata time and warns when missing or older than seven days.
- Hospital / in-patient mode displays PTR and PTC from the published snapshot.
- Medical devices can be catalogued separately from medicines.
- Local sample data is prominently watermarked and uses intentionally invalid identifiers.
- Responsive light visual system, pharmacy logo support and original SVG illustration assets.
- Privacy notice and terms-of-use starter pages linked from the public pharmacy footer.

### Admin workspace
- Tenant-scoped login and role-based admin dashboard.
- Pharmacy profile editing: pharmacy category, firm name, licence holder, licensed premises, logo, phone, WhatsApp, email, opening hours, map URL and description.
- Signed direct-to-Cloudinary upload control for pharmacy logos and pharmacist photographs; image URL entry remains available as a fallback.
- Licence creation, verification, editing and archiving.
- Pharmacist creation, editing and archiving with a consent confirmation record.
- Medicine / medical-device catalogue management and record editing.
- Inventory quantity updates and publication controls.
- CSV import with row validation and rejected-row feedback.
- Publication history with immutable snapshot fingerprint.
- Tenant-scoped audit log view.
- Owner-only team access screen for manager / staff accounts, role changes, disable / enable and password resets.
- Print-ready A4 pharmacy website QR poster and separate reference to the official PvPI poster.

### API and data integrity
- Express 5, Zod validation, MongoDB / Mongoose.
- Tenant-scoped database filters and HTTP-only JWT sessions.
- Login rate limiting, trusted-Origin enforcement, security headers, CORS and request rate limiting.
- JWT issuer validation.
- Public endpoints expose only selected pharmacy disclosure fields.
- Expired licences and ended pharmacist appointments are excluded from public disclosure.
- Stock publication requires a published pharmacy profile and non-empty catalogue.
- Hospital-mode publication blocks missing manufacturer, brand, generic, PTR or PTC values.
- Stock snapshots store a SHA-256 fingerprint and tenant-scoped atomic version sequence.
- Public retail APIs omit PTR and PTC.
- Pharmacist photo consent metadata records timestamp, consent version and admin actor.

### Local development
- Docker Compose MongoDB service.
- Separate backend and frontend environment templates.
- Local demo tenant seeder with invalid sample identifiers and a prominent public warning.
- Automated backend Zod schema tests for medicine / medical-device, pharmacy profile and pharmacist photo-consent validation.
- Repeatable CLI onboarding for new pharmacy tenants and owner accounts, creating a separate unpublished profile.
- Root scripts for concurrent development, typecheck, build and local sample seeding.

## Remaining before production or client onboarding

- Run the latest GitHub Actions typecheck and production build after all current changes.
- Add automated backend unit / integration tests and Playwright end-to-end tests, especially cross-tenant isolation and publication workflows.
- Add configurable column mapping for pharmacy-specific CSV / XLSX exports; current import supports the documented header names and previews CSV rows before submission.
- Improve CSV duplicate-SKU detection and row-level MongoDB bulk-write error reporting.
- Add a platform-operator onboarding UI and email-based account invitation workflow; CLI onboarding and owner-managed temporary-password accounts are available now.
- Add custom-domain / subdomain routing and dedicated premises/domain mapping.
- Add account invitations, password reset, MFA, session revocation and user management.
- Complete formal consent evidence workflow (signed consent document / upload and retention policy); current admin confirmation and metadata are not a substitute for legal review.
- Add scheduled reminders for weekly stock updates and licence / pharmacist expiry, with delivery provider configured by the operator.
- Add public stock snapshot archive browsing and optional export.
- Add malware scanning / stricter media validation, Cloudinary transformations and deletion lifecycle for uploaded images.
- Add automated backups, monitoring, observability, security scanning and dependency remediation.
- Review and complete pharmacy-specific privacy / terms wording with the client and qualified counsel.
- Confirm exact signed UP FSDA circulars, applicable licence categories, stock format, retail price-list interpretation and domain requirements with the local Drug Inspector.

## Local commands

```bash
docker compose up -d mongodb
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
npm install
npm run seed:demo
npm run dev
npm run typecheck
npm run build
```

The demo seeder uses fictitious sample data. Never publish it as a real pharmacy's details.
