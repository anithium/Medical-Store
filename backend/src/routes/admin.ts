import { Router } from "express";
import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { resolveTenant } from "../middleware/tenant.js";
import { requireAuth, requireRole, requireTrustedOrigin } from "../middleware/auth.js";
import { Medicine } from "../models/Medicine.js";
import { Inventory } from "../models/Inventory.js";
import { StockPublication } from "../models/StockPublication.js";
import { Counter } from "../models/Counter.js";
import { AuditLog } from "../models/AuditLog.js";

export const adminRouter = Router({ mergeParams: true });
adminRouter.use(resolveTenant, requireAuth, requireTrustedOrigin, (req, res, next) => {
  if (req.authUser?.tenantId !== req.tenant?.id) { res.status(403).json({ error: { code: "TENANT_MISMATCH", message: "This account does not belong to this pharmacy." } }); return; }
  next();
});

const medicineSchema = z.object({
  name: z.string().trim().min(2).max(160),
  itemType: z.enum(["medicine", "medical_device"]).default("medicine"),
  brandName: z.string().trim().max(160).optional(),
  genericName: z.string().trim().max(160).optional(),
  manufacturer: z.string().trim().max(160).optional(),
  strength: z.string().trim().max(80).optional(),
  dosageForm: z.string().trim().max(80).optional(),
  packSize: z.string().trim().max(80).optional(),
  sku: z.string().trim().max(80).optional(),
  priceToRetailer: z.preprocess((value) => value === "" || value === null || value === undefined ? undefined : Number(value), z.number().min(0).max(1000000).optional()),
  priceToConsumer: z.preprocess((value) => value === "" || value === null || value === undefined ? undefined : Number(value), z.number().min(0).max(1000000).optional())
});

const pharmacySchema = z.object({
  pharmacyType: z.enum(["retail", "hospital_inpatient"]).default("retail"),
  logoUrl: z.preprocess((value) => value === "" || value === null ? undefined : value, z.string().url().optional()),
  legalName: z.string().trim().min(2).max(180),
  licenceHolderName: z.string().trim().min(2).max(180),
  premisesAddress: z.string().trim().min(8).max(500),
  phone: z.string().trim().max(30).optional(),
  whatsapp: z.string().trim().max(30).optional(),
  openingHours: z.string().trim().max(180).optional(),
  description: z.string().trim().max(600).optional(),
  email: z.preprocess((value) => value === "" || value === null ? undefined : value, z.string().email().optional()),
  mapUrl: z.preprocess((value) => value === "" || value === null ? undefined : value, z.string().url().optional())
});


adminRouter.get("/overview", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const { Pharmacy } = await import("../models/Pharmacy.js");
  const { Licence } = await import("../models/Licence.js");
  const { Pharmacist } = await import("../models/Pharmacist.js");
  const [pharmacy, medicineCount, licenceCount, verifiedLicenceCount, pharmacistCount, activePharmacistCount, latestPublication] = await Promise.all([
    Pharmacy.findOne({ tenantId: req.tenant!.id }).select("legalName isPublished pharmacyType").lean() as any,
    Medicine.countDocuments({ tenantId: req.tenant!.id, isActive: true }),
    Licence.countDocuments({ tenantId: req.tenant!.id, isActive: true }),
    Licence.countDocuments({ tenantId: req.tenant!.id, verificationStatus: "verified", isActive: true, $or: [{ validUntil: null }, { validUntil: { $exists: false } }, { validUntil: { $gt: new Date() } }] }),
    Pharmacist.countDocuments({ tenantId: req.tenant!.id }),
    Pharmacist.countDocuments({ tenantId: req.tenant!.id, isActive: true }),
    StockPublication.findOne({ tenantId: req.tenant!.id, status: "published" }).sort({ publishedAt: -1 }).select("version itemCount publishedAt").lean() as any
  ]);
  res.json({ data: {
    pharmacy: pharmacy ? { legalName: pharmacy.legalName, isPublished: pharmacy.isPublished, pharmacyType: pharmacy.pharmacyType ?? "retail" } : null,
    role: req.authUser!.role,
    medicines: { active: medicineCount },
    licences: { total: licenceCount, verified: verifiedLicenceCount },
    pharmacists: { total: pharmacistCount, active: activePharmacistCount },
    latestStockPublication: latestPublication ?? null
  } });
}));

adminRouter.get("/licences", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const { Licence } = await import("../models/Licence.js");
  const data = await Licence.find({ tenantId: req.tenant!.id, isActive: true }).sort({ createdAt: -1 }).lean();
  res.json({ data });
}));

adminRouter.get("/pharmacists", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const { Pharmacist } = await import("../models/Pharmacist.js");
  const data = await Pharmacist.find({ tenantId: req.tenant!.id }).sort({ createdAt: -1 }).lean();
  res.json({ data });
}));

adminRouter.get("/inventory", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const [medicines, inventory] = await Promise.all([
    Medicine.find({ tenantId: req.tenant!.id, isActive: true }).sort({ name: 1 }).lean(),
    Inventory.find({ tenantId: req.tenant!.id }).lean()
  ]);
  const stockByMedicine = new Map(inventory.map((item) => [String(item.medicineId), item]));
  res.json({ data: medicines.map((medicine) => {
    const stock = stockByMedicine.get(String(medicine._id));
    return { medicine, quantity: stock?.quantity ?? 0, availability: stock?.availability ?? "not_confirmed", lastUpdated: stock?.lastUpdated ?? null };
  }) });
}));

adminRouter.get("/pharmacy", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const { Pharmacy } = await import("../models/Pharmacy.js");
  const pharmacy = await Pharmacy.findOne({ tenantId: req.tenant!.id }).lean();
  if (!pharmacy) { res.status(404).json({ error: { code: "PHARMACY_NOT_FOUND", message: "Pharmacy profile has not been created yet." } }); return; }
  res.json({ data: pharmacy });
}));

adminRouter.patch("/pharmacy", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const parsed = pharmacySchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Pharmacy details are invalid.", details: parsed.error.flatten() } }); return; }
  const { Pharmacy } = await import("../models/Pharmacy.js");
  const pharmacy = await Pharmacy.findOneAndUpdate(
    { tenantId: req.tenant!.id },
    { $set: { ...parsed.data, isPublished: false } },
    { upsert: true, new: true, runValidators: true }
  );
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "pharmacy.updated", entity: "Pharmacy", entityId: String(pharmacy._id), after: parsed.data });
  res.json({ data: pharmacy });
}));

adminRouter.post("/pharmacy/publish", requireRole("owner"), asyncHandler(async (req, res) => {
  const { Pharmacy } = await import("../models/Pharmacy.js");
  const { Licence } = await import("../models/Licence.js");
  const { Pharmacist } = await import("../models/Pharmacist.js");
  const pharmacy = await Pharmacy.findOne({ tenantId: req.tenant!.id });
  if (!pharmacy) { res.status(409).json({ error: { code: "PHARMACY_SETUP_REQUIRED", message: "Create the pharmacy profile first." } }); return; }
  const now = new Date();
  const [licence, pharmacist] = await Promise.all([
    Licence.findOne({ tenantId: req.tenant!.id, isActive: true, verificationStatus: "verified", $or: [{ validUntil: null }, { validUntil: { $exists: false } }, { validUntil: { $gt: now } }] }),
    Pharmacist.findOne({ tenantId: req.tenant!.id, isActive: true, photoUrl: { $type: "string", $ne: "" }, photoConsentRecordedAt: { $type: "date" }, photoConsentVersion: { $type: "string" }, $or: [{ appointmentEnd: null }, { appointmentEnd: { $exists: false } }, { appointmentEnd: { $gt: now } }] })
  ]);
  if (!licence || !pharmacist) {
    res.status(409).json({ error: { code: "DISCLOSURE_INCOMPLETE", message: "At least one verified licence and one appointed pharmacist with recorded photo consent are required before publishing." } });
    return;
  }
  pharmacy.isPublished = true;
  await pharmacy.save();
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "pharmacy.published", entity: "Pharmacy", entityId: String(pharmacy._id) });
  res.json({ data: { published: true, pharmacyId: pharmacy._id } });
}));

const licenceSchema = z.object({
  licenceType: z.string().trim().min(2).max(50),
  licenceNumber: z.string().trim().min(2).max(100),
  licenceHolderName: z.string().trim().min(2).max(180),
  licensedAddress: z.string().trim().min(8).max(500),
  validUntil: z.string().datetime().optional()
});

adminRouter.post("/licences", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const parsed = licenceSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Licence details are invalid.", details: parsed.error.flatten() } }); return; }
  const { Licence } = await import("../models/Licence.js");
  const { Pharmacy } = await import("../models/Pharmacy.js");
  const pharmacy = await Pharmacy.findOne({ tenantId: req.tenant!.id });
  if (!pharmacy) { res.status(409).json({ error: { code: "PHARMACY_SETUP_REQUIRED", message: "Set up the pharmacy profile first." } }); return; }
  const licence = await Licence.create({ ...parsed.data, validUntil: parsed.data.validUntil ? new Date(parsed.data.validUntil) : undefined, tenantId: req.tenant!.id, pharmacyId: pharmacy._id });
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "licence.created", entity: "Licence", entityId: String(licence._id) });
  res.status(201).json({ data: licence });
}));

adminRouter.patch("/licences/:licenceId", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.licenceId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid licence identifier." } }); return; }
  const parsed = licenceSchema.partial().safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Provide valid licence fields to update." } }); return; }
  const { Licence } = await import("../models/Licence.js");
  const update = { ...parsed.data, ...(parsed.data.validUntil ? { validUntil: new Date(parsed.data.validUntil) } : {}) };
  const licence = await Licence.findOneAndUpdate({ _id: req.params.licenceId, tenantId: req.tenant!.id, isActive: true }, { $set: update }, { new: true, runValidators: true });
  if (!licence) { res.status(404).json({ error: { code: "LICENCE_NOT_FOUND", message: "Active licence not found." } }); return; }
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "licence.updated", entity: "Licence", entityId: String(licence._id), after: update });
  res.json({ data: licence });
}));

adminRouter.delete("/licences/:licenceId", requireRole("owner"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.licenceId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid licence identifier." } }); return; }
  const { Licence } = await import("../models/Licence.js");
  const licence = await Licence.findOneAndUpdate({ _id: req.params.licenceId, tenantId: req.tenant!.id, isActive: true }, { $set: { isActive: false } }, { new: true });
  if (!licence) { res.status(404).json({ error: { code: "LICENCE_NOT_FOUND", message: "Active licence not found." } }); return; }
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "licence.archived", entity: "Licence", entityId: String(licence._id) });
  res.json({ data: { archived: true, id: licence._id } });
}));

adminRouter.patch("/licences/:licenceId/verify", requireRole("owner"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.licenceId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid licence identifier." } }); return; }
  const { Licence } = await import("../models/Licence.js");
  const licence = await Licence.findOneAndUpdate(
    { _id: req.params.licenceId, tenantId: req.tenant!.id, isActive: true },
    { $set: { verificationStatus: "verified" } },
    { new: true }
  );
  if (!licence) { res.status(404).json({ error: { code: "LICENCE_NOT_FOUND", message: "Licence not found." } }); return; }
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "licence.marked_verified", entity: "Licence", entityId: String(licence._id) });
  res.json({ data: licence });
}));

const pharmacistSchema = z.object({
  name: z.string().trim().min(2).max(180),
  registrationNumber: z.string().trim().min(2).max(100),
  photoUrl: z.string().url(),
  qualification: z.string().trim().max(160).optional(),
  photoConsentAccepted: z.literal(true),
  photoConsentVersion: z.literal("pharmacist-photo-consent-v1")
});

adminRouter.post("/pharmacists", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const parsed = pharmacistSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Pharmacist details are invalid.", details: parsed.error.flatten() } }); return; }
  const { Pharmacist } = await import("../models/Pharmacist.js");
  const { Pharmacy } = await import("../models/Pharmacy.js");
  const pharmacy = await Pharmacy.findOne({ tenantId: req.tenant!.id });
  if (!pharmacy) { res.status(409).json({ error: { code: "PHARMACY_SETUP_REQUIRED", message: "Set up the pharmacy profile first." } }); return; }
  const { photoConsentAccepted: _accepted, ...profile } = parsed.data;
  const pharmacist = await Pharmacist.create({ ...profile, photoConsentRecordedAt: new Date(), photoConsentActorId: req.authUser!.sub, tenantId: req.tenant!.id, pharmacyId: pharmacy._id, isActive: true });
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "pharmacist.created", entity: "Pharmacist", entityId: String(pharmacist._id) });
  res.status(201).json({ data: pharmacist });
}));

adminRouter.patch("/pharmacists/:pharmacistId", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.pharmacistId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid pharmacist identifier." } }); return; }
  const parsed = z.object({ name: z.string().trim().min(2).max(180).optional(), registrationNumber: z.string().trim().min(2).max(100).optional(), qualification: z.string().trim().max(160).optional() }).strict().safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Provide valid pharmacist fields to update." } }); return; }
  const { Pharmacist } = await import("../models/Pharmacist.js");
  const pharmacist = await Pharmacist.findOneAndUpdate({ _id: req.params.pharmacistId, tenantId: req.tenant!.id }, { $set: parsed.data }, { new: true, runValidators: true });
  if (!pharmacist) { res.status(404).json({ error: { code: "PHARMACIST_NOT_FOUND", message: "Pharmacist not found." } }); return; }
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "pharmacist.updated", entity: "Pharmacist", entityId: String(pharmacist._id), after: parsed.data });
  res.json({ data: pharmacist });
}));

adminRouter.delete("/pharmacists/:pharmacistId", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.pharmacistId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid pharmacist identifier." } }); return; }
  const { Pharmacist } = await import("../models/Pharmacist.js");
  const pharmacist = await Pharmacist.findOneAndUpdate({ _id: req.params.pharmacistId, tenantId: req.tenant!.id, isActive: true }, { $set: { isActive: false } }, { new: true });
  if (!pharmacist) { res.status(404).json({ error: { code: "PHARMACIST_NOT_FOUND", message: "Active pharmacist not found." } }); return; }
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "pharmacist.archived", entity: "Pharmacist", entityId: String(pharmacist._id) });
  res.json({ data: { archived: true, id: pharmacist._id } });
}));

adminRouter.get("/medicines", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const data = await Medicine.find({ tenantId: req.tenant!.id, isActive: true }).sort({ name: 1 }).lean();
  res.json({ data });
}));

adminRouter.post("/medicines/import", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const rowsSchema = z.object({ rows: z.array(z.unknown()).min(1).max(2000) });
  const parsedRows = rowsSchema.safeParse(req.body);
  if (!parsedRows.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Provide between 1 and 2,000 medicine rows." } }); return; }
  const validRows: Array<{ row: number; data: z.infer<typeof medicineSchema> }> = [];
  const rejected: Array<{ row: number; message: string }> = [];
  parsedRows.data.rows.forEach((row, index) => {
    const parsed = medicineSchema.safeParse(row);
    if (!parsed.success) rejected.push({ row: index + 2, message: parsed.error.issues.map((issue) => issue.message).join("; ") });
    else validRows.push({ row: index + 2, data: parsed.data });
  });
  const incomingSkus = [...new Set(validRows.map(entry => entry.data.sku?.trim()).filter((sku): sku is string => Boolean(sku)))];
  const existingSkuRows = incomingSkus.length
    ? await Medicine.find({ tenantId: req.tenant!.id, sku: { $in: incomingSkus } }).select("sku").lean()
    : [];
  const usedSkus = new Set(existingSkuRows.map((entry: any) => String(entry.sku)));
  const accepted: Array<Record<string, unknown>> = [];
  for (const entry of validRows) {
    const sku = entry.data.sku?.trim();
    if (sku && usedSkus.has(sku)) {
      rejected.push({ row: entry.row, message: `SKU "${sku}" already exists in this pharmacy or appears more than once in this file.` });
      continue;
    }
    if (sku) usedSkus.add(sku);
    accepted.push({ ...entry.data, tenantId: req.tenant!.id });
  }
  const created = accepted.length ? await Medicine.insertMany(accepted, { ordered: false }) : [];
  if (created.length) await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "medicine.bulk_imported", entity: "Medicine", after: { importedCount: created.length, rejectedCount: rejected.length } });
  res.status(201).json({ data: { importedCount: created.length, rejectedCount: rejected.length, rejected } });
}));

adminRouter.post("/medicines", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const parsed = medicineSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Medicine details are invalid.", details: parsed.error.flatten() } }); return; }
  const medicine = await Medicine.create({ ...parsed.data, tenantId: req.tenant!.id });
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "medicine.created", entity: "Medicine", entityId: String(medicine._id), after: parsed.data });
  res.status(201).json({ data: medicine });
}));

adminRouter.patch("/medicines/:medicineId", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.medicineId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid medicine identifier." } }); return; }
  const parsed = medicineSchema.partial().safeParse(req.body);
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Provide valid medicine fields to update." } }); return; }
  const medicine = await Medicine.findOneAndUpdate({ _id: req.params.medicineId, tenantId: req.tenant!.id, isActive: true }, { $set: parsed.data }, { new: true, runValidators: true });
  if (!medicine) { res.status(404).json({ error: { code: "MEDICINE_NOT_FOUND", message: "Active medicine not found." } }); return; }
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "medicine.updated", entity: "Medicine", entityId: String(medicine._id), after: parsed.data });
  res.json({ data: medicine });
}));

adminRouter.delete("/medicines/:medicineId", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.medicineId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid medicine identifier." } }); return; }
  const medicine = await Medicine.findOneAndUpdate({ _id: req.params.medicineId, tenantId: req.tenant!.id, isActive: true }, { $set: { isActive: false } }, { new: true });
  if (!medicine) { res.status(404).json({ error: { code: "MEDICINE_NOT_FOUND", message: "Active medicine not found." } }); return; }
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "medicine.archived", entity: "Medicine", entityId: String(medicine._id) });
  res.json({ data: { archived: true, id: medicine._id } });
}));

adminRouter.patch("/inventory/:medicineId", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.medicineId)) { res.status(400).json({ error: { code: "INVALID_ID", message: "Invalid medicine identifier." } }); return; }
  const schema = z.object({ quantity: z.number().int().min(0).max(1000000) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Quantity must be a non-negative whole number." } }); return; }
  const medicine = await Medicine.findOne({ _id: req.params.medicineId, tenantId: req.tenant!.id, isActive: true });
  if (!medicine) { res.status(404).json({ error: { code: "MEDICINE_NOT_FOUND", message: "Medicine not found." } }); return; }
  const previous = await Inventory.findOne({ tenantId: req.tenant!.id, medicineId: medicine._id }).lean();
  const availability = parsed.data.quantity > 0 ? "in_stock" : "out_of_stock";
  const inventory = await Inventory.findOneAndUpdate(
    { tenantId: req.tenant!.id, medicineId: medicine._id },
    { $set: { quantity: parsed.data.quantity, availability, updatedBy: req.authUser!.sub, lastUpdated: new Date() } },
    { upsert: true, new: true, runValidators: true }
  );
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "inventory.updated", entity: "Inventory", entityId: String(inventory._id), before: previous ?? undefined, after: { quantity: parsed.data.quantity, availability } });
  res.json({ data: inventory });
}));

adminRouter.get("/stock/history", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit ?? 20), 1), 50);
  const data = await StockPublication.find({ tenantId: req.tenant!.id }).sort({ version: -1 }).limit(limit)
    .select("version publishedAt itemCount fingerprint pharmacyType").lean();
  res.json({ data });
}));

adminRouter.get("/stock/history/:version", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const version = Number(req.params.version);
  if (!Number.isInteger(version) || version < 1) { res.status(400).json({ error: { code: "INVALID_VERSION", message: "A valid stock version is required." } }); return; }
  const publication = await StockPublication.findOne({ tenantId: req.tenant!.id, version }).select("-tenantId -__v").lean();
  if (!publication) { res.status(404).json({ error: { code: "SNAPSHOT_NOT_FOUND", message: "Stock snapshot not found." } }); return; }
  res.json({ data: publication });
}));

adminRouter.get("/audit-logs", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit ?? 30), 1), 100);
  const data = await AuditLog.find({ tenantId: req.tenant!.id }).sort({ createdAt: -1 }).limit(limit)
    .select("actorId action entity entityId before after createdAt").lean();
  res.json({ data });
}));

adminRouter.post("/uploads/signature", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    res.status(503).json({ error: { code: "UPLOAD_NOT_CONFIGURED", message: "Image uploads are not configured. Use an image URL or configure the local Cloudinary credentials." } });
    return;
  }
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `medical-store/${req.tenant!.slug}/assets`;
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
  res.json({ data: { cloudName, apiKey, timestamp, folder, signature } });
}));

adminRouter.post("/stock/publish", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const { Pharmacy } = await import("../models/Pharmacy.js");
  const pharmacy = await Pharmacy.findOne({ tenantId: req.tenant!.id }).select("pharmacyType isPublished").lean() as any;
  if (!pharmacy?.isPublished) { res.status(409).json({ error: { code: "PROFILE_NOT_PUBLISHED", message: "Publish the pharmacy profile before publishing public stock." } }); return; }
  const medicines = await Medicine.find({ tenantId: req.tenant!.id, isActive: true }).sort({ name: 1 }).lean();
  if (!medicines.length) { res.status(409).json({ error: { code: "CATALOGUE_EMPTY", message: "Add at least one active medicine before publishing stock." } }); return; }
  const inventory = await Inventory.find({ tenantId: req.tenant!.id }).lean();
  const inventoryById = new Map(inventory.map((item) => [String(item.medicineId), item]));
  const items = medicines.map((medicine) => {
    const stock = inventoryById.get(String(medicine._id));
    return {
      medicineId: medicine._id, name: medicine.name, itemType: medicine.itemType ?? "medicine", brandName: medicine.brandName,
      genericName: medicine.genericName, manufacturer: medicine.manufacturer,
      strength: medicine.strength, dosageForm: medicine.dosageForm, packSize: medicine.packSize,
      availability: stock?.availability ?? "not_confirmed",
      priceToRetailer: medicine.priceToRetailer,
      priceToConsumer: medicine.priceToConsumer
    };
  });
  if (pharmacy.pharmacyType === "hospital_inpatient") {
    const incomplete = items.filter((item) => !item.manufacturer?.trim() || !item.brandName?.trim() || !item.genericName?.trim() || item.priceToRetailer == null || item.priceToConsumer == null);
    if (incomplete.length) {
      res.status(409).json({ error: { code: "HOSPITAL_PRICE_DATA_INCOMPLETE", message: `${incomplete.length} medicine records are missing manufacturer, brand, generic, PTR or PTC data. Complete them before publishing.` } });
      return;
    }
  }
  const fingerprint = createHash("sha256").update(JSON.stringify(items)).digest("hex");
  let counter;
  try {
    counter = await Counter.findOneAndUpdate(
      { tenantId: req.tenant!.id, key: "stock-publication" },
      { $inc: { value: 1 } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error: any) {
    if (error?.code !== 11000) throw error;
    counter = await Counter.findOneAndUpdate({ tenantId: req.tenant!.id, key: "stock-publication" }, { $inc: { value: 1 } }, { new: true });
  }
  const publication = await StockPublication.create({
    tenantId: req.tenant!.id, pharmacyType: pharmacy.pharmacyType ?? "retail", version: counter!.value,
    publishedBy: req.authUser!.sub, publishedAt: new Date(), itemCount: items.length, fingerprint, items
  });
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "stock.published", entity: "StockPublication", entityId: String(publication._id), after: { version: publication.version, itemCount: items.length, fingerprint } });
  res.status(201).json({ data: { id: publication._id, version: publication.version, itemCount: publication.itemCount, fingerprint, publishedAt: publication.publishedAt } });
}));
