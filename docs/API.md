# API Reference

Base path: `/api/v1`. JSON endpoints return `{ "data": ... }`; errors return `{ "error": { "code", "message" } }`.

## Health

| Method | Path | Description |
|---|---|---|
| GET | `/health` | API liveness and timestamp |

## Authentication

| Method | Path | Description |
|---|---|---|
| POST | `/auth/:slug/login` | Sign in; sets an HTTP-only session cookie |
| POST | `/auth/:slug/logout` | Clear the session cookie |
| POST | `/auth/:slug/change-password` | Change the current user password and renew the session |

Login is rate-limited. Cookie-authenticated mutations require an exact trusted `Origin` match with `FRONTEND_URL`.

## Public pharmacy routes

| Method | Path | Description |
|---|---|---|
| GET | `/public/:slug/pharmacy` | Published pharmacy identity and contact details |
| GET | `/public/:slug/licences` | Verified, active and currently valid licence details |
| GET | `/public/:slug/pharmacists` | Active appointed pharmacist details |
| GET | `/public/:slug/stock/latest` | Latest published stock snapshot |
| GET | `/public/:slug/medicines?q=` | Search latest published catalogue |

Public retail responses omit PTR and PTC. Hospital / in-patient public responses include the values captured in the published snapshot. Public pages never expose internal inventory quantities.

## Pharmacy admin routes

All routes below require a tenant session and trusted Origin for mutations.

| Method | Path | Roles | Description |
|---|---|---|---|
| GET | `/admin/:slug/overview` | owner, manager, staff | Workspace counts and latest publication |
| GET | `/admin/:slug/pharmacy` | owner, manager, staff | Read profile draft |
| PATCH | `/admin/:slug/pharmacy` | owner, manager | Update profile; unpublishes until reviewed |
| POST | `/admin/:slug/pharmacy/publish` | owner | Publish after required disclosures are present |
| GET | `/admin/:slug/licences` | owner, manager, staff | Active licence records |
| POST | `/admin/:slug/licences` | owner, manager | Add licence |
| PATCH | `/admin/:slug/licences/:licenceId` | owner, manager | Edit licence |
| PATCH | `/admin/:slug/licences/:licenceId/verify` | owner | Mark licence verified after manual review |
| DELETE | `/admin/:slug/licences/:licenceId` | owner | Archive licence |
| GET | `/admin/:slug/pharmacists` | owner, manager, staff | Pharmacist records |
| POST | `/admin/:slug/pharmacists` | owner, manager | Add pharmacist and record consent metadata |
| PATCH | `/admin/:slug/pharmacists/:pharmacistId` | owner, manager | Edit name / registration / qualification |
| DELETE | `/admin/:slug/pharmacists/:pharmacistId` | owner, manager | Archive pharmacist |
| GET | `/admin/:slug/medicines` | owner, manager, staff | Active medicine / device catalogue |
| POST | `/admin/:slug/medicines` | owner, manager | Add catalogue item |
| PATCH | `/admin/:slug/medicines/:medicineId` | owner, manager | Edit catalogue item |
| DELETE | `/admin/:slug/medicines/:medicineId` | owner, manager | Archive catalogue item |
| POST | `/admin/:slug/medicines/import` | owner, manager | Import up to 2,000 JSON rows |
| POST | `/admin/:slug/medicines/import-xlsx` | owner, manager | Multipart XLSX import, first worksheet, max 5 MB |
| GET | `/admin/:slug/inventory` | owner, manager, staff | Internal inventory |
| PATCH | `/admin/:slug/inventory/:medicineId` | owner, manager, staff | Update internal quantity |
| POST | `/admin/:slug/stock/publish` | owner, manager | Publish a validated immutable snapshot |
| GET | `/admin/:slug/stock/history` | owner, manager, staff | Recent publication history |
| GET | `/admin/:slug/stock/history/:version` | owner, manager, staff | Read one historical snapshot |
| GET | `/admin/:slug/audit-logs` | owner, manager | Recent tenant audit events |
| GET | `/admin/:slug/users` | owner | List pharmacy team accounts |
| POST | `/admin/:slug/users` | owner | Create manager / staff account |
| PATCH | `/admin/:slug/users/:userId` | owner | Change role, enable / disable, or reset password |
| POST | `/admin/:slug/uploads/signature` | owner, manager | Create a short-lived signed Cloudinary upload payload |

## Stock import headers

`name,itemType,brandName,genericName,manufacturer,strength,dosageForm,packSize,sku,priceToRetailer,priceToConsumer`

See [Stock Import](STOCK-IMPORT.md).

## Security notes

- Tenant identity is resolved by the URL slug; clients cannot choose a tenant ID in request bodies.
- Admin queries are tenant-scoped and role-checked. Tenant creation is currently performed by the local CLI script `npm run tenant:create`; there is no public tenant-creation API.
- Passwords are bcrypt hashes; sessions are HTTP-only JWT cookies.
- Public APIs return a restricted set of disclosure fields.
- Licence validity and pharmacist appointment end dates are checked before public disclosure.
- Stock snapshots are immutable and carry a SHA-256 fingerprint.
- The API does not provide e-commerce, prescription or patient-data endpoints.
