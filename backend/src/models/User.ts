import { Schema, model, models } from "mongoose";

const UserSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", index: true },
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["owner", "manager", "staff", "platform_admin"], default: "owner" },
  isActive: { type: Boolean, default: true },
  lastLoginAt: Date
}, { timestamps: true });

UserSchema.index({ tenantId: 1, email: 1 }, { unique: true });
export const User = models.User ?? model("User", UserSchema);
