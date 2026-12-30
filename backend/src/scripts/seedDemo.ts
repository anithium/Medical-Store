import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
import { Tenant } from "../models/Tenant.js";
import { Pharmacy } from "../models/Pharmacy.js";
import { User } from "../models/User.js";
import { Licence } from "../models/Licence.js";
import { Pharmacist } from "../models/Pharmacist.js";
import { Medicine } from "../models/Medicine.js";
import { Inventory } from "../models/Inventory.js";
import { StockPublication } from "../models/StockPublication.js";

async function seedDemo() {
  const mongoUri = process.env.MONGODB_URI;
  const password = process.env.DEMO_OWNER_PASSWORD;
  if (!mongoUri) throw new Error("MONGODB_URI is required.");
  if (!password || password.length < 12) throw new Error("Set DEMO_OWNER_PASSWORD to a local-only password of at least 12 characters.");
  const slug = (process.env.DEFAULT_PHARMACY_SLUG || "aarogya-sample").toLowerCase().replace(/[^a-z0-9-]/g, "-");
  const email = (process.env.DEMO_OWNER_EMAIL || "local-admin@example.invalid").toLowerCase();

  await mongoose.connect(mongoUri);
  try {
    const tenant = await Tenant.findOneAndUpdate(
      { slug },
      { $set: { name: "Aarogya Pharmacy · Local sample", status: "active" }, $setOnInsert: { slug } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    const pharmacy = await Pharmacy.findOneAndUpdate(
      { tenantId: tenant._id },
      { $set: {
        legalName: "Aarogya Pharmacy · Sample Record",
        pharmacyType: "retail",
        isDemo: true,
        licenceHolderName: "Sample Licence Holder (Fictional)",
        premisesAddress: "12, Sample Market Road, Agra, Uttar Pradesh 282001",
        phone: "+91 90000 00000",
        email: "sample@example.invalid",
        mapUrl: "https://maps.google.com/?q=Agra+Uttar+Pradesh",
        logoUrl: "http://localhost:3000/demo-pharmacy-logo.svg",
        isPublished: true
      } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    const passwordHash = await bcrypt.hash(password, 12);
    const owner = await User.findOneAndUpdate(
      { tenantId: tenant._id, email },
      { $set: { name: "Local Demo Owner", passwordHash, role: "owner", isActive: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await Licence.findOneAndUpdate(
      { tenantId: tenant._id, licenceNumber: "DEMO-NOT-A-VALID-LICENCE" },
      { $set: {
        pharmacyId: pharmacy._id,
        licenceType: "Illustrative retail licence",
        licenceHolderName: "Sample Licence Holder (Fictional)",
        licensedAddress: "12, Sample Market Road, Agra, Uttar Pradesh 282001",
        validUntil: new Date("2030-12-31T00:00:00.000Z"),
        verificationStatus: "verified",
        isActive: true
      } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await Pharmacist.findOneAndUpdate(
      { tenantId: tenant._id, registrationNumber: "DEMO-NOT-A-VALID-REGISTRATION" },
      { $set: {
        pharmacyId: pharmacy._id,
        name: "Sample Pharmacist (Illustration)",
        registrationNumber: "DEMO-NOT-A-VALID-REGISTRATION",
        photoUrl: "http://localhost:3000/pharmacist-placeholder.svg",
        qualification: "Illustrative profile only",
        isActive: true,
        photoConsentRecordedAt: new Date(),
        photoConsentVersion: "local-demo-placeholder",
        photoConsentActorId: owner._id
      } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const catalogue = [
      { sku: "DEMO-MED-001", name: "Paracetamol", brandName: "Sample brand A", genericName: "Paracetamol", manufacturer: "Sample manufacturer", strength: "500 mg", dosageForm: "Tablet", packSize: "10 tablets", availability: "in_stock", quantity: 42 },
      { sku: "DEMO-MED-002", name: "Cetirizine", brandName: "Sample brand B", genericName: "Cetirizine", manufacturer: "Sample manufacturer", strength: "10 mg", dosageForm: "Tablet", packSize: "10 tablets", availability: "in_stock", quantity: 18 },
      { sku: "DEMO-MED-003", name: "Oral Rehydration Salts", brandName: "ORS", genericName: "Glucose electrolyte solution", manufacturer: "Sample manufacturer", strength: "Standard", dosageForm: "Powder", packSize: "1 sachet", availability: "in_stock", quantity: 26 },
      { sku: "DEMO-MED-004", name: "Antacid suspension", brandName: "Sample brand C", genericName: "Antacid combination", manufacturer: "Sample manufacturer", strength: "Standard", dosageForm: "Suspension", packSize: "170 ml", availability: "out_of_stock", quantity: 0 }
    ];
    const items = [];
    for (const row of catalogue) {
      const medicine = await Medicine.findOneAndUpdate(
        { tenantId: tenant._id, sku: row.sku },
        { $set: { ...row, tenantId: tenant._id, isActive: true } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      await Inventory.findOneAndUpdate(
        { tenantId: tenant._id, medicineId: medicine._id },
        { $set: { tenantId: tenant._id, medicineId: medicine._id, quantity: row.quantity, availability: row.availability, updatedBy: owner._id, lastUpdated: new Date() } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      items.push({
        medicineId: medicine._id, name: medicine.name, brandName: medicine.brandName,
        genericName: medicine.genericName, manufacturer: medicine.manufacturer,
        strength: medicine.strength, dosageForm: medicine.dosageForm, packSize: medicine.packSize,
        availability: row.availability
      });
    }
    const fingerprint = createHash("sha256").update(JSON.stringify(items)).digest("hex");
    await StockPublication.deleteMany({ tenantId: tenant._id });
    await StockPublication.create({
      tenantId: tenant._id, version: 1, status: "published", publishedBy: owner._id,
      publishedAt: new Date(), itemCount: items.length, pharmacyType: "retail", fingerprint, items
    });
    console.info("Local sample pharmacy is ready.");
    console.info(`Public URL: http://localhost:3000/p/${slug}`);
    console.info(`Admin URL: http://localhost:3000/admin/login (site ID: ${slug})`);
    console.info(`Admin email: ${email}`);
    console.info("The sample licence and pharmacist registration numbers are intentionally invalid placeholders. Never use this tenant as a real pharmacy.");
  } finally {
    await mongoose.disconnect();
  }
}

seedDemo().catch(async error => {
  console.error(error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
