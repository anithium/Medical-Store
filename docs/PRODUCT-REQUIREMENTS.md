# Product Requirements — White-label Pharmacy Website

## Vision
A reusable platform that lets a developer onboard multiple independent pharmacies and produce an attractive, professional public website by configuring pharmacy identity, licensed premises, pharmacist, stock data and branding—without rebuilding the site for each client.

## Users
- Pharmacy owner / licence holder.
- Appointed registered pharmacist.
- Authorized store operator.
- Public visitor / customer.
- Platform operator (template provider).

## Public website
1. Home: pharmacy identity, licensed premises address, contact, opening hours, prominent medicine search and latest stock update.
2. Pharmacy details: firm name, licence holder and premises details.
3. Licences: licence type and number, with controlled public fields.
4. Pharmacist: appointed pharmacist name, registration number and photograph.
5. Medicine catalogue: searchable published stock with name, brand/generic, manufacturer, strength, dosage form, availability and publication timestamp. Hospital/in-patient mode additionally supports PTR and PTC per medicine.
6. Contact: phone, directions/map, hours and general enquiry.
7. Privacy, terms, disclaimer and accessibility pages.
8. QR poster: stable URL and printable QR for counter display. Include a separate link to the official CDSCO PvPI QR poster and toll-free number 1800 180 3024; do not replace the official PvPI QR with a custom code.

## Admin
- Tenant-scoped authentication and roles.
- Pharmacy profile and branding configuration.
- Pharmacy category setting: independent retail or hospital/in-patient; hospital price fields are enabled only for the latter.
- Licence and pharmacist management.
- Medicine catalogue CRUD and CSV import/export.
- Inventory editing and validation.
- Weekly stock publication workflow: edit → validate → preview → authorized publish → immutable snapshot.
- Publication history and audit trail.
- Stale-stock and missing-required-field warnings.
- Client preview and public-site preview.

## Platform operator
- Create and suspend tenant.
- Assign tenant slug / custom domain.
- Configure template theme and feature flags.
- View onboarding status without exposing unnecessary pharmacy data.
- Manage platform-level users and support access with audit logging.

## White-label requirements
- Tenant configuration, not hard-coded pharmacy name/logo/address.
- Per-tenant brand name, logo, primary accent, contact, domain and SEO metadata.
- Default light theme only; do not ship a dark theme toggle.
- Reusable layout/components and tenant-specific data isolation.
- Demo tenant seeded only with clearly fictional sample data.
- Easy tenant duplication/onboarding and configurable optional modules.

## Out of scope for v1
Medicine ordering, cart, online payment, home delivery, prescription upload/processing, telemedicine, diagnosis or medicine recommendations.

## Acceptance criteria
- Tenant A cannot read or mutate Tenant B data.
- Public pages expose only published, approved fields.
- Draft inventory changes do not alter the public snapshot.
- A publication records who published it and when.
- Stock search is usable on small mobile screens.
- QR code resolves to the correct stable tenant URL.
- Missing/expired/unverified fields are visibly flagged in admin.
