import { Schema, model, type InferSchemaType } from "mongoose";

const sourceSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    type: {
      type: String,
      enum: ["WEBHOOK", "SIMULATOR", "AGENT"],
      required: true,
    },
    apiKeyHash: { type: String, required: true, unique: true, select: false },
    apiKeyPrefix: { type: String, required: true, index: true },
    lastEventAt: { type: Date },
    revokedAt: { type: Date },
  },
  { timestamps: true }
);

sourceSchema.index({ userId: 1, name: 1 }, { unique: true });

export type SourceDoc = InferSchemaType<typeof sourceSchema> & { _id: string };
export const Source = model("Source", sourceSchema);