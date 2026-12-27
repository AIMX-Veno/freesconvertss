import fs from "node:fs";
import fsp from "node:fs/promises";
import { Readable } from "node:stream";
import type { NextRequest } from "next/server";
import { ensureTables } from "@/lib/db-init";
import { getJob } from "@/lib/jobs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function plain(message: string, status: number) {
  return new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) return plain("Archivo no encontrado.", 404);

  try {
    await ensureTables();
    const job = await getJob(id);
    if (!job || job.status !== "done" || !job.filePath || !job.fileName) return plain("Archivo no encontrado.", 404);

    let size: number;
    try {
      size = (await fsp.stat(job.filePath)).size;
    } catch {
      return plain("El archivo ha caducado. Vuelve a convertir el enlace.", 410);
    }

    const ext = job.format === "mp3" ? "mp3" : "mp4";
    const type = ext === "mp3" ? "audio/mpeg" : "video/mp4";
    const asciiName = job.fileName.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
    const stream = Readable.toWeb(fs.createReadStream(job.filePath)) as unknown as ReadableStream;

    return new Response(stream, {
      headers: {
        "Content-Type": type,
        "Content-Length": String(size),
        "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(job.fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return plain("No se pudo descargar el archivo.", 500);
  }
}
