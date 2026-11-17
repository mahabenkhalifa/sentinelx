import crypto from "node:crypto";

export function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function generateApiKey(): { plaintext: string; hash: string; prefix: string } {
  const raw = crypto.randomBytes(24).toString("hex"); // 48 chars
  const plaintext = `sx_live_${raw}`;
  return {
    plaintext,
    hash: sha256(plaintext),
    prefix: plaintext.slice(0, 12), // "sx_live_" + 4 chars
  };
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}