import { Schema, model, models } from "mongoose";

const MedicineSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  name: { type: String, required: true, trim: true },
  itemType: { type: String, enum: ["medicine", "medical_device"], default: "medicine" },
  brandName: String,
  genericName: String,
  manufacturer: String,
  strength: String,
  dosageForm: String,
  packSize: String,
  sku: String,
  priceToRetailer: { type: Number, min: 0 },
  priceToConsumer: { type: Number, min: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

MedicineSchema.index({ tenantId: 1, name: "text", brandName: "text", genericName: "text" });
MedicineSchema.index({ tenantId: 1, sku: 1 }, { sparse: true });
export const Medicine = models.Medicine ?? model("Medicine", MedicineSchema);
