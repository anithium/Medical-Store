# Pharmacy Website Platform

A maintained, white-label public-information website and administration workspace for licensed pharmacies. The application is designed for pharmacy disclosure and weekly stock publication; it is **not an online pharmacy**.

## Product scope

- A public website for each licensed premises, backed by pharmacy-owned records.
- Public pharmacy identity, licence details, appointed pharmacist and published medicine stock.
- Weekly stock publication with immutable snapshots, IST timestamps and SHA-256 fingerprints.
- Separate hospital / in-patient PTR and PTC disclosures.
- Printable pharmacy website QR poster and separate reference to the official PvPI QR poster.
- Admin workspace with role-based access, tenant-scoped records, image upload, CSV / XLSX import, publication history and audit trail.
- No medicine ordering, payment, delivery booking, prescription upload or patient accounts.

## Technology

- Frontend: Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4.
- API: Express 5, TypeScript, Zod, JWT HTTP-only sessions.
- Database: MongoDB 7 / Mongoose.
- Media: optional signed Cloudinary image uploads.

## Local development

Requirements: Node.js 22+, npm 10+, Docker Desktop / Docker Engine.

1. Start MongoDB and the backend API together in Docker:

   ```bash
   cp .env.example .env
   # Set SESSION_SECRET in .env to a unique random value:
   openssl rand -base64 48
   docker compose up -d --build
   ```

   Docker Compose now starts both the MongoDB database and the Express API. You do **not** need to run the backend in a separate terminal.

2. Configure the backend's local seed environment:

   ```bash
   cp backend/.env.example backend/.env
   ```

   For host-run seed commands, set `MONGODB_URI=mongodb://127.0.0.1:27018/medical_store_platform`, `SESSION_SECRET` to the same value as the root `.env`, and a strong `DEMO_OWNER_PASSWORD` of at least 12 characters. If port 27018 is occupied, change `MONGO_PORT` in root `.env` and keep this URI's port in sync.

3. Configure the frontend:

   ```bash
   cp frontend/.env.example frontend/.env.local
   ```

   Keep `API_BASE_URL` and `NEXT_PUBLIC_API_BASE_URL` set to `http://localhost:5000`. Set `SITE_URL` to the actual frontend origin (for example `http://localhost:3002`).

4. Install dependencies from the repository root:

   ```bash
   npm install
   ```

5. Create the clearly marked local sample tenant:

   ```bash
   npm run seed:demo
   ```

6. Start only the frontend in a terminal:

   ```bash
   npm run dev:frontend -- --port 3002
   ```

   - Public website: `http://localhost:3002` (redirects to the configured tenant).
   - Direct tenant URL: `http://localhost:3002/p/aarogya-sample`.
   - Admin login: `http://localhost:3002/admin/login`.
   - API health: `http://localhost:5000/api/v1/health`.

   Use the demo owner email and password configured in `backend/.env`. The demo tenant uses deliberately invalid identifiers such as `DEMO-NOT-A-VALID-LICENCE`; the public site displays a prominent sample-data warning.

7. Run validation:

   ```bash
   npm run typecheck
   npm run build
   ```

## Create a real pharmacy tenant

Do not convert the sample records into client records. For each licensed premises, create a separate tenant and populate the profile, licences, appointed pharmacist, consent evidence, medicine catalogue and first stock publication with information checked against the originals. Keep the sample tenant clearly marked and never show its sample identifiers as real credentials.

For a new client, set `NEW_TENANT_SLUG`, `NEW_PHARMACY_NAME`, `NEW_LICENCE_HOLDER_NAME`, `NEW_PHARMACY_ADDRESS`, `NEW_OWNER_NAME`, `NEW_OWNER_EMAIL` and `NEW_OWNER_PASSWORD` in `backend/.env`, then run `npm run tenant:create`. Optional contact variables are `NEW_PHARMACY_PHONE`, `NEW_PHARMACY_EMAIL` and `NEW_PHARMACY_MAP_URL`. This creates a separate tenant, unpublished profile and owner account; it does not create licence or pharmacist records.

The existing `npm --workspace backend run seed` bootstrap script is retained for the original single-tenant setup.

## Media uploads

The admin dashboard supports signed direct-to-Cloudinary image uploads for pharmacy logos and pharmacist photographs. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `backend/.env`. The API signs only a tenant-specific upload folder; the API secret is never sent to the browser. JPG, PNG and WebP files up to 5 MB are accepted by the dashboard.

## Regulatory position

This product supports publication of disclosures described in reported UP FSDA directions. It is not an FSDA product and has no government approval or certification. Confirm the signed order, each licensed premises' applicability, the exact weekly stock format, price-disclosure applicability and acceptable public URL with the district Drug Inspector. See [the regulatory checklist](docs/REGULATORY-CHECKLIST.md).

## Operations and security

- Never commit `.env`, `.env.local`, real licence scans, personal data or production secrets.
- Use HTTPS in production and configure the exact frontend Origin.
- Verify each licence against its original document before marking it verified.
- Record informed pharmacist photo consent before uploading a real photograph.
- Publish a reviewed stock snapshot at least weekly; do not treat internal inventory edits as published.
- Keep client data isolated by tenant and review audit logs.
- Back up MongoDB and monitor dependency advisories before production use.

## Repository map

- `frontend/`: public tenant website, admin dashboard, image upload and counter poster.
- `backend/`: API, models, auth, stock publication, audit trail and seed scripts.
- `docs/`: regulatory, architecture, security, onboarding, tenancy and import documentation.
