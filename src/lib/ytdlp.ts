import { spawn } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { MAX_DURATION_SECONDS } from "./config";

export class ConvertError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConvertError";
  }
}

function binName() {
  if (process.platform === "darwin") return "yt-dlp_macos";
  if (process.platform === "win32") return "yt-dlp.exe";
  return process.arch === "arm64" ? "yt-dlp_linux_aarch64" : "yt-dlp_linux";
}

let ytdlpPromise: Promise<string> | null = null;

function isExecutable(p: string) {
  try {
    fs.accessSync(p, fs.constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** Localiza yt-dlp o lo descarga automáticamente la primera vez. */
export function ensureYtDlp(): Promise<string> {
  if (ytdlpPromise) return ytdlpPromise;
  ytdlpPromise = (async () => {
    const candidates = [
      process.env.YTDLP_PATH || "",
      path.join(/* turbopackIgnore: true */ process.cwd(), "bin", "yt-dlp"),
      path.join(os.tmpdir(), "freesconverts-bin", "yt-dlp"),
    ].filter(Boolean);
    for (const c of candidates) if (isExecutable(c)) return c;

    const targets = [
      path.join(/* turbopackIgnore: true */ process.cwd(), "bin"),
      path.join(os.tmpdir(), "freesconverts-bin"),
    ];
    const url = `https://github.com/yt-dlp/yt-dlp/releases/latest/download/${binName()}`;
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) throw new Error(`No se pudo descargar yt-dlp (${res.status})`);
    const buf = Buffer.from(await res.arrayBuffer());
    for (const dir of targets) {
      try {
        await fsp.mkdir(dir, { recursive: true });
        const file = path.join(dir, "yt-dlp");
        await fsp.writeFile(file, buf, { mode: 0o755 });
        await fsp.chmod(file, 0o755);
        return file;
      } catch {
        /* probar siguiente carpeta */
      }
    }
    throw new Error("No se pudo instalar yt-dlp");
  })().catch((e) => {
    ytdlpPromise = null;
    throw e;
  });
  return ytdlpPromise;
}

function ffmpegPath(): string | null {
  const local = path.join(
    /* turbopackIgnore: true */ process.cwd(),
    "node_modules",
    "ffmpeg-static",
    process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg",
  );
  if (fs.existsSync(local)) return local;
  return null; // se usará el ffmpeg del sistema si existe
}

export type RunResult = { code: number | null; stdout: string; stderr: string; timedOut: boolean };

export function baseArgs(): string[] {
  const args = [
    "--no-playlist",
    "--playlist-items",
    "1",
    "--no-warnings",
    "--no-mtime",
    "--socket-timeout",
    "20",
    "--retries",
    "3",
    "--js-runtimes",
    `node:${process.execPath}`,
    "--no-cache-dir",
  ];
  const ff = ffmpegPath();
  if (ff) args.push("--ffmpeg-location", ff);
  return args;
}

export async function runYtDlp(
  args: string[],
  opts: { timeoutMs: number; onLine?: (line: string) => void; maxStdout?: number },
): Promise<RunResult> {
  const bin = await ensureYtDlp();
  return new Promise((resolve) => {
    const child = spawn(/* turbopackIgnore: true */ bin, args, { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, PYTHONUNBUFFERED: "1" } });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const max = opts.maxStdout ?? 20 * 1024 * 1024;
    let buffer = "";

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, opts.timeoutMs);

    child.stdout.on("data", (d: Buffer) => {
      const s = d.toString();
      if (stdout.length < max) stdout += s;
      if (opts.onLine) {
        buffer += s;
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? "";
        for (const l of lines) opts.onLine(l);
      }
    });
    child.stderr.on("data", (d: Buffer) => {
      if (stderr.length < 200_000) stderr += d.toString();
    });
    child.on("error", (e) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: stderr + String(e), timedOut });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (opts.onLine && buffer) opts.onLine(buffer);
      resolve({ code, stdout, stderr, timedOut });
    });
  });
}

/** Traduce el error de yt-dlp a un mensaje comprensible. */
export function friendlyError(stderr: string, timedOut = false): string {
  if (timedOut) return "La conversión ha tardado demasiado y se ha cancelado. Prueba con un vídeo más corto.";
  const s = stderr.toLowerCase();
  if (s.includes("unsupported url")) return "Este enlace no es compatible o no contiene ningún vídeo.";
  if (s.includes("no video could be found") || s.includes("no video formats found") || s.includes("there is no video in this post"))
    return "No hemos encontrado ningún vídeo en este enlace.";
  if (s.includes("not a bot") || s.includes("sign in to confirm"))
    return "La plataforma ha bloqueado temporalmente la petición. Inténtalo de nuevo en unos minutos.";
  if (s.includes("private") || s.includes("login required") || s.includes("log in") || s.includes("sign in") || s.includes("members-only") || s.includes("cookies"))
    return "El vídeo es privado o requiere iniciar sesión, así que no podemos procesarlo.";
  if (s.includes("age") && s.includes("restricted")) return "El vídeo tiene restricción de edad y no se puede procesar.";
  if (s.includes("geo") && s.includes("restrict")) return "El vídeo no está disponible en la región del servidor.";
  if (s.includes("http error 404") || s.includes("not available") || s.includes("removed") || s.includes("unavailable") || s.includes("does not exist") || s.includes("been deleted"))
    return "El vídeo ya no está disponible o el enlace es incorrecto.";
  if (s.includes("larger than max-filesize") || s.includes("max-filesize")) return "El archivo es demasiado grande (máximo 500 MB).";
  if (s.includes("http error 429") || s.includes("too many requests"))
    return "Demasiadas peticiones a la plataforma. Espera un momento e inténtalo de nuevo.";
  if (s.includes("copyright")) return "El vídeo está bloqueado por derechos de autor.";
  if (s.includes("is live") || s.includes("live event")) return "No se pueden convertir directos en vivo.";
  if (s.includes("unable to download") || s.includes("urlopen error") || s.includes("timed out") || s.includes("connection"))
    return "No hemos podido conectar con la web del vídeo. Inténtalo de nuevo.";
  return "No hemos podido procesar este enlace. Comprueba que el vídeo es público e inténtalo de nuevo.";
}

export type VideoInfo = {
  title: string;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  platform: string | null;
};

export async function getInfo(url: string): Promise<VideoInfo> {
  const res = await runYtDlp([...baseArgs(), "-J", "--skip-download", "--", url], { timeoutMs: 45_000 });
  if (res.code !== 0 || !res.stdout.trim()) {
    throw new ConvertError(friendlyError(res.stderr, res.timedOut));
  }
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(res.stdout);
  } catch {
    throw new ConvertError("No hemos podido leer la información de este enlace.");
  }
  const entries = data.entries as Record<string, unknown>[] | undefined;
  const item = Array.isArray(entries) && entries.length > 0 && entries[0] ? entries[0] : data;

  if (item.is_live === true) throw new ConvertError("No se pueden convertir directos en vivo.");
  const duration = typeof item.duration === "number" ? item.duration : null;
  if (duration && duration > MAX_DURATION_SECONDS) {
    throw new ConvertError("El vídeo es demasiado largo (máximo 3 horas).");
  }
  const thumb =
    typeof item.thumbnail === "string"
      ? item.thumbnail
      : Array.isArray(item.thumbnails) && item.thumbnails.length
        ? ((item.thumbnails[item.thumbnails.length - 1] as { url?: string }).url ?? null)
        : null;

  const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  return {
    title: str(item.title) ?? "Vídeo sin título",
    thumbnail: thumb && /^https?:\/\//.test(thumb) ? thumb : null,
    duration,
    uploader: str(item.uploader) ?? str(item.channel) ?? str(item.uploader_id),
    platform: str(item.extractor_key) ?? str(data.extractor_key),
  };
}
