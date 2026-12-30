# Stock Import

The admin dashboard supports CSV preview/import and XLSX workbook import with up to 2,000 non-empty rows per request. XLSX import reads the first worksheet.

## Supported headers

`name,itemType,brandName,genericName,manufacturer,strength,dosageForm,packSize,sku,priceToRetailer,priceToConsumer`

- `name` is required.
- `itemType` is optional: `medicine` (default) or `medical_device`.
- Remaining fields are optional unless the pharmacy is configured for hospital / in-patient mode.
- `priceToRetailer` and `priceToConsumer` are optional numeric values in rupees.
- Hospital / in-patient stock publication is blocked if manufacturer, brand, generic, PTR or PTC is missing for any catalogue item.
- Retail public APIs omit PTR and PTC even if internal catalogue values exist.

## Import behaviour

1. Export a CSV from the pharmacy billing / inventory system.
2. Map the export columns to the supported headers above.
3. Review the file before upload. Keep the first row as the header row.
4. Upload the CSV in the Medicine catalogue section.
5. The API validates rows and reports rejected row numbers.
6. Review the imported catalogue, update inventory availability and publish a dated stock snapshot.

CSV imports show a preview before submission. XLSX imports show the selected workbook and then validate the first worksheet on the server. Both formats report rejected row numbers and reject duplicate SKUs already used by the pharmacy or repeated within the import. A configurable column-mapping wizard and full XLSX preview grid remain future improvements.

## Availability

- `in_stock`: quantity is greater than zero.
- `out_of_stock`: quantity is zero.
- `not_confirmed`: no inventory status has been recorded.

Internal quantities are not exposed in the public stock API. Public pages show the availability state and publication date. Confirm with the district Drug Inspector whether exact quantities or another stock format are required.

## Publication integrity

Each stock publication is stored as a read-only snapshot with:
- Tenant-scoped monotonically increasing version.
- Publication timestamp.
- Publisher account ID.
- Item count.
- SHA-256 fingerprint of the published item list.

A publication does not change when later inventory or catalogue records are edited. Publish a fresh snapshot for each weekly update.
