# Stock import and weekly publishing

## Supported import formats
Version 1 should support CSV and XLSX exports from common pharmacy billing / inventory tools, with a configurable column mapper. Do not assume a particular ERP export schema.

## Import workflow
1. Upload file using an authenticated admin session.
2. Validate file type, size, row count and headers.
3. Parse in a constrained server-side process.
4. Normalize medicine name, brand, generic, manufacturer, strength, dosage form and pack size.
5. Show a preview with new, updated, unchanged and invalid rows.
6. Require explicit admin confirmation.
7. Apply changes to operational inventory.
8. Review and publish a dated public snapshot.

## Public snapshot
- Keep the published dataset separate from operational inventory.
- Include publication timestamp and publisher identity internally.
- Preserve older snapshots for audit/history.
- Public endpoints expose only approved fields.
- Mark availability information with its publication date; do not imply real-time stock.
- Never silently publish partial or invalid imports.

## Data quality
- Detect duplicate rows and ambiguous medicine identities.
- Do not infer salt/strength from free text when uncertain.
- Do not recommend therapeutic equivalents.
- Preserve batch/expiry and purchase cost as private operational data unless a specific verified regulatory requirement makes a field public.


## Hospital / in-patient price disclosure

For a pharmacy configured as **Hospital / in-patient**, add the PTR and PTC values in the medicine form or import them through the two optional CSV columns. Values are stored in the dated publication snapshot and shown on the public medicine list for this pharmacy mode. Manufacturer, brand and generic name should also be completed. The admin readiness checklist flags missing fields. For independent retail mode, PTR/PTC are not shown by the public API; this is deliberate because applicability to ordinary retail stores is not clearly established by the available reporting.
