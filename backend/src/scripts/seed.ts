import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Tenant } from "../models/Tenant.js";
import { Pharmacy } from "../models/Pharmacy.js";
import { User } from "../models/User.js";

async function seed() {
  const required = ["MONGODB_URI", "TENANT_SLUG", "PHARMACY_NAME", "LICENCE_HOLDER_NAME", "PHARMACY_ADDRESS", "OWNER_NAME", "OWNER_EMAIL", "OWNER_PASSWORD"];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  if ((process.env.OWNER_PASSWORD ?? "").length < 12) throw new Error("OWNER_PASSWORD must be at least 12 characters.");

  await mongoose.connect(process.env.MONGODB_URI!);
  const slug = process.env.TENANT_SLUG!.toLowerCase().replace(/[^a-z0-9-]/g, "-");
  let tenant = await Tenant.findOne({ slug });
  if (!tenant) tenant = await Tenant.create({ slug, name: process.env.PHARMACY_NAME, status: "active", branding: { accentColor: "#16835d" } });
  else { tenant.name = process.env.PHARMACY_NAME!; tenant.status = "active"; await tenant.save(); }

  await Pharmacy.findOneAndUpdate(
    { tenantId: tenant._id },
    { $set: { legalName: process.env.PHARMACY_NAME, licenceHolderName: process.env.LICENCE_HOLDER_NAME, premisesAddress: process.env.PHARMACY_ADDRESS, phone: process.env.PHARMACY_PHONE, email: process.env.PHARMACY_EMAIL, mapUrl: process.env.PHARMACY_MAP_URL, isPublished: false } },
    { upsert: true, new: true }
  );

  const email = process.env.OWNER_EMAIL!.toLowerCase();
  const passwordHash = await bcrypt.hash(process.env.OWNER_PASSWORD!, 12);
  await User.findOneAndUpdate(
    { tenantId: tenant._id, email },
    { $set: { name: process.env.OWNER_NAME, passwordHash, role: "owner", isActive: true } },
    { upsert: true, new: true }
  );
  console.info(`Tenant ${slug} and owner account are ready. Add and verify licences/pharmacist records before publishing the pharmacy profile.`);
  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
