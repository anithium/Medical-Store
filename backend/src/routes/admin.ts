import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { asyncHandler } from "../middleware/asyncHandler.js";
import { resolveTenant } from "../middleware/tenant.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { Medicine } from "../models/Medicine.js";
import { Inventory } from "../models/Inventory.js";
import { StockPublication } from "../models/StockPublication.js";
import { AuditLog } from "../models/AuditLog.js";

export const adminRouter = Router({ mergeParams: true });
adminRouter.use(resolveTenant, requireAuth, (req, res, next) => {
  if (req.authUser?.tenantId !== req.tenant?.id) { res.status(403).json({ error: { code: "TENANT_MISMATCH", message: "This account does not belong to this pharmacy." } }); return; }
  next();
});

const medicineSchema = z.object({
  name: z.string().trim().min(2).max(160),
  brandName: z.string().trim().max(160).optional(),
  genericName: z.string().trim().max(160).optional(),
  manufacturer: z.string().trim().max(160).optional(),
  strength: z.string().trim().max(80).optional(),
  dosageForm: z.string().trim().max(80).optional(),
  packSize: z.string().trim().max(80).optional(),
  sku: z.string().trim().max(80).optional()
});

adminRouter.get("/medicines", requireRole("owner", "manager", "staff"), asyncHandler(async (req, res) => {
  const data = await Medicine.find({ tenantId: req.tenant!.id, isActive: true }).sort({ name: 1 }).lean();
  res.json({ data });
}));

adminRouter.post("/medicines", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const parsed = medicineSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: { code: "INVALID_INPUT", message: "Medicine details are invalid.", details: parsed.error.flatten() } }); return; }
  const medicine = await Medicine.create({ ...parsed.data, tenantId: req.tenant!.id });
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "medicine.created", entity: "Medicine", entityId: String(medicine._id), after: parsed.data });
  res.status(201).json({ data: medicine });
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

adminRouter.post("/stock/publish", requireRole("owner", "manager"), asyncHandler(async (req, res) => {
  const medicines = await Medicine.find({ tenantId: req.tenant!.id, isActive: true }).lean();
  const inventory = await Inventory.find({ tenantId: req.tenant!.id }).lean();
  const inventoryById = new Map(inventory.map((item) => [String(item.medicineId), item]));
  const items = medicines.map((medicine) => {
    const stock = inventoryById.get(String(medicine._id));
    return {
      medicineId: medicine._id, name: medicine.name, brandName: medicine.brandName,
      genericName: medicine.genericName, manufacturer: medicine.manufacturer,
      strength: medicine.strength, dosageForm: medicine.dosageForm, packSize: medicine.packSize,
      availability: stock?.availability ?? "not_confirmed"
    };
  });
  const latest = await StockPublication.findOne({ tenantId: req.tenant!.id }).sort({ version: -1 }).select("version").lean();
  const publication = await StockPublication.create({
    tenantId: req.tenant!.id, version: (latest?.version ?? 0) + 1,
    publishedBy: req.authUser!.sub, publishedAt: new Date(), itemCount: items.length, items
  });
  await AuditLog.create({ tenantId: req.tenant!.id, actorId: req.authUser!.sub, action: "stock.published", entity: "StockPublication", entityId: String(publication._id), after: { version: publication.version, itemCount: items.length } });
  res.status(201).json({ data: { id: publication._id, version: publication.version, itemCount: publication.itemCount, publishedAt: publication.publishedAt } });
}));
