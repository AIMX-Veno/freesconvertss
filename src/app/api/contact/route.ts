import type { NextRequest } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { ensureTables } from "@/lib/db-init";
import { getIdentity, json, rateLimit } from "@/lib/identity";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const id = getIdentity(req);
  try {
    if (!rateLimit(`contact:${id.ipHash}`, 5, 10 * 60_000)) {
      return json({ ok: false, error: "Has enviado demasiados mensajes. Inténtalo más tarde." }, id, { status: 429 });
    }
    let body: Record<string, unknown> = {};
    try {
      body = await req.json();
    } catch {
      return json({ ok: false, error: "Petición no válida." }, id, { status: 400 });
    }
    const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    const name = s(body.name, 100);
    const email = s(body.email, 200);
    const subject = s(body.subject, 150);
    const message = s(body.message, 4000);
    const honey = s(body.website, 100);

    if (honey) return json({ ok: true }, id); // bot
    if (!name || !message || message.length < 10) {
      return json({ ok: false, error: "Rellena tu nombre y un mensaje de al menos 10 caracteres." }, id, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return json({ ok: false, error: "Introduce un correo electrónico válido." }, id, { status: 400 });
    }

    await ensureTables();
    await db.insert(contactMessages).values({ name, email, subject, message });
    return json({ ok: true }, id);
  } catch {
    return json({ ok: false, error: "No se pudo enviar el mensaje. Inténtalo de nuevo." }, id, { status: 500 });
  }
}
