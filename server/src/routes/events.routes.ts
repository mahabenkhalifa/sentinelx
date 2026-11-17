import { Router } from "express";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { validateQuery } from "../middleware/validate.js";
import { listEventsQuerySchema } from "../schemas/event.schema.js";
import { listEvents } from "../services/ingest.service.js";

export const eventsRouter = Router();

eventsRouter.use(requireAuth);

eventsRouter.get("/", validateQuery(listEventsQuerySchema), async (req: AuthedRequest, res, next) => {
  try {
    const q = (req as any).validatedQuery;
    const result = await listEvents(req.user!.id, q);
    res.json(result);
  } catch (e) { next(e); }
});