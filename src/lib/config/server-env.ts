/**
 * Server-Only Environment & Secret Configuration
 * ---------------------------------------------------------------------------
 * Guarantees API keys, database secrets, signing keys, and third-party
 * credentials remain strictly on the server and are never bundled into or
 * serialized to client components.
 */

import crypto from "crypto";

function assertServerRuntime(): void {
  if (typeof window !== "undefined") {
    throw new Error(
      "SECURITY VIOLATION: server-env must never be imported in client/browser code."
    );
  }
}

assertServerRuntime();

const PLACEHOLDER_SECRETS = new Set([
  "",
  "change-this-in-production",
  "your-supabase-secret-key",
]);

const globalSecrets = globalThis as unknown as {
  __nyayDevSessionSecret?: string;
  __nyayDevAadhaarSalt?: string;
};

function getEphemeralOrConfigured(
  envVar: string,
  fallbackKey: "__nyayDevSessionSecret" | "__nyayDevAadhaarSalt"
): string {
  const value = process.env[envVar]?.trim() ?? "";
  if (value && !PLACEHOLDER_SECRETS.has(value)) {
    return value;
  }
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_EPHEMERAL_SECRETS !== "true") {
    // Allow local Next.js start without external .env only if explicitly local or fallback in dev
    if (process.env.VERCEL === "1" || process.env.REQUIRE_PROD_SECRETS === "true") {
      throw new Error(`${envVar} must be configured in production.`);
    }
  }
  return (globalSecrets[fallbackKey] ??= crypto.randomBytes(32).toString("hex"));
}

export const serverEnv = {
  get sessionSecret(): string {
    return getEphemeralOrConfigured("SESSION_SECRET", "__nyayDevSessionSecret");
  },
  get aadhaarHashSalt(): string {
    return getEphemeralOrConfigured("AADHAAR_HASH_SALT", "__nyayDevAadhaarSalt");
  },
  get supabaseUrl(): string {
    return (
      process.env.SUPABASE_URL?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
      ""
    );
  },
  get supabaseSecretKey(): string {
    return (
      process.env.SUPABASE_SECRET_KEY?.trim() ||
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
      ""
    );
  },
  get redisUrl(): string {
    return process.env.REDIS_URL?.trim() || "";
  },
  get razorpayKeyId(): string {
    return process.env.RAZORPAY_KEY_ID?.trim() || "";
  },
  get razorpayKeySecret(): string {
    return process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  },
  get otelEndpoint(): string {
    return process.env.OTEL_EXPORTER_OTLP_ENDPOINT?.trim() || "";
  },
  get otelHeaders(): string {
    return process.env.OTEL_EXPORTER_OTLP_HEADERS?.trim() || "";
  },
  get backupEncryptionKey(): string {
    return process.env.BACKUP_ENCRYPTION_KEY?.trim() || "";
  },
  get adminPortalKey(): string {
    return process.env.ADMIN_PORTAL_KEY?.trim() || "";
  },
  get advocateDemoPasscode(): string {
    return process.env.ADVOCATE_DEMO_PASSCODE?.trim() || "123456";
  },
  get forceSecureCookies(): boolean {
    return process.env.FORCE_SECURE_COOKIES === "true";
  },
  get sessionFairUseMinutes(): number {
    return Number(process.env.SESSION_FAIR_USE_MINUTES || "60");
  },
};

/**
 * Strips sensitive server-only fields before returning objects in API responses.
 */
export function sanitizeForClient<T extends Record<string, unknown>>(
  record: T,
  extraKeys: string[] = []
): Omit<T, "aadhaarHash" | "passwordHash" | "passcodeHash"> {
  const blocked = new Set([
    "aadhaarHash",
    "aadhaar_hash",
    "passwordHash",
    "password_hash",
    "passcodeHash",
    "passcode_hash",
    ...extraKeys,
  ]);
  const clone: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    if (!blocked.has(key)) {
      clone[key] = value;
    }
  }
  return clone as Omit<T, "aadhaarHash" | "passwordHash" | "passcodeHash">;
}
