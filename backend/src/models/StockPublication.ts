import { Schema, model, models } from "mongoose";

const StockPublicationSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  version: { type: Number, required: true },
  status: { type: String, enum: ["published"], default: "published" },
  publishedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  publishedAt: { type: Date, default: Date.now },
  itemCount: { type: Number, default: 0 },
  fingerprint: { type: String, required: true, minlength: 64, maxlength: 64 },
  pharmacyType: { type: String, enum: ["retail", "hospital_inpatient"], default: "retail" },
  items: [{
    medicineId: { type: Schema.Types.ObjectId, ref: "Medicine" },
    name: String,
    itemType: { type: String, enum: ["medicine", "medical_device"], default: "medicine" },
    brandName: String,
    genericName: String,
    manufacturer: String,
    strength: String,
    dosageForm: String,
    packSize: String,
    priceToRetailer: Number,
    priceToConsumer: Number,
    availability: { type: String, enum: ["in_stock", "out_of_stock", "not_confirmed"] }
  }]
}, { timestamps: true });

StockPublicationSchema.index({ tenantId: 1, version: 1 }, { unique: true });
StockPublicationSchema.index({ tenantId: 1, publishedAt: -1 });
export const StockPublication = models.StockPublication ?? model("StockPublication", StockPublicationSchema);
