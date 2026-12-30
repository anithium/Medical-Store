import { Schema, model, models } from "mongoose";

const LicenceSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  pharmacyId: { type: Schema.Types.ObjectId, ref: "Pharmacy", required: true },
  licenceType: { type: String, required: true },
  licenceNumber: { type: String, required: true, trim: true },
  licenceHolderName: { type: String, required: true, trim: true },
  licensedAddress: { type: String, required: true, trim: true },
  validUntil: Date,
  verificationStatus: { type: String, enum: ["unverified", "verified", "expired"], default: "unverified" },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

LicenceSchema.index({ tenantId: 1, licenceNumber: 1 }, { unique: true });
export const Licence = models.Licence ?? model("Licence", LicenceSchema);
