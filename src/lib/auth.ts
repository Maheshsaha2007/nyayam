import crypto from "crypto";
import { cookies } from "next/headers";
import { serverEnv } from "./config/server-env";
import type { SessionPayload } from "./types";

export const SESSION_COOKIE_NAME = "nyayam_session";

export function hashAadhaar(aadhaarNumber: string): string {
  const salt = serverEnv.aadhaarHashSalt;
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
    .createHmac("sha256", serverEnv.sessionSecret)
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
    .createHmac("sha256", serverEnv.sessionSecret)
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

/**
 * Determines whether the `Secure` attribute should be set on cookies.
 * Always true when HTTPS (`x-forwarded-proto: https`, `https://` URL, or
 * `FORCE_SECURE_COOKIES=true`), and in production deployments on non-localhost hosts.
 */
export function shouldUseSecureCookies(req?: Request): boolean {
  if (serverEnv.forceSecureCookies) return true;

  if (req) {
    const proto = req.headers.get("x-forwarded-proto");
    if (proto === "https") return true;
    if (req.url.startsWith("https://")) return true;

    const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
    const isLocalHost = host === "localhost" || host === "127.0.0.1" || host === "::1";
    if (process.env.NODE_ENV === "production" && host && !isLocalHost) {
      return true;
    }
    return false;
  }

  return process.env.NODE_ENV === "production" && process.env.VERCEL === "1";
}

export function getSessionCookieConfig(token: string, req?: Request) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: shouldUseSecureCookies(req),
    sameSite: "lax" as const,
    priority: "high" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function getClearSessionCookieConfig(req?: Request) {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: shouldUseSecureCookies(req),
    sameSite: "lax" as const,
    priority: "high" as const,
    path: "/",
    maxAge: 0,
  };
}
