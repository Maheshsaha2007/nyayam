/**
 * Automated Database Backup & Retention Engine
 * ---------------------------------------------------------------------------
 * Produces timestamped, gzip-compressed snapshots of the application data
 * with SHA-256 integrity manifests, optional AES-256-GCM encryption when
 * BACKUP_ENCRYPTION_KEY is set, and automated retention pruning.
 */

import crypto from "crypto";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import { serverEnv } from "./config/server-env";
import { readDb } from "./db";
import { logger } from "./observability/logger";

export interface BackupArtifact {
  filename: string;
  path: string;
  sizeBytes: number;
  sha256: string;
  encrypted: boolean;
  createdAt: string;
}

const BACKUP_DIR = path.join(process.cwd(), "backups");

function ensureBackupDir(): void {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

export function createDatabaseBackup(options?: {
  retentionCount?: number;
  reason?: string;
}): BackupArtifact {
  ensureBackupDir();
  const db = readDb();
  const now = new Date();
  const stamp = now.toISOString().replace(/[:.]/g, "-");

  const payload = JSON.stringify({
    meta: {
      service: "nyayshakti",
      version: "1.0.0",
      createdAt: now.toISOString(),
      reason: options?.reason || "scheduled",
      counts: {
        users: db.users.length,
        lawyers: db.lawyers.length,
        bookings: db.bookings.length,
        consultations: db.consultations.length,
        payments: db.payments.length,
        chats: db.chats.length,
      },
    },
    data: db,
  });

  let artifactBuffer: Buffer = zlib.gzipSync(Buffer.from(payload, "utf8"), {
    level: zlib.constants.Z_BEST_COMPRESSION,
  });
  let encrypted = false;
  let ext = "json.gz";

  const encKeyRaw = serverEnv.backupEncryptionKey;
  if (encKeyRaw) {
    const key = crypto.createHash("sha256").update(encKeyRaw).digest();
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
    const ciphertext = Buffer.concat([
      cipher.update(artifactBuffer),
      cipher.final(),
    ]);
    const tag = cipher.getAuthTag();
    artifactBuffer = Buffer.concat([iv, tag, ciphertext]);
    encrypted = true;
    ext = "json.gz.enc";
  }

  const filename = `nyayshakti-backup-${stamp}.${ext}`;
  const outPath = path.join(BACKUP_DIR, filename);
  const sha256 = crypto
    .createHash("sha256")
    .update(artifactBuffer)
    .digest("hex");

  fs.writeFileSync(outPath, artifactBuffer);
  fs.writeFileSync(
    `${outPath}.sha256`,
    `${sha256}  ${filename}\n`,
    "utf8"
  );

  const retention = Math.max(1, options?.retentionCount ?? 14);
  pruneOldBackups(retention);

  logger.info("Database backup created", {
    filename,
    sizeBytes: artifactBuffer.byteLength,
    sha256,
    encrypted,
    reason: options?.reason || "scheduled",
  });

  return {
    filename,
    path: outPath,
    sizeBytes: artifactBuffer.byteLength,
    sha256,
    encrypted,
    createdAt: now.toISOString(),
  };
}

export function listBackups(): Array<{
  filename: string;
  sizeBytes: number;
  createdAt: string;
}> {
  ensureBackupDir();
  return fs
    .readdirSync(BACKUP_DIR)
    .filter((f) => f.startsWith("nyayshakti-backup-") && !f.endsWith(".sha256"))
    .map((filename) => {
      const stat = fs.statSync(path.join(BACKUP_DIR, filename));
      return {
        filename,
        sizeBytes: stat.size,
        createdAt: stat.mtime.toISOString(),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function pruneOldBackups(keepCount: number): void {
  const existing = listBackups();
  for (const old of existing.slice(keepCount)) {
    const filePath = path.join(BACKUP_DIR, old.filename);
    const shaPath = `${filePath}.sha256`;
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    if (fs.existsSync(shaPath)) fs.unlinkSync(shaPath);
  }
}
