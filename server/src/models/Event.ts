import { Schema, model, type InferSchemaType } from "mongoose";

const eventSchema = new Schema(
  {
    sourceId: { type: Schema.Types.ObjectId, ref: "Source", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },

    eventType: { type: String, required: true, index: true },
    severity: {
      type: String,
      enum: ["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"],
      required: true,
      index: true,
    },

    sourceIp: { type: String, index: true },
    actor: { type: String },
    occurredAt: { type: Date, required: true },
    receivedAt: { type: Date, default: () => new Date() },

    payload: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: false }
);

eventSchema.index({ userId: 1, occurredAt: -1 });
eventSchema.index({ sourceId: 1, occurredAt: -1 });
eventSchema.index({ severity: 1, occurredAt: -1 });
eventSchema.index({ eventType: 1, sourceIp: 1, occurredAt: -1 });

export type EventDoc = InferSchemaType<typeof eventSchema> & { _id: string };
export const Event = model("Event", eventSchema);