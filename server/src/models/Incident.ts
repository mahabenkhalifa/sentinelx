import { Schema, model, type InferSchemaType } from "mongoose";

const noteSchema = new Schema(
  {
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    body: { type: String, required: true, maxlength: 5000 },
    createdAt: { type: Date, default: () => new Date() },
  },
  { _id: true }
);

const incidentSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, maxlength: 5000 },

    status: {
      type: String,
      enum: ["OPEN", "INVESTIGATING", "CONTAINED", "CLOSED"],
      default: "OPEN",
      index: true,
    },
    priority: {
      type: String,
      enum: ["P1", "P2", "P3", "P4"],
      default: "P3",
    },

    alertIds: [{ type: Schema.Types.ObjectId, ref: "Alert" }],
    assigneeId: { type: Schema.Types.ObjectId, ref: "User" },

    notes: [noteSchema],

    detectedAt: { type: Date, default: () => new Date() },
    closedAt: { type: Date },
  },
  { timestamps: true }
);

incidentSchema.index({ userId: 1, status: 1, detectedAt: -1 });

export type IncidentDoc = InferSchemaType<typeof incidentSchema> & { _id: string };
export const Incident = model("Incident", incidentSchema);