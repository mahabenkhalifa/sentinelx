import type { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger.js";

export function notFound(req: Request, res: Response) {
  res.status(404).json({ error: "Not found", path: req.path });
}

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const status = err.status ?? 500;
  const message = status >= 500 ? "Internal server error" : err.message;
  const code = err.code ?? "ERROR";

  if (status >= 500) {
    logger.error({ err, path: req.path }, "Unhandled error");
  }

  res.status(status).json({ error: message, code });
}
