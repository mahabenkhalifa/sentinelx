import { Schema, model, type InferSchemaType } from "mongoose";

export const RULE_TYPES = ["SIGNATURE", "THRESHOLD"] as const;

const ruleSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, maxlength: 500 },
    ruleType: { type: String, enum: RULE_TYPES, required: true },
    enabled: { type: Boolean, default: true, index: true },

    match: {
      eventType: { type: String, required: true },
      sourceIp: { type: String },
      minSeverity: {
        type: String,
        enum: ["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"],
      },
    },

    threshold: {
      count: { type: Number, min: 1 },
      windowSec: { type: Number, min: 1, max: 3600 },
      groupBy: { type: String, enum: ["sourceIp", "actor", "sourceId"], default: "sourceIp" },
    },

    alertSeverity: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "MEDIUM",
    },

    alertTitle: { type: String, required: true, maxlength: 200 },
  },
  { timestamps: true }
);

ruleSchema.index({ userId: 1, name: 1 }, { unique: true });
ruleSchema.index({ enabled: 1, "match.eventType": 1 });

export type RuleDoc = InferSchemaType<typeof ruleSchema> & { _id: string };
export const Rule = model("Rule", ruleSchema);