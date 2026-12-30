import type { NextRequest } from "next/server";
import { ensureTables } from "@/lib/db-init";
import { getIdentity, json, rateLimit } from "@/lib/identity";
import { getMp4Usage } from "@/lib/limit";
import { checkPublicUrl } from "@/lib/url-safety";
import { ConvertError, getInfo } from "@/lib/ytdlp";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const id = getIdentity(req);
  try {
    if (!rateLimit(`info:${id.ipHash}`, 20, 60_000)) {
      return json({ ok: false, error: "Demasiadas peticiones. Espera un minuto." }, id, { status: 429 });
    }
    let body: { url?: unknown } = {};
    try {
      body = await req.json();
    } catch {
      return json({ ok: false, error: "Petición no válida." }, id, { status: 400 });
    }
    const check = await checkPublicUrl(body.url);
    if (!check.ok) return json({ ok: false, error: check.error }, id, { status: 400 });

    await ensureTables();
    const info = await getInfo(check.url);
    const usage = await getMp4Usage(id.uid, id.ipHash);
    return json({ ok: true, url: check.url, info, usage }, id);
  } catch (e) {
    console.error("Error al analizar el enlace:", e);
    if (e instanceof ConvertError) return json({ ok: false, error: e.message }, id, { status: 422 });
    return json(
      { ok: false, error: "No hemos podido analizar este enlace en este momento. Inténtalo de nuevo." },
      id,
      { status: 500 },
    );
  }
}
