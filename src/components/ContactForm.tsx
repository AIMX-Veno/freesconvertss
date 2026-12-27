"use client";

import { useState } from "react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fd.entries())),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (data.ok) {
        setStatus("ok");
        form.reset();
      } else {
        setError(data.error || "No se pudo enviar el mensaje.");
        setStatus("error");
      }
    } catch {
      setError("Error de conexión. Inténtalo de nuevo.");
      setStatus("error");
    }
  }

  if (status === "ok") {
    return (
      <div role="status" className="mt-6 rounded-xl border border-green-200 bg-green-50 p-6 text-green-800">
        <p className="m-0 font-semibold">¡Mensaje enviado!</p>
        <p className="m-0 mt-1 text-sm">Gracias por escribirnos. Te responderemos lo antes posible.</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-4 text-sm font-medium underline">
          Enviar otro mensaje
        </button>
      </div>
    );
  }

  const field =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-800 outline-none focus:border-[#6e75f0] focus:ring-4 focus:ring-[#6e75f0]/20";

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">
          Nombre
          <input name="name" required maxLength={100} className={field} autoComplete="name" />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Correo electrónico
          <input name="email" type="email" required maxLength={200} className={field} autoComplete="email" />
        </label>
      </div>
      <label className="block text-sm font-medium text-slate-700">
        Asunto
        <input name="subject" maxLength={150} className={field} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Mensaje
        <textarea name="message" required minLength={10} maxLength={4000} rows={6} className={field} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {status === "error" && (
        <p role="alert" className="m-0 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-lg bg-[#139b45] px-8 py-3 text-base font-semibold text-white shadow-[0_2px_0_#0d7a35] hover:bg-[#0f8a3c] disabled:opacity-70"
      >
        {status === "sending" ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
