import crypto from "crypto";
import { cookies } from "next/headers";
import type { SessionPayload } from "./types";

const SESSION_COOKIE_NAME = "nyayam_session";
const PLACEHOLDER_VALUES = new Set(["change-this-in-production", ""]);

const globalForSecrets = globalThis as unknown as {
  __nyayamDevSessionSecret?: string;
  __nyayamDevAadhaarSalt?: string;
};

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim() ?? "";
  if (secret && !PLACEHOLDER_VALUES.has(secret)) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET environment variable must be configured in production.");
  }
  return (globalForSecrets.__nyayamDevSessionSecret ??= crypto.randomBytes(32).toString("hex"));
}

function getAadhaarHashSalt(): string {
  const salt = process.env.AADHAAR_HASH_SALT?.trim() ?? "";
  if (salt && !PLACEHOLDER_VALUES.has(salt)) {
    return salt;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AADHAAR_HASH_SALT environment variable must be configured in production.");
  }
  return (globalForSecrets.__nyayamDevAadhaarSalt ??= crypto.randomBytes(32).toString("hex"));
}

export function hashAadhaar(aadhaarNumber: string): string {
  const salt = getAadhaarHashSalt();
  return crypto
    .createHmac("sha256", salt)
    .update(aadhaarNumber.replace(/\s+/g, ""))
    .digest("hex");
}

export function calculateAge(dobIso: string): number {
  const dob = new Date(dobIso);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export function signSession(payload: Omit<SessionPayload, "exp">): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieConfig(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function getClearSessionCookieConfig() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };
}
