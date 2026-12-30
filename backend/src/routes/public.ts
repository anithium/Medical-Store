import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { resolveTenant } from "../middleware/tenant.js";
import { Pharmacy } from "../models/Pharmacy.js";
import { Licence } from "../models/Licence.js";
import { Pharmacist } from "../models/Pharmacist.js";
import { StockPublication } from "../models/StockPublication.js";

export const publicRouter = Router({ mergeParams: true });
publicRouter.use(resolveTenant);

publicRouter.get("/pharmacy", asyncHandler(async (req, res) => {
  const pharmacy = await Pharmacy.findOne({ tenantId: req.tenant!.id, isPublished: true }).select("legalName logoUrl pharmacyType isDemo licenceHolderName premisesAddress phone whatsapp email openingHours description mapUrl").lean();
  if (!pharmacy) { res.status(404).json({ error: { code: "PROFILE_NOT_PUBLISHED", message: "Pharmacy information is not yet published." } }); return; }
  res.json({ data: pharmacy });
}));

publicRouter.get("/licences", asyncHandler(async (req, res) => {
  const data = await Licence.find({ tenantId: req.tenant!.id, verificationStatus: "verified", isActive: true, $or: [{ validUntil: null }, { validUntil: { $exists: false } }, { validUntil: { $gt: new Date() } }] })
    .select("licenceType licenceNumber licenceHolderName licensedAddress validUntil").lean();
  res.json({ data });
}));

publicRouter.get("/pharmacists", asyncHandler(async (req, res) => {
  const data = await Pharmacist.find({ tenantId: req.tenant!.id, isActive: true, photoUrl: { $type: "string", $ne: "" }, photoConsentRecordedAt: { $type: "date" }, photoConsentVersion: { $type: "string" }, $or: [{ appointmentEnd: null }, { appointmentEnd: { $exists: false } }, { appointmentEnd: { $gt: new Date() } }] })
    .select("name registrationNumber photoUrl qualification appointmentStart appointmentEnd").lean();
  res.json({ data });
}));

publicRouter.get("/stock/latest", asyncHandler(async (req, res) => {
  const [publication, pharmacy] = await Promise.all([
    StockPublication.findOne({ tenantId: req.tenant!.id, status: "published" })
      .sort({ publishedAt: -1 }).select("-tenantId -publishedBy").lean() as any,
    Pharmacy.findOne({ tenantId: req.tenant!.id, isPublished: true }).select("pharmacyType isDemo").lean() as any
  ]);
  if (!pharmacy) { res.status(404).json({ error: { code: "PROFILE_NOT_PUBLISHED", message: "Pharmacy information is not yet published." } }); return; }
  if (!publication) { res.json({ data: null }); return; }
  const pharmacyType = pharmacy.pharmacyType ?? "retail";
  const items = publication.items.map((item: any) => {
    if (pharmacyType === "hospital_inpatient") return item;
    const { priceToRetailer: _ptr, priceToConsumer: _ptc, ...publicItem } = item;
    return publicItem;
  });
  res.json({ data: { ...publication, pharmacyType, isDemo: pharmacy.isDemo ?? false, items } });
}));

publicRouter.get("/medicines", asyncHandler(async (req, res) => {
  const [publication, pharmacy] = await Promise.all([
    StockPublication.findOne({ tenantId: req.tenant!.id, status: "published" })
      .sort({ publishedAt: -1 }).select("version publishedAt pharmacyType items").lean() as any,
    (await import("../models/Pharmacy.js")).Pharmacy.findOne({ tenantId: req.tenant!.id, isPublished: true }).select("pharmacyType isDemo").lean() as any
  ]);
  if (!pharmacy) { res.status(404).json({ error: { code: "PROFILE_NOT_PUBLISHED", message: "Pharmacy information is not yet published." } }); return; }
  const q = String(req.query.q ?? "").trim().toLowerCase();
  const items = (publication?.items ?? []).filter((item: any) =>
    !q || [item.name, item.brandName, item.genericName, item.manufacturer].some((v) => String(v ?? "").toLowerCase().includes(q))
  );
  const pharmacyType = pharmacy.pharmacyType ?? "retail";
  const publicItems = items.map((item: any) => {
    if (pharmacyType === "hospital_inpatient") return item;
    const { priceToRetailer: _ptr, priceToConsumer: _ptc, ...publicItem } = item;
    return publicItem;
  });
  res.json({ data: { publishedAt: publication?.publishedAt ?? null, version: publication?.version ?? null, pharmacyType, isDemo: pharmacy.isDemo ?? false, items: publicItems } });
}));
