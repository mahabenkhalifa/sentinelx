import { AuditLog } from "../models/AuditLog.js";
import type { AuthedRequest } from "./auth.js";
import type { Response, NextFunction } from "express";

export async function auditAction(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  // Capture the response body status when the request completes
  res.on("finish", () => {
    if (!req.user) return;
    if (req.method === "GET") return; // don't log reads

    AuditLog.create({
      actorId: req.user.id,
      action: `${req.method} ${req.baseUrl}${req.path}`,
      targetType: undefined,
      targetId: undefined,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      meta: { statusCode: res.statusCode },
    }).catch(() => {
      /* never let audit failure break the request */
    });
  });
  next();
}