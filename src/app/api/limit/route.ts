import type { NextRequest } from "next/server";
import { ensureTables } from "@/lib/db-init";
import { getIdentity, json } from "@/lib/identity";
import { getMp4Usage } from "@/lib/limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const id = getIdentity(req);
  try {
    await ensureTables();
    const usage = await getMp4Usage(id.uid, id.ipHash);
    return json({ ok: true, usage }, id);
  } catch {
    return json({ ok: false, error: "No se pudo comprobar el límite." }, id, { status: 500 });
  }
}
