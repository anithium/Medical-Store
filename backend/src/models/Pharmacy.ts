import { Schema, model, models } from "mongoose";

const PharmacySchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  legalName: { type: String, required: true, trim: true },
  pharmacyType: { type: String, enum: ["retail", "hospital_inpatient"], default: "retail" },
  isDemo: { type: Boolean, default: false },
  logoUrl: { type: String, trim: true },
  licenceHolderName: { type: String, required: true, trim: true },
  premisesAddress: { type: String, required: true, trim: true },
  phone: String,
  whatsapp: String,
  email: String,
  openingHours: String,
  description: { type: String, trim: true, maxlength: 600 },
  mapUrl: String,
  isPublished: { type: Boolean, default: false }
}, { timestamps: true });

PharmacySchema.index({ tenantId: 1 }, { unique: true });
export const Pharmacy = models.Pharmacy ?? model("Pharmacy", PharmacySchema);
