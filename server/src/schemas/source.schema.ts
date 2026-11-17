import { z } from "zod";

export const createSourceSchema = z.object({
  name: z.string().min(2).max(80).trim(),
  type: z.enum(["WEBHOOK", "SIMULATOR", "AGENT"]),
});

export type CreateSourceInput = z.infer<typeof createSourceSchema>;