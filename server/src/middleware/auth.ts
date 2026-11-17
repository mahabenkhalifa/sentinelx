import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../services/token.service.js";
import { User } from "../models/User.js";

export interface AuthedRequest extends Request {
  user?: {
    id: string;
    role: "ADMIN" | "ANALYST" | "VIEWER";
    email: string;
  };
}

export async function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing bearer token" });
    }
    const token = header.slice(7);
    const payload = verifyAccessToken(token);

    const user = await User.findById(payload.sub).select("_id email role");
    if (!user) return res.status(401).json({ error: "User not found" });

    req.user = {
      id: String(user._id),
      email: user.email,
      role: user.role,
    };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}