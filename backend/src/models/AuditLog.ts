import { Schema, model, models } from "mongoose";

const AuditLogSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, required: true },
  entity: { type: String, required: true },
  entityId: { type: String, required: true },
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
  createdAt: { type: Date, default: Date.now, immutable: true }
}, { versionKey: false });

AuditLogSchema.index({ tenantId: 1, createdAt: -1 });
export const AuditLog = models.AuditLog ?? model("AuditLog", AuditLogSchema);
