import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { env } from "../config/env.js";
import { redis } from "../config/redis.js";

export interface AccessPayload {
  sub: string;      // userId
  role: string;
}

export interface RefreshPayload {
  sub: string;
  jti: string;      // refresh token id (for rotation)
}

const REFRESH_PREFIX = "refresh:";

export function signAccessToken(userId: string, role: string): string {
  return jwt.sign({ sub: userId, role }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_TTL,
  });
}

export async function signRefreshToken(userId: string): Promise<string> {
  const jti = crypto.randomBytes(16).toString("hex");
  const token = jwt.sign({ sub: userId, jti }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_TTL,
  });

  // Store jti → userId so we can revoke and rotate
  await redis.set(
    `${REFRESH_PREFIX}${jti}`,
    userId,
    "EX",
    7 * 24 * 60 * 60
  );

  return token;
}

export function verifyAccessToken(token: string): AccessPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessPayload;
}

export function verifyRefreshToken(token: string): RefreshPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshPayload;
}

export async function isRefreshValid(jti: string): Promise<boolean> {
  return (await redis.exists(`${REFRESH_PREFIX}${jti}`)) === 1;
}

export async function revokeRefresh(jti: string): Promise<void> {
  await redis.del(`${REFRESH_PREFIX}${jti}`);
}