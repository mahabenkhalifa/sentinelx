import Redis from "ioredis";
import { env } from "./env.js";
import { logger } from "../utils/logger.js";

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null, // required by BullMQ
});

redis.on("connect", () => logger.info("Redis connected"));
redis.on("error", (e) => logger.error({ err: e }, "Redis error"));