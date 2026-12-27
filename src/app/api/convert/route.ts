import type { NextRequest } from "next/server";
import type { Format } from "@/lib/config";
import { ensureTables } from "@/lib/db-init";
import { getIdentity, json, rateLimit } from "@/lib/identity";
import { defaultQuality, isValidQuality, startConversion } from "@/lib/jobs";
import { checkPublicUrl } from "@/lib/url-safety";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const id = getIdentity(req);
  try {
    if (!rateLimit(`convert:${id.ipHash}`, 10, 60_000)) {
      return json({ ok: false, error: "Demasiadas peticiones. Espera un minuto." }, id, { status: 429 });
    }
    let body: { url?: unknown; format?: unknown; quality?: unknown; title?: unknown } = {};
    try {
      body = await req.json();
    } catch {
      return json({ ok: false, error: "Petición no válida." }, id, { status: 400 });
    }

    const format = body.format === "mp3" || body.format === "mp4" ? (body.format as Format) : null;
    if (!format) return json({ ok: false, error: "Formato no válido." }, id, { status: 400 });

    const quality =
      typeof body.quality === "string" && isValidQuality(format, body.quality) ? body.quality : defaultQuality(format);

    const check = await checkPublicUrl(body.url);
    if (!check.ok) return json({ ok: false, error: check.error }, id, { status: 400 });

    await ensureTables();
    const title = typeof body.title === "string" ? body.title.slice(0, 300) : "";
    const result = await startConversion({
      uid: id.uid,
      ipHash: id.ipHash,
      url: check.url,
      format,
      quality,
      title,
    });

    if (!result.ok) {
      if (result.code === "MP4_LIMIT") {
        return json(
          {
            ok: false,
            code: "MP4_LIMIT",
            error: "Has alcanzado el límite diario de conversión a MP4.",
            usage: result.usage,
          },
          id,
          { status: 429 },
        );
      }
      return json({ ok: false, code: "BUSY", error: result.message }, id, { status: 429 });
    }
    return json({ ok: true, id: result.id }, id);
  } catch {
    return json({ ok: false, error: "No se pudo iniciar la conversión. Inténtalo de nuevo." }, id, { status: 500 });
  }
}
