import type { Response, NextFunction } from "express";
import type { AuthedRequest } from "./auth.js";

type Role = "ADMIN" | "ANALYST" | "VIEWER";

export function requireRole(...allowed: Role[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: "Unauthenticated" });
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: insufficient role" });
    }
    next();
  };
}