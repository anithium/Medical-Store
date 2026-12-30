# Uttar Pradesh Pharmacy Website — Regulatory Checklist

**Status:** Working implementation checklist; verify against signed official orders before production.
**Last reviewed:** 30 December 2026.

## Reported baseline for retail pharmacies
The UP FSDA direction reported as issued on 1 October 2026 requires retail pharmacies to maintain a public website showing:
- Pharmacy/firm name.
- Drug licence number(s).
- Licence holder's name.
- Address of the licensed premises.
- Appointed pharmacist's name.
- Pharmacist registration number.
- Pharmacist photograph.
- Weekly stock details.
- Regularly updated public information.
- Website URL displayed prominently at the counter, with access facilitated through a QR code or app.

A public UP Government press note dated 24 November 2026 confirms an inspection drive for hospital-based pharmacies and references the 1 October direction. News reports dated 6 October and 25 November 2026 describe the broader retail-pharmacy website requirements and weekly stock publication.

## Hospital / in-patient pharmacy extension
Reported additional disclosure for pharmacies operating on hospital premises or serving hospital in-patients includes medicine manufacturer, brand and generic name, PTR (purchase price) and PTC (consumer/sale price). Do not enable this automatically for every independent retail pharmacy. Confirm the pharmacy's category and exact prescribed fields.

## Product implementation controls
- Keep all required identity fields configurable per licensed premises.
- Support multiple licence records and multiple appointed pharmacists/history.
- Publish stock as a dated, reviewed snapshot; do not expose unsaved admin edits as published stock.
- Display the last publication date and flag stale data internally.
- Generate a stable public URL and printable QR code.
- Keep a per-client compliance checklist with evidence/verification status.
- Make no claim that the platform or a client website is "government approved", "government certified" or guaranteed compliant.
- Do not claim that a specific penalty or automatic licence cancellation applies without the signed order and legal basis.

## Questions to confirm with the district Drug Inspector
1. Obtain the signed 1 October 2026 circular and any subsequent clarifications.
2. Confirm applicability to the exact licence category and each licensed premises.
3. Confirm whether stock must show exact quantities, product-wise list, availability, or another prescribed format.
4. Confirm the required interpretation of "weekly" and whether a fixed publication day is specified.
5. Confirm whether a particular domain, format, language or app is prescribed.
6. Confirm how pharmacist changes and multiple pharmacist appointments should be displayed.
7. Confirm whether any further price-list display requirements apply to the specific pharmacy.

## Sources reviewed
- UP Government, Information & Public Relations Department, press note dated 24 November 2026: https://information.up.gov.in/admin/UploadDocument/OtherPress/compressed_3c9436ef-2fba-4503-9d72-81340ec9eba5.pdf
- The Times of India, 25 November 2026, reporting the FSDA inspection drive and retail pharmacy disclosure list: https://timesofindia.indiatimes.com/city/lucknow/fsda-drive-check-of-drug-details-on-pharmacies-sites/amp_articleshow/136141462.cms
- The Statesman, 24 November 2026, reporting the October 1 direction and hospital pharmacy inspection drive: https://www.thestatesman.com/?p=1503666501
- Hindustan Times, 6 October 2026, reporting the public website and hospital price disclosure distinction: https://www.hindustantimes.com/cities/lucknow-news/up-orders-price-transparency-in-hospital-pharmacies-101791227581111.html

**Evidence limitation:** The signed 1 October 2026 circular itself was not available in the sources reviewed in this initial pass. News reports and the government press note are not substitutes for the signed circular.
