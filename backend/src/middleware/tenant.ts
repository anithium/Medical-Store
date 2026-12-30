import type { RequestHandler } from "express";
import { Tenant } from "../models/Tenant.js";

declare global {
  namespace Express {
    interface Request { tenant?: { id: string; slug: string; name: string }; }
  }
}

export const resolveTenant: RequestHandler = async (req, res, next) => {
  try {
    const slug = String(req.params.slug ?? req.header("x-pharmacy-slug") ?? "").toLowerCase();
    if (!slug) { res.status(400).json({ error: { code: "TENANT_REQUIRED", message: "Pharmacy site is required." } }); return; }
    const tenant = await Tenant.findOne({ slug, status: "active" }).select("_id slug name").lean() as any;
    if (!tenant) { res.status(404).json({ error: { code: "PHARMACY_NOT_FOUND", message: "Pharmacy website not found." } }); return; }
    req.tenant = { id: String(tenant._id), slug: tenant.slug, name: tenant.name };
    next();
  } catch (error) { next(error); }
};
