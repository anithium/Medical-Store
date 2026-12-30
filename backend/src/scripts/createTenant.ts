import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Tenant } from "../models/Tenant.js";
import { Pharmacy } from "../models/Pharmacy.js";
import { User } from "../models/User.js";

async function createTenant() {
  const required = ["MONGODB_URI", "NEW_TENANT_SLUG", "NEW_PHARMACY_NAME", "NEW_LICENCE_HOLDER_NAME", "NEW_PHARMACY_ADDRESS", "NEW_OWNER_NAME", "NEW_OWNER_EMAIL", "NEW_OWNER_PASSWORD"] as const;
  const missing = required.filter(key => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  const password = process.env.NEW_OWNER_PASSWORD!;
  if (password.length < 12) throw new Error("NEW_OWNER_PASSWORD must be at least 12 characters.");
  const slug = process.env.NEW_TENANT_SLUG!.toLowerCase().trim();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("NEW_TENANT_SLUG may contain lowercase letters, numbers and hyphens only.");

  await mongoose.connect(process.env.MONGODB_URI!);
  try {
    if (await Tenant.exists({ slug })) throw new Error(`Tenant slug "${slug}" already exists.`);
    const email = process.env.NEW_OWNER_EMAIL!.toLowerCase().trim();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) throw new Error("NEW_OWNER_EMAIL must be a valid email address.");
    const tenant = await Tenant.create({ slug, name: process.env.NEW_PHARMACY_NAME!.trim(), status: "active" });
    try {
    const pharmacy = await Pharmacy.create({
      tenantId: tenant._id,
      legalName: process.env.NEW_PHARMACY_NAME!.trim(),
      licenceHolderName: process.env.NEW_LICENCE_HOLDER_NAME!.trim(),
      premisesAddress: process.env.NEW_PHARMACY_ADDRESS!.trim(),
      phone: process.env.NEW_PHARMACY_PHONE?.trim() || undefined,
      email: process.env.NEW_PHARMACY_EMAIL?.trim() || undefined,
      mapUrl: process.env.NEW_PHARMACY_MAP_URL?.trim() || undefined,
      isPublished: false,
      isDemo: false
    });
    const user = await User.create({
      tenantId: tenant._id,
      name: process.env.NEW_OWNER_NAME!.trim(),
      email,
      passwordHash: await bcrypt.hash(password, 12),
      role: "owner",
      isActive: true
    });
    console.info("Tenant and owner workspace created.");
    console.info(`Tenant slug: ${tenant.slug}`);
    console.info(`Owner email: ${user.email}`);
    console.info(`Pharmacy profile ID: ${pharmacy._id}`);
    console.info("Next: add and verify the original licence, add the appointed pharmacist and consent record, complete the catalogue, then publish after local regulatory review.");
    } catch (error) {
      await Promise.all([User.deleteMany({ tenantId: tenant._id }), Pharmacy.deleteMany({ tenantId: tenant._id }), Tenant.deleteOne({ _id: tenant._id })]);
      throw error;
    }
  } finally {
    await mongoose.disconnect();
  }
}

createTenant().catch(async error => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
