import { NextResponse } from "next/server";
import { withObservability } from "@/lib/http/route-handler";
import { getJobStatus } from "@/lib/queue";
import { requireAuth } from "@/lib/rbac";

export const GET = withObservability(
  { route: "/api/jobs/[id]", timeoutMs: 3000 },
  async (_req: Request, context: { params: Promise<{ id: string }> }) => {
    const auth = await requireAuth();
    if (!auth.ok) return auth.response;

    const { id } = await context.params;
    const job = await getJobStatus(id);
    if (!job) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    return NextResponse.json({ job });
  }
);
