"use client";

import { useEffect, useRef } from "react";
import { ADSENSE_CLIENT, ADSENSE_SLOT_CONTENT, ADSENSE_SLOT_FOOTER } from "@/lib/config";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Bloque de anuncio de Google AdSense (responsive).
 * Configura NEXT_PUBLIC_ADSENSE_CLIENT y NEXT_PUBLIC_ADSENSE_SLOT_* para mostrar anuncios reales.
 * Mientras no estén configurados se muestra un recuadro reservado y claramente etiquetado.
 */
export function AdSlot({ placement = "content", className = "" }: { placement?: "content" | "footer"; className?: string }) {
  const slot = placement === "footer" ? ADSENSE_SLOT_FOOTER : ADSENSE_SLOT_CONTENT;
  const pushed = useRef(false);
  const enabled = Boolean(ADSENSE_CLIENT && slot);

  useEffect(() => {
    if (!enabled || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* AdSense aún no ha cargado o está bloqueado */
    }
  }, [enabled]);

  return (
    <aside aria-label="Publicidad" className={`mx-auto w-full max-w-[1100px] px-4 ${className}`}>
      <p className="mb-1 text-center text-[11px] uppercase tracking-widest text-slate-400">Publicidad</p>
      {enabled ? (
        <ins
          className="adsbygoogle block min-h-[90px] w-full"
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className="flex min-h-[90px] w-full items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-400">
          Espacio reservado para Google AdSense
        </div>
      )}
    </aside>
  );
}
