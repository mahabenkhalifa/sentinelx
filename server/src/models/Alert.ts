import { Schema, model, type InferSchemaType } from "mongoose";

const alertSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    ruleId: { type: Schema.Types.ObjectId, ref: "Rule", required: true },
    ruleName: { type: String, required: true },

    title: { type: String, required: true },
    severity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      required: true,
      index: true,
    },

    triggerEventId: { type: Schema.Types.ObjectId, ref: "Event", required: true },
    relatedEventIds: [{ type: Schema.Types.ObjectId, ref: "Event" }],

    dedupKey: { type: String, required: true },
    count: { type: Number, default: 1 },

    status: {
      type: String,
      enum: ["OPEN", "ACKNOWLEDGED", "CLOSED"],
      default: "OPEN",
      index: true,
    },
    acknowledgedBy: { type: Schema.Types.ObjectId, ref: "User" },
    acknowledgedAt: { type: Date },
    closedAt: { type: Date },

    lastSeenAt: { type: Date, default: () => new Date() },
  },
  { timestamps: true }
);

alertSchema.index({ ruleId: 1, dedupKey: 1 }, { unique: true });
alertSchema.index({ userId: 1, status: 1, createdAt: -1 });

export type AlertDoc = InferSchemaType<typeof alertSchema> & { _id: string };
export const Alert = model("Alert", alertSchema);