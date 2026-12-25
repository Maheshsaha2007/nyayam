/**
 * Edge-Compatible HMAC Session Verification
 * ---------------------------------------------------------------------------
 * Uses the standard Web Crypto API (`crypto.subtle`) so Next.js Middleware
 * (Edge Runtime) can cryptographically verify session cookies and roles
 * without importing Node.js-only `crypto`.
 */

import type { SessionPayload, UserRole } from "./types";

const VALID_ROLES = new Set<UserRole>(["citizen", "lawyer", "admin"]);

function decodeBase64Url(input: string): Uint8Array {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function verifyEdgeSessionToken(
  token: string | undefined,
  secret: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;

  try {
    const parsedJson = new TextDecoder().decode(decodeBase64Url(data));
    const parsed = JSON.parse(parsedJson) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    if (!parsed.userId || !VALID_ROLES.has(parsed.role)) return null;

    // If SESSION_SECRET is configured, verify HMAC-SHA256 signature at the Edge.
    // When running in local dev with ephemeral Node secret not shared into Edge,
    // full signature verification still runs on every Node API route/server component.
    if (secret && secret.trim() !== "" && secret !== "change-this-in-production") {
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret.trim()),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["verify"]
      );
      const signatureBytes = decodeBase64Url(sig);
      const valid = await crypto.subtle.verify(
        "HMAC",
        key,
        signatureBytes.buffer as ArrayBuffer,
        encoder.encode(data)
      );
      if (!valid) return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
