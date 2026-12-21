import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** A new link token and the hash we store. The token itself is only ever in the email. */
export function newToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashToken(token) };
}

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
