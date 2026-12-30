import { Schema, model, models } from "mongoose";

const PharmacistSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  pharmacyId: { type: Schema.Types.ObjectId, ref: "Pharmacy", required: true },
  name: { type: String, required: true, trim: true },
  registrationNumber: { type: String, required: true, trim: true },
  photoUrl: { type: String, required: true },
  qualification: String,
  appointmentStart: Date,
  appointmentEnd: Date,
  isActive: { type: Boolean, default: true },
  photoConsentRecordedAt: Date,
  photoConsentVersion: String,
  photoConsentActorId: { type: Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

PharmacistSchema.index({ tenantId: 1, registrationNumber: 1 });
export const Pharmacist = models.Pharmacist ?? model("Pharmacist", PharmacistSchema);
