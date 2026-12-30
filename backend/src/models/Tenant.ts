import { Schema, model, models } from "mongoose";

const TenantSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  status: { type: String, enum: ["draft", "active", "suspended"], default: "draft", index: true },
  domain: { type: String, lowercase: true, trim: true, sparse: true, unique: true },
  branding: {
    logoUrl: String,
    accentColor: { type: String, default: "#16835d" },
    tagline: String
  },
  contact: { phone: String, email: String, whatsapp: String, openingHours: String },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

export const Tenant = models.Tenant ?? model("Tenant", TenantSchema);
