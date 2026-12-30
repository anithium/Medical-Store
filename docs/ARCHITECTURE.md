# Architecture

## High-level
Next.js frontend and Express API are separate deployable applications. MongoDB is the system of record.

```
Visitor / Pharmacy Admin
        |
        v
Next.js App Router (public tenant sites + admin)
        |
        | HTTPS / versioned REST API
        v
Express API (authentication, tenant resolution, authorization)
        |
        v
MongoDB (tenant-scoped records + published snapshots)
        |
        +--> Object storage (pharmacist photo / logo)
```

## Multi-tenant model
- Every business record includes an immutable `tenantId`.
- Resolve tenant from configured subdomain/custom domain or explicit demo slug.
- Never trust tenantId supplied by an untrusted client body; derive it from authenticated membership / resolved host.
- Apply tenant scoping in every repository/service query.
- Add tests proving cross-tenant isolation.
- Unique indexes should include tenant scope where appropriate.

## Data domains
Tenants, users, memberships, pharmacy profiles, licensed premises, licences, pharmacist appointments, manufacturers, medicines, inventory items, stock publications, publication items, audit events and domain mappings.

## Publication model
Inventory is operational/draft state. Public stock is served only from immutable publication snapshots. Publishing should use a MongoDB transaction where supported, validate required fields, record publisher and timestamp, and atomically switch the current-publication pointer.

## API
REST under `/api/v1`. Public read-only routes are tenant-resolved. Admin routes require session authentication, role authorization, CSRF protection where cookie-authenticated, validation and rate limiting.

## Frontend
Next.js App Router with server-rendered public tenant pages for SEO. Admin screens can use client components for interactive forms and tables. Public API responses must be cache-aware and invalidated after publication.

## Security
Secure HTTP-only cookies, origin checks/CSRF, password hashing, rate limiting, schema validation, safe file uploads, restrictive CORS, security headers, secret management, audit events, backups and dependency scanning.
