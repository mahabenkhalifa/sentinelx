import { z } from "zod";

const severityEnum = z.enum(["INFO", "LOW", "MEDIUM", "HIGH", "CRITICAL"]);

export const ingestEventSchema = z.object({
  eventType: z.string().min(1).max(80),
  severity: severityEnum,
  sourceIp: z.string().max(64).optional(),
  actor: z.string().max(120).optional(),
  occurredAt: z.string().datetime().optional(),
  payload: z.record(z.unknown()).optional(),
});

export const ingestBatchSchema = z.object({
  events: z.array(ingestEventSchema).min(1).max(500),
});

export const listEventsQuerySchema = z.object({
  sourceId: z.string().optional(),
  severity: severityEnum.optional(),
  eventType: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  limit: z.coerce.number().min(1).max(200).default(50),
  cursor: z.string().optional(),
});