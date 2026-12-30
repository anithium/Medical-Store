# Pharmacy Website Platform

A white-label, multi-client pharmacy information website platform for retail pharmacies in Uttar Pradesh, India.

## Product direction
- One reusable platform; each client pharmacy receives its own public website and admin workspace.
- Light-only visual system, responsive and mobile-first.
- Public pharmacy profile, licence details, appointed pharmacist, searchable weekly stock publication and QR access.
- No medicine ordering, cart, payment, delivery or prescription upload in v1.
- Hospital/in-patient pharmacy price disclosures are a configurable, separately verified extension.

## Stack
- Frontend: Next.js App Router, React, TypeScript, Tailwind CSS.
- Backend: Node.js, Express, TypeScript, MongoDB, Mongoose.
- Validation: Zod. API contract: OpenAPI. Tests: Vitest, Supertest, Playwright.

## Repository layout
- `frontend/`: public white-label site and tenant admin.
- `backend/`: API, tenant-aware services and persistence.
- `docs/`: product, regulatory, architecture and operations documentation.

## Regulatory caution
This project is designed to support publication of information described in reported UP FSDA directions. It is not a government product, approval, certification or legal opinion. Confirm the signed circulars, applicability, exact stock format and implementation details with the district Drug Inspector before onboarding a pharmacy.

## Local development
Setup instructions will be expanded as the application foundation is committed. Never commit real pharmacy licence scans, personal data, credentials or production environment files.
