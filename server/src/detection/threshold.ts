import { redis } from "../config/redis.js";

export async function addAndCount(input: {
  key: string;
  windowSec: number;
  member: string;
  now?: number;
}): Promise<number> {
  const now = input.now ?? Date.now();
  const windowStart = now - input.windowSec * 1000;

  const pipeline = redis.pipeline();
  pipeline.zremrangebyscore(input.key, 0, windowStart);
  pipeline.zadd(input.key, now, input.member);
  pipeline.zcard(input.key);
  pipeline.expire(input.key, input.windowSec);

  const results = await pipeline.exec();
  const count = Number(results?.[2]?.[1] ?? 0);
  return count;
}

export async function getCount(key: string, windowSec: number, now?: number): Promise<number> {
  const ts = now ?? Date.now();
  const windowStart = ts - windowSec * 1000;
  await redis.zremrangebyscore(key, 0, windowStart);
  return redis.zcard(key);
}