import { Router } from "express";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { requireRole } from "../middleware/rbac.js";
import { validateBody } from "../middleware/validate.js";
import { createSourceSchema } from "../schemas/source.schema.js";
import {
  createSource,
  listSources,
  revokeSource,
} from "../services/source.service.js";

export const sourcesRouter = Router();

sourcesRouter.use(requireAuth);

sourcesRouter.get("/", async (req: AuthedRequest, res, next) => {
  try {
    const sources = await listSources(req.user!.id);
    res.json({ sources });
  } catch (e) { next(e); }
});

sourcesRouter.post(
  "/",
  requireRole("ADMIN", "ANALYST"),
  validateBody(createSourceSchema),
  async (req: AuthedRequest, res, next) => {
    try {
      const result = await createSource({
        userId: req.user!.id,
        name: req.body.name,
        type: req.body.type,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
      });
      res.status(201).json(result);
    } catch (e) { next(e); }
  }
);

sourcesRouter.delete("/:sourceId", async (req: AuthedRequest, res, next) => {
  try {
    const result = await revokeSource({
      userId: req.user!.id,
      sourceId: req.params.sourceId,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
    });
    res.json(result);
  } catch (e) { next(e); }
});