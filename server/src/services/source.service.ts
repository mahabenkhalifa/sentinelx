import { Source } from "../models/Source.js";
import { generateApiKey, sha256, timingSafeEqualHex } from "../utils/crypto.js";
import { AuditLog } from "../models/AuditLog.js";

export async function createSource(input: {
  userId: string;
  name: string;
  type: "WEBHOOK" | "SIMULATOR" | "AGENT";
  ip?: string;
  userAgent?: string;
}) {
  const existing = await Source.findOne({ userId: input.userId, name: input.name });
  if (existing) {
    const err: any = new Error("A source with this name already exists");
    err.status = 409;
    err.code = "SOURCE_NAME_TAKEN";
    throw err;
  }

  const { plaintext, hash, prefix } = generateApiKey();

  const source = await Source.create({
    userId: input.userId,
    name: input.name,
    type: input.type,
    apiKeyHash: hash,
    apiKeyPrefix: prefix,
  });

  await AuditLog.create({
    actorId: input.userId,
    action: "source.create",
    targetType: "Source",
    targetId: String(source._id),
    meta: { name: input.name, type: input.type },
    ip: input.ip,
    userAgent: input.userAgent,
  });

  return {
    source: {
      id: source._id,
      name: source.name,
      type: source.type,
      createdAt: (source as any).createdAt,
    },
    apiKey: plaintext,
  };
}

export async function listSources(userId: string) {
  const sources = await Source.find({ userId, revokedAt: { $exists: false } })
    .select("-apiKeyHash")
    .sort({ createdAt: -1 })
    .lean();

  return sources.map((s: any) => ({
    id: s._id,
    name: s.name,
    type: s.type,
    prefix: s.apiKeyPrefix,
    lastEventAt: s.lastEventAt ?? null,
    createdAt: s.createdAt,
  }));
}

export async function revokeSource(input: {
  userId: string;
  sourceId: string;
  ip?: string;
  userAgent?: string;
}) {
  const source = await Source.findOne({
    _id: input.sourceId,
    userId: input.userId,
    revokedAt: { $exists: false },
  });

  if (!source) {
    const err: any = new Error("Source not found or already revoked");
    err.status = 404;
    err.code = "SOURCE_NOT_FOUND";
    throw err;
  }

  source.revokedAt = new Date();
  await source.save();

  await AuditLog.create({
    actorId: input.userId,
    action: "source.revoke",
    targetType: "Source",
    targetId: String(source._id),
    ip: input.ip,
    userAgent: input.userAgent,
  });

  return { ok: true };
}

export async function verifyApiKey(apiKey: string) {
  if (!apiKey.startsWith("sx_live_")) return null;

  const prefix = apiKey.slice(0, 12);
  const candidate = await Source.findOne({
    apiKeyPrefix: prefix,
    revokedAt: { $exists: false },
  }).select("+apiKeyHash");

  if (!candidate) return null;

  const incomingHash = sha256(apiKey);
  const storedHash = (candidate as any).apiKeyHash as string;
  if (!timingSafeEqualHex(incomingHash, storedHash)) return null;

  return candidate;
}