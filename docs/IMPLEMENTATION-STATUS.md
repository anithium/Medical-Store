# Implementation status

**Current stage:** Functional demo foundation with UP pharmacy disclosure enhancements. Not production-ready; local verification and test/build sign-off remain required.

## Implemented in repository
- Next.js App Router + React + TypeScript + Tailwind light theme.
- Public demo homepage, searchable illustrative medicine directory and responsive tenant-specific public routes at `/p/[slug]`.
- Admin login UI wired to tenant login endpoint and preserves the pharmacy site ID when opening the dashboard.
- Interactive admin dashboard with pharmacy profile editing, licence creation/verification, pharmacist records, medicine creation, inventory updates, overview metrics and stock publication.
- CSV medicine import with a 2,000-row request cap, per-row validation and rejected-row feedback.
- Authenticated retrieval of saved pharmacy profiles, including unpublished drafts, so administrators can reopen and edit their existing details.
- Dashboard redirects expired sessions to the tenant-aware sign-in page and only shows licence verification controls to owner accounts.
- Locally generated pharmacy website QR code and print-ready A4 counter poster.
- Counter poster links to the official CDSCO PvPI QR poster and displays the PvPI toll-free number 1800 180 3024; the official QR is not substituted with a generated QR.
- Configurable pharmacy category (retail or hospital/in-patient) with separate hospital price-disclosure mode.
- PTR and PTC fields on medicine records, captured in immutable stock publication snapshots and shown publicly only for hospital/in-patient pharmacy mode.
- Public stock page displays India-time publication timestamp and warns when the latest snapshot is older than seven days.
- Express 5 API with health endpoint, security headers, CORS, JSON parsing, cookie parsing and rate limiting.
- MongoDB/Mongoose models for tenants, pharmacy profile, licences, pharmacists, medicines, inventory, users, stock publications and audit events.
- Tenant resolution middleware and tenant-scoped public APIs.
- JWT session cookie authentication and tenant-scoped admin API.
- Admin APIs for pharmacy profile, licence creation/update/verification/archive, pharmacist creation/update/archive, medicine creation/update/archive, inventory updates and weekly snapshot publication.
- Tenant-scoped admin overview, licence, pharmacist and inventory read APIs.
- Public tenant pages now render verified licence and appointed pharmacist records from the API.
- Cookie-authenticated admin, login and logout mutations require an exact match with the configured frontend Origin; missing and mismatched Origin headers are rejected.
- Bootstrap script for creating a tenant, pharmacy profile and owner account from environment variables.
- Product, architecture, regulatory, onboarding, stock import, tenancy and security documentation.

## Not yet implemented / release blockers
- Complete edit/archive flows for existing licence, pharmacist and medicine records; role-aware action visibility and richer validation feedback.
- Complete CRUD and edit/archive flows for licences, pharmacists and medicines.
- XLSX import, configurable column mapping and a pre-import preview; CSV import currently supports the documented header names and reports rejected rows.
- QR code generation and print-ready counter poster.
- Custom-domain routing and platform operator tenant onboarding UI.
- Password reset, account invitation, MFA and session revocation.
- A synchronised CSRF-token strategy remains a defence-in-depth improvement; current state-changing cookie-authenticated routes require the configured Origin header.
- File upload pipeline and pharmacist photo consent evidence workflow (current checkbox/timestamp is not sufficient evidence by itself).
- Automated unit, integration, e2e and cross-tenant isolation tests.
- Verified local production build/typecheck, deployment and monitoring.
- Final signed UP FSDA order review and district Drug Inspector confirmation.
- Confirm whether shared tenant URL paths meet the "own website" direction; dedicated domain/subdomain support is not yet implemented.
- Public licence expiry display and alerting; admin records currently need stronger validity/expiry handling.
- Weekly stock import preview, XLSX support, snapshot history UI and publication integrity hash.

## Local setup (initial)
1. Install Node.js 22 or later and MongoDB / MongoDB Atlas.
2. Copy root `.env.example` to `.env` and fill local values.
3. Run `npm install` at repository root.
4. Run `npm run dev` for frontend and backend.
5. To create the first tenant and owner, run `npm --workspace backend run seed` after filling the required bootstrap variables.
6. Add and verify licence and pharmacist records through the API before publishing the pharmacy profile.

The seed script creates an owner password hash; do not use a weak or shared password. Do not put real client secrets or private documents into Git.

## API route outline
- `GET /api/v1/health`
- `POST /api/v1/auth/:slug/login`
- `POST /api/v1/auth/:slug/logout`
- `GET /api/v1/public/:slug/pharmacy`
- `GET /api/v1/public/:slug/licences`
- `GET /api/v1/public/:slug/pharmacists`
- `GET /api/v1/public/:slug/stock/latest`
- `GET /api/v1/public/:slug/medicines?q=`
- `GET /api/v1/admin/:slug/pharmacy`\n- `PATCH /api/v1/admin/:slug/pharmacy`
- `POST /api/v1/admin/:slug/pharmacy/publish`
- `POST /api/v1/admin/:slug/licences`\n- `PATCH /api/v1/admin/:slug/licences/:licenceId`\n- `DELETE /api/v1/admin/:slug/licences/:licenceId`
- `PATCH /api/v1/admin/:slug/licences/:licenceId/verify`
- `POST /api/v1/admin/:slug/pharmacists`\n- `PATCH /api/v1/admin/:slug/pharmacists/:pharmacistId`\n- `DELETE /api/v1/admin/:slug/pharmacists/:pharmacistId`
- `GET /api/v1/admin/:slug/overview`
- `GET /api/v1/admin/:slug/licences`
- `GET /api/v1/admin/:slug/pharmacists`
- `GET /api/v1/admin/:slug/inventory`
- `GET /api/v1/admin/:slug/medicines`
- `POST /api/v1/admin/:slug/medicines/import`
- `POST /api/v1/admin/:slug/medicines`\n- `PATCH /api/v1/admin/:slug/medicines/:medicineId`\n- `DELETE /api/v1/admin/:slug/medicines/:medicineId`
- `PATCH /api/v1/admin/:slug/inventory/:medicineId`
- `POST /api/v1/admin/:slug/stock/publish`

## Important
This is an actively developing template. The sample homepage contains fictional data and is not a real pharmacy disclosure. Public tenant routes use published database data. Do not represent the app as government-approved or as a guarantee of compliance.
