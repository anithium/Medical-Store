import { Schema, model, models } from "mongoose";

const CounterSchema = new Schema({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
  key: { type: String, required: true },
  value: { type: Number, default: 0 }
}, { timestamps: true });

CounterSchema.index({ tenantId: 1, key: 1 }, { unique: true });
export const Counter = models.Counter ?? model("Counter", CounterSchema);
