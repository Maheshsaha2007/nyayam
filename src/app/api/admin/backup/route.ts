import { NextResponse } from "next/server";
import { createDatabaseBackup, listBackups } from "@/lib/backup";
import { withObservability } from "@/lib/http/route-handler";
import { requireAuth } from "@/lib/rbac";

export const GET = withObservability(
  { route: "/api/admin/backup", timeoutMs: 5000 },
  async () => {
    const auth = await requireAuth({
      roles: ["admin"],
      permissions: ["admin:backup"],
    });
    if (!auth.ok) return auth.response;

    return NextResponse.json({ backups: listBackups() });
  }
);

export const POST = withObservability(
  { route: "/api/admin/backup", timeoutMs: 10_000 },
  async () => {
    const auth = await requireAuth({
      roles: ["admin"],
      permissions: ["admin:backup"],
    });
    if (!auth.ok) return auth.response;

    const artifact = createDatabaseBackup({ reason: "admin-manual" });
    return NextResponse.json({ ok: true, backup: artifact }, { status: 201 });
  }
);
