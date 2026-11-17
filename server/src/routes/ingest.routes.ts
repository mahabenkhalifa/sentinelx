import { Router } from "express";
import { requireApiKey, type IngestRequest } from "../middleware/apiKey.js";
import { rateLimitByApiKey } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { ingestEventSchema, ingestBatchSchema } from "../schemas/event.schema.js";
import { ingestEvent, ingestBatch } from "../services/ingest.service.js";

export const ingestRouter = Router();

ingestRouter.use(requireApiKey);
ingestRouter.use(rateLimitByApiKey(1000, 60)); // 1000 req/min per API key

ingestRouter.post("/", validateBody(ingestEventSchema), async (req: IngestRequest, res, next) => {
  try {
    const result = await ingestEvent({
      sourceId: req.source!.id,
      userId: req.source!.userId,
      ...req.body,
    });
    res.status(202).json(result);
  } catch (e) { next(e); }
});

ingestRouter.post("/batch", validateBody(ingestBatchSchema), async (req: IngestRequest, res, next) => {
  try {
    const result = await ingestBatch(req.source!.id, req.source!.userId, req.body.events);
    res.status(202).json(result);
  } catch (e) { next(e); }
});