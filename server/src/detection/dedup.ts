import crypto from "node:crypto";

export function buildDedupKey(input: {
  ruleId: string;
  groupValue: string;
  windowSec: number;
  now?: Date;
}): string {
  const now = input.now ?? new Date();
  const bucket = Math.floor(now.getTime() / 1000 / input.windowSec);
  const raw = `${input.ruleId}|${input.groupValue}|${bucket}`;
  return crypto.createHash("sha256").update(raw).digest("hex");
}