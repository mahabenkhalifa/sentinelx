import type { Response, NextFunction } from "express";
import { redis } from "../config/redis.js";
import type { IngestRequest } from "./apiKey.js";

export function rateLimitByApiKey(limit: number, windowSec: number) {
  return async (req: IngestRequest, res: Response, next: NextFunction) => {
    try {
      const key = `rl:ingest:${req.source?.id ?? req.ip}`;
      const now = Date.now();
      const windowStart = now - windowSec * 1000;

      const pipeline = redis.pipeline();
      pipeline.zremrangebyscore(key, 0, windowStart);
      pipeline.zadd(key, now, `${now}-${Math.random()}`);
      pipeline.zcard(key);
      pipeline.expire(key, windowSec);
      const results = await pipeline.exec();

      const count = Number(results?.[2]?.[1] ?? 0);

      res.setHeader("X-RateLimit-Limit", limit);
      res.setHeader("X-RateLimit-Remaining", Math.max(0, limit - count));

      if (count > limit) {
        return res.status(429).json({ error: "Rate limit exceeded" });
      }
      next();
    } catch (e) {
      next(e);
    }
  };
}