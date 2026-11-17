import type { Response, NextFunction } from "express";
import type { Request } from "express";
import { verifyApiKey } from "../services/source.service.js";

export interface IngestRequest extends Request {
  source?: {
    id: string;
    userId: string;
    name: string;
  };
}

export async function requireApiKey(
  req: IngestRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const apiKey = req.headers["x-api-key"];
    if (!apiKey || typeof apiKey !== "string") {
      return res.status(401).json({ error: "Missing X-Api-Key header" });
    }

    const source = await verifyApiKey(apiKey);
    if (!source) {
      return res.status(401).json({ error: "Invalid or revoked API key" });
    }

    req.source = {
      id: String(source._id),
      userId: String(source.userId),
      name: source.name,
    };
    next();
  } catch (e) {
    next(e);
  }
}