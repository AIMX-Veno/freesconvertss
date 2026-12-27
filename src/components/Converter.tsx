"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Format } from "@/lib/config";

type Usage = { limit: number; used: number; remaining: number; blocked: boolean; resetAt: string | null };
type Info = { title: string; thumbnail: string | null; duration: number | null; uploader: string | null; platform: string | null };
type Step = "input" | "analyzing" | "ready" | "starting" | "converting" | "done";
type Result = { id: string; fileName: string; size: number | null; format: Format };

const MP3_Q = [
  { v: "128", l: "128 kbps (ligero)" },
  { v: "192", l: "192 kbps (recomendado)" },
  { v: "320", l: "320 kbps (máxima calidad)" },
];
const MP4_Q = [
  { v: "360", l: "360p (ligero)" },
  { v: "480", l: "480p" },
  { v: "720", l: "720p HD (recomendado)" },
  { v: "1080", l: "1080p Full HD" },
];

function fmtDuration(s: number | null) {
  if (!s || s <= 0) return null;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

function fmtSize(b: number | null) {
  if (!b) return "";
  if (b < 1024 * 1024) return `${Math.max(1, Math.round(b / 1024))} KB`;
  return `${(b / 1024 / 1024).toFixed(1)} MB`;
}

function fmtReset(resetAt: string | null) {
  if (!resetAt) return "en 24 horas";
  const ms = new Date(resetAt).getTime() - Date.now();
  if (ms <= 0) return "en unos instantes";
  const mins = Math.ceil(ms / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `en ${m} min`;
  return `en ${h} h ${m} min`;
}

async function api<T>(path: string, body?: unknown): Promise<{ status: number; data: T }> {
  const res = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  let data = {} as T;
  try {
    data = (await res.json()) as T;
  } catch {
    /* respuesta sin JSON */
  }
  return { status: res.status, data };
}

function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Converter({ defaultFormat = "mp3" }: { defaultFormat?: Format }) {
  const [url, setUrl] = useState("");
  const [step, setStep] = useState<Step>("input");
  const [info, setInfo] = useState<Info | null>(null);
  const [cleanUrl, setCleanUrl] = useState("");
  const [format, setFormat] = useState<Format>(defaultFormat);
  const [quality, setQuality] = useState<{ mp3: string; mp4: string }>({ mp3: "192", mp4: "720" });
  const [usage, setUsage] = useState<Usage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showLimit, setShowLimit] = useState(false);
  const [limitOpen, setLimitOpen] = useState(true);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("starting");
  const [result, setResult] = useState<Result | null>(null);
  const [thumbOk, setThumbOk] = useState(true);

  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  const stopPolling = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);

  useEffect(() => {
    let cancelled = false;
    api<{ ok: boolean; usage?: Usage }>("/api/limit")
      .then((r) => {
        if (!cancelled && r.data.ok && r.data.usage) setUsage(r.data.usage);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      stopPolling();
    };
  }, [stopPolling]);

  const mp4Blocked = Boolean(usage?.blocked);

  async function analyze(raw?: string) {
    const value = (raw ?? url).trim();
    if (!value) {
      setError("Pega primero el enlace del vídeo.");
      inputRef.current?.focus();
      return;
    }
    setError(null);
    setStep("analyzing");
    setThumbOk(true);
    try {
      const { data } = await api<{ ok: boolean; error?: string; url?: string; info?: Info; usage?: Usage }>("/api/info", { url: value });
      if (!data.ok || !data.info) {
        setError(data.error || "No hemos podido analizar este enlace.");
        setStep("input");
        return;
      }
      setInfo(data.info);
      setCleanUrl(data.url || value);
      if (data.usage) setUsage(data.usage);
      setShowLimit(false);
      setStep("ready");
    } catch {
      setError("Error de conexión. Comprueba tu internet e inténtalo de nuevo.");
      setStep("input");
    }
  }

  async function pasteFromClipboard() {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (text) {
        setUrl(text);
        void analyze(text);
        return;
      }
      setError("El portapapeles está vacío. Copia primero un enlace.");
    } catch {
      setError("No hemos podido acceder al portapapeles. Pega el enlace en el cuadro con Ctrl+V (o ⌘+V).");
    }
    inputRef.current?.focus();
  }

  function chooseFormat(f: Format) {
    setFormat(f);
    setError(null);
    if (f === "mp4" && mp4Blocked) {
      setShowLimit(true);
      setLimitOpen(true);
    }
  }

  function poll(id: string, fmt: Format) {
    stopPolling();
    let failures = 0;
    timer.current = setInterval(async () => {
      try {
        const { data } = await api<{
          ok: boolean;
          job?: { status: string; stage: string; progress: number; error: string | null; fileName: string | null; size: number | null };
          usage?: Usage;
        }>(`/api/jobs/${id}`);
        if (!data.ok || !data.job) {
          failures++;
          if (failures >= 5) {
            stopPolling();
            setError("Hemos perdido el contacto con la conversión. Inténtalo de nuevo.");
            setStep("ready");
          }
          return;
        }
        failures = 0;
        const job = data.job;
        setProgress((p) => Math.max(p, job.progress));
        setStage(job.stage);
        if (job.status === "done") {
          stopPolling();
          if (data.usage) setUsage(data.usage);
          setResult({ id, fileName: job.fileName || `FreesConverts.${fmt}`, size: job.size, format: fmt });
          setStep("done");
        } else if (job.status === "error") {
          stopPolling();
          setError(job.error || "La conversión ha fallado. Inténtalo de nuevo.");
          setStep("ready");
        }
      } catch {
        failures++;
        if (failures >= 5) {
          stopPolling();
          setError("Error de conexión durante la conversión. Inténtalo de nuevo.");
          setStep("ready");
        }
      }
    }, 1000);
  }

  async function startConvert(forced?: Format) {
    const fmt = forced ?? format;
    if (fmt === "mp4" && mp4Blocked) {
      setShowLimit(true);
      setLimitOpen(true);
      boxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setError(null);
    setStep("starting");
    setProgress(0);
    setStage("starting");
    try {
      const { data } = await api<{ ok: boolean; id?: string; code?: string; error?: string; usage?: Usage }>("/api/convert", {
        url: cleanUrl || url,
        format: fmt,
        quality: quality[fmt],
        title: info?.title ?? "",
      });
      if (!data.ok || !data.id) {
        if (data.code === "MP4_LIMIT") {
          if (data.usage) setUsage(data.usage);
          setShowLimit(true);
          setLimitOpen(true);
          setFormat("mp4");
        } else {
          setError(data.error || "No se pudo iniciar la conversión.");
        }
        setStep("ready");
        return;
      }
      setStep("converting");
      poll(data.id, fmt);
    } catch {
      setError("Error de conexión. Inténtalo de nuevo.");
      setStep("ready");
    }
  }

  function switchToMp3() {
    setFormat("mp3");
    setShowLimit(false);
    void startConvert("mp3");
  }

  function reset() {
    stopPolling();
    setStep("input");
    setUrl("");
    setInfo(null);
    setResult(null);
    setError(null);
    setShowLimit(false);
    setProgress(0);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  const busy = step === "analyzing" || step === "starting";
  const qList = format === "mp3" ? MP3_Q : MP4_Q;

  return (
    <div id="convertidor" ref={boxRef} className="mx-auto w-full max-w-[920px] scroll-mt-24">
      <div className="rounded-2xl border-2 border-dashed border-[#c5c9fa] bg-[#f3f4ff] p-5 sm:p-9">
        {/* PASO 1: pegar enlace */}
        {(step === "input" || step === "analyzing") && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void analyze();
            }}
            noValidate
          >
            <label htmlFor="video-url" className="sr-only">
              Enlace del vídeo
            </label>
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
                  <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
                </svg>
                <input
                  id="video-url"
                  ref={inputRef}
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={busy}
                  placeholder="Pega aquí el enlace de YouTube, TikTok, Instagram, X…"
                  className="h-14 w-full rounded-lg border border-slate-300 bg-white pl-12 pr-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#6e75f0] focus:ring-4 focus:ring-[#6e75f0]/20 disabled:opacity-60"
                />
              </div>
              <button
                type="button"
                onClick={pasteFromClipboard}
                disabled={busy}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-lg bg-[#6e75f0] px-6 text-[17px] font-medium text-white shadow-[0_2px_0_#565dd6] transition hover:bg-[#5d64e6] active:translate-y-px disabled:opacity-60"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="8" y="2" width="8" height="4" rx="1" />
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                </svg>
                Pegar enlace
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-14 min-w-[150px] items-center justify-center gap-2 rounded-lg bg-[#139b45] px-7 text-[17px] font-semibold text-white shadow-[0_2px_0_#0d7a35] transition hover:bg-[#0f8a3c] active:translate-y-px disabled:opacity-70"
              >
                {step === "analyzing" ? (
                  <>
                    <Spinner /> Analizando…
                  </>
                ) : (
                  <>Continuar</>
                )}
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <p className="mb-0 mt-5 text-center text-sm text-slate-500">
              Compatible con YouTube, TikTok, Instagram, X, Facebook, Vimeo, Reddit y miles de webs más.
            </p>
          </form>
        )}

        {/* PASO 2: elegir formato */}
        {(step === "ready" || step === "starting") && info && (
          <div>
            <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
              {info.thumbnail && thumbOk ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={info.thumbnail}
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setThumbOk(false)}
                  className="aspect-video w-full rounded-lg bg-slate-100 object-cover sm:w-[176px]"
                />
              ) : (
                <div className="flex aspect-video w-full items-center justify-center rounded-lg bg-slate-100 text-slate-400 sm:w-[176px]">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="m-0 line-clamp-2 text-[17px] font-semibold leading-snug text-slate-900">{info.title}</p>
                <p className="m-0 mt-1 text-sm text-slate-500">
                  {[info.uploader, info.platform, fmtDuration(info.duration)].filter(Boolean).join(" · ")}
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                disabled={step === "starting"}
                className="self-start rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-60 sm:self-center"
              >
                Cambiar enlace
              </button>
            </div>

            <p className="mb-2 mt-6 text-sm font-semibold text-slate-700">Convertir a:</p>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Formato de salida">
              <button
                type="button"
                role="radio"
                aria-checked={format === "mp3"}
                onClick={() => chooseFormat("mp3")}
                className={`relative rounded-xl border-2 bg-white p-4 text-left transition ${format === "mp3" ? "border-[#139b45] ring-4 ring-[#139b45]/15" : "border-slate-200 hover:border-slate-300"}`}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eaf7ee] text-[#139b45]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 18V5l12-2v13" />
                      <circle cx="6" cy="18" r="3" />
                      <circle cx="18" cy="16" r="3" />
                    </svg>
                  </span>
                  <span>
                    <span className="block text-lg font-bold text-slate-900">MP3</span>
                    <span className="block text-sm text-slate-500">Solo audio · hasta 320 kbps</span>
                  </span>
                </span>
                <span className="absolute right-3 top-3 rounded-full bg-[#eaf7ee] px-2.5 py-0.5 text-xs font-semibold text-[#139b45]">Ilimitado</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={format === "mp4"}
                onClick={() => chooseFormat("mp4")}
                className={`relative rounded-xl border-2 bg-white p-4 text-left transition ${format === "mp4" ? "border-[#6e75f0] ring-4 ring-[#6e75f0]/15" : "border-slate-200 hover:border-slate-300"}`}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#eceefe] text-[#5a62e6]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="5" width="14" height="14" rx="2" />
                      <path d="m22 8-6 4 6 4z" />
                    </svg>
                  </span>
                  <span>
                    <span className="block text-lg font-bold text-slate-900">MP4</span>
                    <span className="block text-sm text-slate-500">Vídeo · hasta 1080p</span>
                  </span>
                </span>
                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-xs font-semibold ${mp4Blocked ? "bg-amber-100 text-amber-800" : "bg-[#eceefe] text-[#5a62e6]"}`}
                >
                  {mp4Blocked ? "Límite alcanzado" : `${usage ? usage.remaining : 1} gratis hoy`}
                </span>
              </button>
            </div>

            {/* Menú plegable: límite diario de MP4 */}
            {showLimit && mp4Blocked && (
              <div className="mt-4 overflow-hidden rounded-xl border border-amber-300 bg-amber-50" role="alert">
                <button
                  type="button"
                  onClick={() => setLimitOpen((v) => !v)}
                  aria-expanded={limitOpen}
                  aria-controls="limit-panel"
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-white">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 8v5M12 17h.01" />
                      </svg>
                    </span>
                    <span className="font-semibold text-amber-900">Has alcanzado el límite diario de conversión a MP4</span>
                  </span>
                  <svg className={`shrink-0 text-amber-800 transition-transform ${limitOpen ? "rotate-180" : ""}`} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                <div id="limit-panel" className={`grid transition-all duration-300 ${limitOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="overflow-hidden">
                    <div className="px-4 pb-4 text-sm text-amber-900">
                      <p className="m-0">
                        Cada usuario puede convertir <strong>{usage?.limit ?? 1} vídeo{(usage?.limit ?? 1) > 1 ? "s" : ""} a MP4 cada 24 horas</strong>. Podrás
                        volver a usar MP4 <strong>{fmtReset(usage?.resetAt ?? null)}</strong>.
                      </p>
                      <p className="m-0 mt-2">
                        Mientras tanto puedes seguir convirtiendo <strong>todo lo que quieras a MP3</strong> (audio en hasta 320 kbps) sin ningún límite.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={switchToMp3}
                          disabled={step === "starting"}
                          className="rounded-lg bg-[#139b45] px-5 py-2.5 font-semibold text-white shadow-[0_2px_0_#0d7a35] hover:bg-[#0f8a3c] disabled:opacity-60"
                        >
                          Convertir a MP3 ahora
                        </button>
                        <button
                          type="button"
                          onClick={() => setLimitOpen(false)}
                          className="rounded-lg border border-amber-400 px-4 py-2.5 font-medium text-amber-900 hover:bg-amber-100"
                        >
                          Cerrar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="sm:w-[280px]">
                <label htmlFor="quality" className="mb-1 block text-sm font-semibold text-slate-700">
                  {format === "mp3" ? "Calidad del audio" : "Calidad del vídeo"}
                </label>
                <select
                  id="quality"
                  value={quality[format]}
                  onChange={(e) => setQuality((q) => ({ ...q, [format]: e.target.value }))}
                  className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-800 outline-none focus:border-[#6e75f0] focus:ring-4 focus:ring-[#6e75f0]/20"
                >
                  {qList.map((q) => (
                    <option key={q.v} value={q.v}>
                      {q.l}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => void startConvert()}
                disabled={step === "starting"}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#139b45] px-8 text-lg font-semibold text-white shadow-[0_2px_0_#0d7a35] transition hover:bg-[#0f8a3c] active:translate-y-px disabled:opacity-70 sm:flex-none"
              >
                {step === "starting" ? (
                  <>
                    <Spinner /> Iniciando…
                  </>
                ) : (
                  <>Convertir a {format.toUpperCase()}</>
                )}
              </button>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>
        )}

        {/* PASO 3: convirtiendo */}
        {step === "converting" && (
          <div className="py-4 text-center" aria-live="polite">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#139b45] shadow">
              <Spinner className="h-7 w-7" />
            </div>
            <p className="m-0 text-xl font-semibold text-slate-900">
              {stage === "converting" ? "Convirtiendo tu archivo…" : "Descargando y preparando…"}
            </p>
            {info && <p className="m-0 mx-auto mt-1 line-clamp-1 max-w-[600px] text-sm text-slate-500">{info.title}</p>}
            <div
              className="mx-auto mt-6 h-4 max-w-[560px] overflow-hidden rounded-full bg-white shadow-inner"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div className="h-full rounded-full bg-[#139b45] transition-all duration-500" style={{ width: `${Math.max(4, progress)}%` }} />
            </div>
            <p className="m-0 mt-2 text-sm font-medium text-slate-600">{progress}%</p>
            <p className="m-0 mt-4 text-xs text-slate-400">No cierres esta página mientras se convierte.</p>
          </div>
        )}

        {/* PASO 4: listo */}
        {step === "done" && result && (
          <div className="py-2 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#139b45] text-white">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12 5 5L20 7" />
              </svg>
            </div>
            <p className="m-0 text-2xl font-bold text-slate-900">¡Tu {result.format.toUpperCase()} está listo!</p>
            <p className="m-0 mx-auto mt-2 max-w-[600px] break-words text-sm text-slate-600">
              {result.fileName}
              {result.size ? ` · ${fmtSize(result.size)}` : ""}
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a
                href={`/api/download/${result.id}`}
                download
                className="inline-flex h-14 items-center justify-center gap-2 rounded-lg bg-[#139b45] px-9 text-lg font-semibold text-white no-underline shadow-[0_2px_0_#0d7a35] hover:bg-[#0f8a3c]"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3v12m0 0 5-5m-5 5-5-5M4 21h16" />
                </svg>
                Descargar {result.format.toUpperCase()}
              </a>
              <button
                type="button"
                onClick={reset}
                className="h-14 rounded-lg border border-[#6e75f0] bg-white px-6 text-base font-medium text-[#6e75f0] hover:bg-[#6e75f0] hover:text-white"
              >
                Convertir otro enlace
              </button>
            </div>
            {result.format === "mp4" && (
              <p className="m-0 mt-5 text-sm text-slate-500">
                Has usado tu conversión a MP4 de hoy. Puedes seguir convirtiendo a MP3 sin límite.
              </p>
            )}
            <p className="m-0 mt-3 text-xs text-slate-400">El archivo estará disponible durante 1 hora.</p>
          </div>
        )}
      </div>

      <p className="mx-auto mt-4 max-w-[760px] text-center text-xs leading-relaxed text-slate-500">
        Al continuar aceptas nuestros{" "}
        <Link href="/terminos" className="underline">
          términos de uso
        </Link>{" "}
        y confirmas que tienes derecho a descargar el contenido. Respeta los derechos de autor.
      </p>
    </div>
  );
}
