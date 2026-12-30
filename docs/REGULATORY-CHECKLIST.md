# Uttar Pradesh Pharmacy Website — Regulatory Checklist

**Status:** Product implementation guidance based on reported directions and government communications. This is not a legal opinion or government certification.
**Last reviewed:** 30 December 2026.

## Reported baseline for every retail pharmacy in Uttar Pradesh

The Commissioner, UP Food Safety and Drug Administration, is reported to have issued a direction dated 1 October 2026 (reported reference numbers include FSDA/26-27/838 and FSDA/OC/2026-27/3208). The reported effective date is 1 November 2026.

The consistent reported disclosures are:
- Pharmacy / firm name.
- Drug licence number(s).
- Licence holder's name.
- Full address of the licensed premises.
- Appointed pharmacist's name.
- Pharmacist registration number.
- Pharmacist photograph.
- Medicine stock details, updated weekly.
- Website URL displayed prominently at the counter, with QR code or app access.

Each licensed premises should be represented separately. The exact meaning of "stock details" (product list, availability, exact quantities or other fields) is not specified consistently in the public reporting.

## Hospital / in-patient pharmacy disclosures

Hospital pharmacies and pharmacies serving admitted patients are additionally reported to disclose, per medicine, manufacturer, brand name, generic / salt name, PTR (pharmacy procurement price) and PTC (price charged to the patient). Some inspection reports also describe medical-device price lists; the exact device scope should be confirmed.

The platform supports a hospital / in-patient mode and blocks stock publication if manufacturer, brand, generic, PTR or PTC are missing. Medical devices can be classified separately in the catalogue.

## Retail pharmacy price-list ambiguity

The hospital-specific PTR/PTC extension is consistently described in reporting. DPCO 2013 Paragraph 25 separately concerns display of manufacturer/importer price lists at retail premises. Whether the UP online disclosure order requires PTR/PTC for ordinary independent retail pharmacies is not settled by the available evidence. The platform therefore does not expose PTR/PTC on public retail APIs. Confirm any additional retail price-list requirements with the district Drug Inspector.

## Separate India-wide pharmacovigilance display

A CDSCO / Office of the Drugs Controller General (India) circular dated 20 November 2025 concerns display of the designated Pharmacovigilance Programme of India (PvPI) adverse drug reaction reporting QR code and toll-free number **1800-180-3024** at retail and wholesale pharmacies. This is separate from the pharmacy website QR. Use the official poster/QR supplied by CDSCO; do not recreate it.

Official circular / poster:
https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadCircularFile/ADR%20QR%20Code.pdf

## Product implementation controls

- Show the pharmacy name, licence holder, licence number(s), licensed premises address and appointed pharmacist information together on the public site.
- Display the pharmacist's photograph only after informed consent is recorded and the current appointment is verified.
- Exclude expired / archived licences and ended pharmacist appointments from public pages.
- Publish a dated, reviewed weekly stock snapshot. Admin edits must not alter an already published snapshot.
- Show the latest publication date in Asia/Kolkata time and flag stale / missing stock.
- Keep a history of stock snapshots and a fingerprint for each publication.
- Generate a stable pharmacy website URL and printable counter QR. Dedicated domain / subdomain support is still pending; acceptance of shared platform paths is not confirmed.
- Keep hospital / in-patient PTR/PTC display configurable by pharmacy.
- Keep the PvPI QR and helpline separate from the pharmacy website QR.
- Do not claim that the platform or any pharmacy website is "government approved", "government certified" or guaranteed compliant.
- Do not publish licence scans, Aadhaar, PAN, home addresses, patient records or prescriptions on the public site.
- Keep the website disclosure-only: no medicine cart, payment, delivery booking, prescription upload or patient account workflow.

## Questions for the district Drug Inspector

1. Obtain the signed order and any later clarification. Reported identifiers include FSDA/26-27/838 and FSDA/OC/2026-27/3208; confirm which document governs.
2. Confirm applicability to the exact licence category and each licensed premises.
3. Confirm whether weekly stock requires product-wise list, availability, exact quantities or a prescribed format.
4. Confirm whether PTR/PTC and/or a manufacturer price list must be displayed online for this retail pharmacy.
5. Confirm how medical devices should be treated in hospital / in-patient pharmacy disclosures.
6. Confirm acceptable URL / domain arrangements, language and counter display format.
7. Confirm how pharmacist changes and multiple pharmacist appointments should be represented.

## Sources reviewed

- UP Government, Information & Public Relations Department, press note dated 24 November 2026: https://information.up.gov.in/admin/UploadDocument/OtherPress/compressed_3c9436ef-2fba-4503-9d72-81340ec9eba5.pdf
- The Statesman, 6 October 2026, retail pharmacy websites and hospital pharmacy prices: https://www.thestatesman.com/india/drug-purchase-and-sale-prices-to-be-displayed-at-hospital-pharmacies-in-up-from-november-1-1503351341.html
- The Statesman, 24 November 2026, UPFSDA hospital pharmacy inspection drive and baseline disclosures: https://www.thestatesman.com/?p=1503666501
- Amar Ujala, 26 November 2026, counter URL/QR and public disclosures: https://www.amarujala.com/lucknow/up-license-to-be-cancelled-if-purchase-and-sale-prices-of-medicines-are-not-disclosed-within-seven-days-fsda-2026-11-26
- Aaj Tak, 5 October 2026, hospital PTR/PTC and public retail pharmacy disclosures: https://www.aajtak.in/uttar-pradesh/story/uttar-pradesh-fsda-pharmacy-transparency-pricing-website-ntc-dhrj-rpti-2662219-2026-10-05
- CDSCO, PvPI QR circular dated 20 November 2025: https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadCircularFile/ADR%20QR%20Code.pdf

**Evidence limitation:** The signed 1 October 2026 order itself has not been verified on the official FSDA website in the research completed as of 30 December 2026. A two-page Hindi public notice copy was located on a third-party website, not an official FSDA host; it is not treated here as the signed order or primary evidence. The government press note and media reporting are useful corroboration but do not replace the signed circular.
