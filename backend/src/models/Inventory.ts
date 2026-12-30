import { Schema, model, models } from "mongoose";

const InventorySchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  medicineId: { type: Schema.Types.ObjectId, ref: "Medicine", required: true },
  quantity: { type: Number, min: 0, default: 0 },
  availability: { type: String, enum: ["in_stock", "out_of_stock", "not_confirmed"], default: "not_confirmed" },
  updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

InventorySchema.index({ tenantId: 1, medicineId: 1 }, { unique: true });
export const Inventory = models.Inventory ?? model("Inventory", InventorySchema);
