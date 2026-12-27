import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { and, eq, inArray, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { conversions } from "@/db/schema";
import { MP3_QUALITIES, MP4_QUALITIES, type Format } from "./config";
import { getMp4Usage, type Mp4Usage } from "./limit";
import { baseArgs, friendlyError, runYtDlp } from "./ytdlp";

export const WORK_DIR = path.join(os.tmpdir(), "freesconverts");
const FILE_TTL_MS = 60 * 60 * 1000;
const JOB_TIMEOUT_MS = 12 * 60 * 1000;
const MAX_GLOBAL_JOBS = 4;
const MAX_USER_JOBS = 2;

const g = globalThis as typeof globalThis & { __fcActive?: Set<string>; __fcLastCleanup?: number };
const active = (g.__fcActive ??= new Set<string>());

export function isValidQuality(format: Format, q: string) {
  return format === "mp3" ? (MP3_QUALITIES as readonly string[]).includes(q) : (MP4_QUALITIES as readonly string[]).includes(q);
}

export function defaultQuality(format: Format) {
  return format === "mp3" ? "192" : "720";
}

export function sanitizeFileName(name: string) {
  const clean = name
    .replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "")
    .slice(0, 120)
    .trim();
  return clean || "FreesConverts";
}

async function cleanupOldFiles() {
  const now = Date.now();
  if (g.__fcLastCleanup && now - g.__fcLastCleanup < 60_000) return;
  g.__fcLastCleanup = now;
  try {
    const files = await fsp.readdir(WORK_DIR);
    for (const f of files) {
      const p = path.join(WORK_DIR, f);
      try {
        const st = await fsp.stat(p);
        if (now - st.mtimeMs > FILE_TTL_MS) await fsp.rm(p, { force: true, recursive: true });
      } catch {
        /* ignorar */
      }
    }
  } catch {
    /* la carpeta puede no existir aún */
  }
}

export type StartResult =
  | { ok: true; id: string }
  | { ok: false; code: "MP4_LIMIT"; usage: Mp4Usage }
  | { ok: false; code: "BUSY"; message: string };

export async function startConversion(input: {
  uid: string;
  ipHash: string;
  url: string;
  format: Format;
  quality: string;
  title: string;
}): Promise<StartResult> {
  const result = await db.transaction(async (tx) => {
    // Serializa la creación de trabajos para que el límite MP4 no se pueda saltar con peticiones simultáneas.
    await tx.execute(sql`select pg_advisory_xact_lock(727001)`);

    if (input.format === "mp4") {
      const usage = await getMp4Usage(input.uid, input.ipHash, tx);
      if (usage.blocked) return { ok: false, code: "MP4_LIMIT", usage } as const;
    }

    const userActive = await tx
      .select({ id: conversions.id })
      .from(conversions)
      .where(and(eq(conversions.status, "processing"), or(eq(conversions.uid, input.uid), eq(conversions.ipHash, input.ipHash))));
    const stillRunning = userActive.filter((r) => active.has(r.id));
    if (stillRunning.length >= MAX_USER_JOBS || active.size >= MAX_GLOBAL_JOBS) {
      return {
        ok: false,
        code: "BUSY",
        message:
          stillRunning.length >= MAX_USER_JOBS
            ? "Ya tienes conversiones en curso. Espera a que terminen."
            : "Ahora mismo hay mucha demanda. Inténtalo de nuevo en unos segundos.",
      } as const;
    }

    const [row] = await tx
      .insert(conversions)
      .values({
        uid: input.uid,
        ipHash: input.ipHash,
        url: input.url,
        format: input.format,
        quality: input.quality,
        title: input.title.slice(0, 300),
      })
      .returning({ id: conversions.id });
    active.add(row.id);
    return { ok: true, id: row.id } as const;
  });

  if (result.ok) {
    void runJob(result.id, input.url, input.format, input.quality, input.title).catch(() => {});
  }
  return result;
}

async function runJob(id: string, url: string, format: Format, quality: string, titleHint: string) {
  const update = (values: Partial<typeof conversions.$inferInsert>) =>
    db.update(conversions).set(values).where(eq(conversions.id, id)).catch(() => {});

  try {
    await fsp.mkdir(WORK_DIR, { recursive: true });
    void cleanupOldFiles();

    const titleFile = path.join(WORK_DIR, `${id}.title.txt`);
    const args = [
      ...baseArgs(),
      "--newline",
      "--max-filesize",
      "500M",
      "--concurrent-fragments",
      "4",
      "--print-to-file",
      "%(title)s",
      titleFile,
      "-o",
      path.join(WORK_DIR, `${id}.%(ext)s`),
    ];
    if (format === "mp3") {
      args.push("-x", "--audio-format", "mp3", "--audio-quality", `${quality}K`);
    } else {
      args.push("-f", "bv*+ba/b", "-S", `res:${quality},vcodec:h264,acodec:aac`, "--merge-output-format", "mp4");
    }
    args.push("--", url);

    let progress = 0;
    let stage = "downloading";
    let lastWrite = 0;
    const onLine = (line: string) => {
      let changed = false;
      const m = /\[download\]\s+(\d+(?:\.\d+)?)%/.exec(line);
      if (m) {
        const p = Math.min(90, Math.round(parseFloat(m[1]) * 0.9));
        if (p > progress) {
          progress = p;
          changed = true;
        }
      } else if (/^\[(ExtractAudio|Merger|VideoConvertor|FixupM4a|FixupM3u8|MoveFiles)\]/.test(line)) {
        if (stage !== "converting") {
          stage = "converting";
          progress = Math.max(progress, 92);
          changed = true;
        }
      }
      const now = Date.now();
      if (changed && now - lastWrite > 700) {
        lastWrite = now;
        void update({ progress, stage });
      }
    };

    const res = await runYtDlp(args, { timeoutMs: JOB_TIMEOUT_MS, onLine, maxStdout: 200_000 });

    const outFile = path.join(WORK_DIR, `${id}.${format}`);
    let exists = false;
    try {
      exists = (await fsp.stat(outFile)).size > 0;
    } catch {
      exists = false;
    }

    if (res.code !== 0 || !exists) {
      await removeJobFiles(id);
      await update({
        status: "error",
        stage: "error",
        error: friendlyError(res.stderr, res.timedOut),
        finishedAt: new Date(),
      });
      return;
    }

    let title = titleHint;
    try {
      const t = (await fsp.readFile(titleFile, "utf8")).trim();
      if (t) title = t;
    } catch {
      /* usar el título previo */
    }
    await fsp.rm(titleFile, { force: true });
    const stat = await fsp.stat(outFile);
    await update({
      status: "done",
      stage: "done",
      progress: 100,
      title: title.slice(0, 300),
      filePath: outFile,
      fileName: `${sanitizeFileName(title)}.${format}`,
      size: stat.size,
      finishedAt: new Date(),
    });
  } catch {
    await removeJobFiles(id);
    await update({
      status: "error",
      stage: "error",
      error: "Ha ocurrido un error inesperado durante la conversión. Inténtalo de nuevo.",
      finishedAt: new Date(),
    });
  } finally {
    active.delete(id);
  }
}

async function removeJobFiles(id: string) {
  try {
    const files = await fsp.readdir(WORK_DIR);
    await Promise.all(files.filter((f) => f.startsWith(id)).map((f) => fsp.rm(path.join(WORK_DIR, f), { force: true })));
  } catch {
    /* ignorar */
  }
}

export async function getJob(id: string) {
  const [job] = await db.select().from(conversions).where(eq(conversions.id, id)).limit(1);
  if (!job) return null;
  // Trabajos huérfanos (p. ej. el servidor se reinició mientras convertía).
  if (job.status === "processing" && !active.has(job.id)) {
    const error = "La conversión se interrumpió. Inténtalo de nuevo.";
    await db
      .update(conversions)
      .set({ status: "error", stage: "error", error, finishedAt: new Date() })
      .where(and(eq(conversions.id, id), inArray(conversions.status, ["processing"])));
    return { ...job, status: "error", stage: "error", error };
  }
  return job;
}
