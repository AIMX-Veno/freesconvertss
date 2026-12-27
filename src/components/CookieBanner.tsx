"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "fc_consent";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Espera a que termine la hidratación antes de mostrar el aviso.
    const timer = window.setTimeout(() => {
      try {
        if (!localStorage.getItem(KEY)) setVisible(true);
      } catch {
        setVisible(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function choose(value: "all" | "necessary") {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* almacenamiento no disponible */
    }
    if (value === "necessary") {
      const w = window as unknown as { adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number } };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.requestNonPersonalizedAds = 1;
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-4 shadow-[0_12px_40px_rgba(20,30,60,0.25)] sm:p-5"
    >
      <p className="m-0 text-sm leading-relaxed text-slate-700">
        Usamos cookies propias y de terceros (como Google AdSense) para que el servicio funcione, recordar tu límite diario y mostrar
        anuncios. Puedes aceptar todas, o solo las necesarias y anuncios no personalizados. Más información en nuestra{" "}
        <Link href="/cookies" className="font-medium text-[#139b45] underline">
          política de cookies
        </Link>
        .
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => choose("necessary")}
          className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Solo necesarias
        </button>
        <button
          type="button"
          onClick={() => choose("all")}
          className="rounded bg-[#139b45] px-4 py-2 text-sm font-medium text-white hover:bg-[#0f8239]"
        >
          Aceptar todas
        </button>
      </div>
    </div>
  );
}
