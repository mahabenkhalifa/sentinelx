import { Router } from "express";
import { requireAuth, type AuthedRequest } from "../middleware/auth.js";
import { AuditLog } from "../models/AuditLog.js";

export const meRouter = Router();

meRouter.get("/", requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});

meRouter.get("/audit", requireAuth, async (req: AuthedRequest, res, next) => {
  try {
    const logs = await AuditLog.find({ actorId: req.user!.id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ logs });
  } catch (e) { next(e); }
});