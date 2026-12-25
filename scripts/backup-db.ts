/**
 * Automated Database Backup CLI
 * ---------------------------------------------------------------------------
 * Usage:
 *   npm run backup
 *   node scripts/backup-db.ts [--retention 14] [--reason scheduled]
 */

import crypto from "crypto";
import fs from "fs";
import path from "path";
import zlib from "zlib";

const argv = process.argv.slice(2);
const retIdx = argv.indexOf("--retention");
const reasonIdx = argv.indexOf("--reason");

const retentionCount =
  retIdx !== -1 && argv[retIdx + 1] ? Math.max(1, Number(argv[retIdx + 1])) : 14;
const reason =
  reasonIdx !== -1 && argv[reasonIdx + 1] ? argv[reasonIdx + 1] : "cli";

const dbPath = path.resolve(process.cwd(), "data/db.json");
if (!fs.existsSync(dbPath)) {
  console.error(`Database file not found at ${dbPath}`);
  process.exit(1);
}

const backupDir = path.resolve(process.cwd(), "backups");
fs.mkdirSync(backupDir, { recursive: true });

const rawDb = JSON.parse(fs.readFileSync(dbPath, "utf8")) as Record<string, unknown[]>;
const now = new Date();
const stamp = now.toISOString().replace(/[:.]/g, "-");

const payload = JSON.stringify({
  meta: {
    service: "nyayshakti",
    createdAt: now.toISOString(),
    reason,
    counts: {
      users: Array.isArray(rawDb.users) ? rawDb.users.length : 0,
      lawyers: Array.isArray(rawDb.lawyers) ? rawDb.lawyers.length : 0,
      bookings: Array.isArray(rawDb.bookings) ? rawDb.bookings.length : 0,
      consultations: Array.isArray(rawDb.consultations) ? rawDb.consultations.length : 0,
    },
  },
  data: rawDb,
});

let artifact: Buffer = zlib.gzipSync(Buffer.from(payload, "utf8"), {
  level: zlib.constants.Z_BEST_COMPRESSION,
});
let ext = "json.gz";
let encrypted = false;

const encKey = process.env.BACKUP_ENCRYPTION_KEY?.trim();
if (encKey) {
  const key = crypto.createHash("sha256").update(encKey).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(artifact), cipher.final()]);
  artifact = Buffer.concat([iv, cipher.getAuthTag(), ciphertext]);
  ext = "json.gz.enc";
  encrypted = true;
}

const filename = `nyayshakti-backup-${stamp}.${ext}`;
const outPath = path.join(backupDir, filename);
const sha256 = crypto.createHash("sha256").update(artifact).digest("hex");

fs.writeFileSync(outPath, artifact);
fs.writeFileSync(`${outPath}.sha256`, `${sha256}  ${filename}\n`, "utf8");

// Prune older snapshots beyond retention count
const files = fs
  .readdirSync(backupDir)
  .filter((f) => f.startsWith("nyayshakti-backup-") && !f.endsWith(".sha256"))
  .map((f) => ({ f, mtime: fs.statSync(path.join(backupDir, f)).mtimeMs }))
  .sort((a, b) => b.mtime - a.mtime);

for (const old of files.slice(retentionCount)) {
  fs.rmSync(path.join(backupDir, old.f), { force: true });
  fs.rmSync(path.join(backupDir, `${old.f}.sha256`), { force: true });
}

console.log(
  JSON.stringify(
    {
      ok: true,
      filename,
      sizeBytes: artifact.byteLength,
      sha256,
      encrypted,
      retentionCount,
    },
    null,
    2
  )
);
