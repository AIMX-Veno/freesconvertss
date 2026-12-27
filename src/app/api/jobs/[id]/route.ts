import type { NextRequest } from "next/server";
import { ensureTables } from "@/lib/db-init";
import { getIdentity, json } from "@/lib/identity";
import { getJob } from "@/lib/jobs";
import { getMp4Usage } from "@/lib/limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const identity = getIdentity(req);
  const { id } = await ctx.params;
  if (!UUID.test(id)) return json({ ok: false, error: "Trabajo no encontrado." }, identity, { status: 404 });
  try {
    await ensureTables();
    const job = await getJob(id);
    if (!job) return json({ ok: false, error: "Trabajo no encontrado." }, identity, { status: 404 });
    const usage = job.status === "done" && job.format === "mp4" ? await getMp4Usage(identity.uid, identity.ipHash) : undefined;
    return json(
      {
        ok: true,
        job: {
          id: job.id,
          status: job.status,
          stage: job.stage,
          progress: job.progress,
          error: job.error,
          title: job.title,
          format: job.format,
          fileName: job.fileName,
          size: job.size,
        },
        usage,
      },
      identity,
    );
  } catch {
    return json({ ok: false, error: "No se pudo consultar el estado." }, identity, { status: 500 });
  }
}
