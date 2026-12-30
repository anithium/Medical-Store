# White-label tenancy and client customization

## Core principle
The platform is a product template, not a one-off website. Pharmacy-specific content must live in tenant configuration and database records, not in shared page components.

## Tenant identity
Each tenant has:
- Internal immutable ID.
- Unique public slug.
- Optional custom domain.
- Display name and logo.
- Brand accent and optional design preset (light theme only).
- Contact details and licensed premises.
- Feature flags (for example hospital price disclosures only after verification).
- Publication status and onboarding state.

## Domain strategy
Development/demo: `localhost:3000/demo-slug`.
Production: `slug.platform-domain.in` or a client's custom domain.
A domain mapping table resolves the request host to a tenant. Unknown hosts must not fall back to another client's data.

## Customization boundary
Client-editable:
- Pharmacy display name, logo and approved brand accent.
- Address, phone, opening hours and map link.
- Licence records and pharmacist records.
- Medicine catalogue and stock.
- SEO title/description and contact links.

Platform-controlled:
- Layout, information hierarchy, accessibility, security, privacy defaults and publication workflow.
- Mandatory fields cannot be hidden by a client theme.
- Dark mode is intentionally not supported in the client template.

## Isolation requirements
- Every tenant-owned MongoDB document stores tenantId.
- Every API query filters by tenantId derived from resolved host / authenticated membership.
- Cross-tenant access tests are mandatory.
- Admin membership is tenant-scoped; platform operator access is separately permissioned and audited.
