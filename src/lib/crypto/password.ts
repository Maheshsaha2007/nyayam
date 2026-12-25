/**
 * Argon2id Password & Passcode Hashing
 * ---------------------------------------------------------------------------
 * Uses Node.js native OpenSSL/libcrypto Argon2id (`crypto.argon2Sync` /
 * `crypto.argon2`) with OWASP-recommended parameters and standard PHC encoding:
 *   $argon2id$v=19$m=65536,t=3,p=1$<salt_b64>$<hash_b64>
 */

import crypto from "crypto";

export interface Argon2Params {
  memory: number; // KiB
  passes: number; // time cost
  parallelism: number;
  tagLength: number; // bytes
}

export const DEFAULT_ARGON2ID_PARAMS: Argon2Params = {
  memory: 65536, // 64 MiB
  passes: 3,
  parallelism: 1,
  tagLength: 32,
};

type Argon2NativeFn = {
  argon2Sync: (
    algorithm: "argon2d" | "argon2i" | "argon2id",
    parameters: {
      message: string | Buffer;
      nonce: Buffer;
      parallelism: number;
      tagLength: number;
      memory: number;
      passes: number;
    }
  ) => Buffer;
  argon2: (
    algorithm: "argon2d" | "argon2i" | "argon2id",
    parameters: {
      message: string | Buffer;
      nonce: Buffer;
      parallelism: number;
      tagLength: number;
      memory: number;
      passes: number;
    },
    callback: (err: Error | null, derivedKey: Buffer) => void
  ) => void;
};

const nativeCrypto = crypto as unknown as Argon2NativeFn;

function toUnpaddedBase64(buf: Buffer): string {
  return buf.toString("base64").replace(/=+$/, "");
}

function fromUnpaddedBase64(b64: string): Buffer {
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function encodePhc(
  params: Argon2Params,
  salt: Buffer,
  digest: Buffer
): string {
  return `$argon2id$v=19$m=${params.memory},t=${params.passes},p=${params.parallelism}$${toUnpaddedBase64(salt)}$${toUnpaddedBase64(digest)}`;
}

interface ParsedPhc {
  memory: number;
  passes: number;
  parallelism: number;
  salt: Buffer;
  digest: Buffer;
}

function parsePhc(phc: string): ParsedPhc | null {
  const parts = phc.split("$");
  // ["", "argon2id", "v=19", "m=...,t=...,p=...", "<salt>", "<hash>"]
  if (parts.length !== 6 || parts[1] !== "argon2id") {
    return null;
  }
  const paramMap = new Map<string, number>();
  for (const kv of parts[3].split(",")) {
    const [k, v] = kv.split("=");
    const num = Number(v);
    if (!k || !Number.isFinite(num) || num <= 0) return null;
    paramMap.set(k, num);
  }
  const memory = paramMap.get("m");
  const passes = paramMap.get("t");
  const parallelism = paramMap.get("p");
  if (!memory || !passes || !parallelism) return null;

  const salt = fromUnpaddedBase64(parts[4]);
  const digest = fromUnpaddedBase64(parts[5]);
  if (salt.length < 8 || digest.length < 16) return null;

  return { memory, passes, parallelism, salt, digest };
}

/**
 * Hashes a plaintext password or portal passcode using Argon2id synchronously.
 */
export function hashPasswordSync(
  password: string,
  params: Argon2Params = DEFAULT_ARGON2ID_PARAMS
): string {
  const salt = crypto.randomBytes(16);
  const digest = nativeCrypto.argon2Sync("argon2id", {
    message: password,
    nonce: salt,
    parallelism: params.parallelism,
    tagLength: params.tagLength,
    memory: params.memory,
    passes: params.passes,
  });
  return encodePhc(params, salt, digest);
}

/**
 * Hashes a plaintext password or portal passcode using Argon2id asynchronously.
 */
export function hashPassword(
  password: string,
  params: Argon2Params = DEFAULT_ARGON2ID_PARAMS
): Promise<string> {
  const salt = crypto.randomBytes(16);
  return new Promise((resolve, reject) => {
    nativeCrypto.argon2(
      "argon2id",
      {
        message: password,
        nonce: salt,
        parallelism: params.parallelism,
        tagLength: params.tagLength,
        memory: params.memory,
        passes: params.passes,
      },
      (err, digest) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(encodePhc(params, salt, digest));
      }
    );
  });
}

/**
 * Verifies a plaintext password against a stored Argon2id PHC hash in constant time.
 */
export function verifyPassword(password: string, phcHash: string): Promise<boolean> {
  const parsed = parsePhc(phcHash);
  if (!parsed) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    nativeCrypto.argon2(
      "argon2id",
      {
        message: password,
        nonce: parsed.salt,
        parallelism: parsed.parallelism,
        tagLength: parsed.digest.length,
        memory: parsed.memory,
        passes: parsed.passes,
      },
      (err, computed) => {
        if (err || computed.length !== parsed.digest.length) {
          resolve(false);
          return;
        }
        resolve(crypto.timingSafeEqual(computed, parsed.digest));
      }
    );
  });
}

/**
 * Checks whether a string is a valid Argon2id PHC hash.
 */
export function isArgon2idHash(value: string | undefined): boolean {
  return Boolean(value && parsePhc(value) !== null);
}
