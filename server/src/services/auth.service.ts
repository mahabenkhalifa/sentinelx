import argon2 from "argon2";
import { User } from "../models/User.js";
import { AuditLog } from "../models/AuditLog.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  isRefreshValid,
  revokeRefresh,
} from "./token.service.js";

export async function registerUser(input: {
  email: string;
  password: string;
  role?: "ADMIN" | "ANALYST" | "VIEWER";
  ip?: string;
  userAgent?: string;
}) {
  const existing = await User.findOne({ email: input.email });
  if (existing) {
    const err: any = new Error("Email already in use");
    err.status = 409;
    err.code = "EMAIL_TAKEN";
    throw err;
  }

  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
    memoryCost: 19456,   // ~19MB
    timeCost: 2,
    parallelism: 1,
  });

  const user = await User.create({
    email: input.email,
    passwordHash,
    role: input.role ?? "ANALYST",
  });

  await AuditLog.create({
    actorId: user._id,
    action: "user.register",
    targetType: "User",
    targetId: String(user._id),
    ip: input.ip,
    userAgent: input.userAgent,
  });

  const accessToken = signAccessToken(String(user._id), user.role);
  const refreshToken = await signRefreshToken(String(user._id));

  return {
    user: { id: user._id, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  };
}

export async function loginUser(input: {
  email: string;
  password: string;
  ip?: string;
  userAgent?: string;
}) {
  const user = await User.findOne({ email: input.email }).select("+passwordHash");

  // Constant-ish-time: always run a hash verify even if user not found
  const fakeHash =
    "$argon2id$v=19$m=19456,t=2,p=1$c29tZXNhbHRzb21lc2FsdA$ZQ9KjJhD0Lzr0x4l1fR2rQwG1a0pZ8sV5o5H0d6bX1s";
  const hashToCheck = user?.passwordHash ?? fakeHash;
  const ok = await argon2.verify(hashToCheck, input.password).catch(() => false);

  if (!user || !ok) {
    await AuditLog.create({
      actorId: user?._id,
      action: "user.login.failed",
      targetType: "User",
      targetId: String(user?._id ?? input.email),
      ip: input.ip,
      userAgent: input.userAgent,
    });
    const err: any = new Error("Invalid credentials");
    err.status = 401;
    err.code = "INVALID_CREDENTIALS";
    throw err;
  }

  user.lastLoginAt = new Date();
  await user.save();

  await AuditLog.create({
    actorId: user._id,
    action: "user.login",
    targetType: "User",
    targetId: String(user._id),
    ip: input.ip,
    userAgent: input.userAgent,
  });

  const accessToken = signAccessToken(String(user._id), user.role);
  const refreshToken = await signRefreshToken(String(user._id));

  return {
    user: { id: user._id, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  };
}

export async function refreshTokens(refreshToken: string) {
  const payload = verifyRefreshToken(refreshToken);
  const valid = await isRefreshValid(payload.jti);
  if (!valid) {
    const err: any = new Error("Refresh token revoked or expired");
    err.status = 401;
    err.code = "REFRESH_INVALID";
    throw err;
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    const err: any = new Error("User not found");
    err.status = 401;
    err.code = "USER_NOT_FOUND";
    throw err;
  }

  // Rotate: revoke old jti, issue new pair
  await revokeRefresh(payload.jti);
  const newAccess = signAccessToken(String(user._id), user.role);
  const newRefresh = await signRefreshToken(String(user._id));

  return { accessToken: newAccess, refreshToken: newRefresh };
}

export async function logout(refreshToken: string) {
  try {
    const payload = verifyRefreshToken(refreshToken);
    await revokeRefresh(payload.jti);
  } catch {
    // ignore — logout is best-effort
  }
}