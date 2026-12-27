"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "./Logo";
import { PLATFORMS, landingHref } from "@/lib/platforms";

function Chevron() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

const mainPlatforms = PLATFORMS.filter((p) => p.slug !== "video").slice(0, 5);

function Dropdown({ label, children, wide = false }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="group relative">
      <button
        type="button"
        className="flex h-[52px] items-center gap-1.5 px-4 text-[15px] text-[#2b3550] transition hover:text-[#139b45] focus-visible:text-[#139b45]"
        aria-haspopup="true"
      >
        {label}
        <Chevron />
      </button>
      <div
        className={`invisible absolute left-0 top-full z-50 translate-y-1 rounded-b-xl border border-t-0 border-slate-200 bg-white p-5 opacity-0 shadow-[0_18px_40px_rgba(20,30,60,0.14)] transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 ${wide ? "w-[520px]" : "w-[280px]"}`}
      >
        {children}
      </div>
    </div>
  );
}

const linkCls = "block rounded-md px-2 py-1.5 text-[14px] text-[#2b3550] hover:bg-[#eaf7ee] hover:text-[#139b45]";

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-[52px] max-w-[1280px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Logo />
          <nav className="hidden items-center lg:flex" aria-label="Principal">
            <Dropdown label="Convertir" wide>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Vídeo a MP3</p>
                  {mainPlatforms.map((p) => (
                    <Link key={p.slug} href={landingHref(p.slug, "mp3")} className={linkCls}>
                      {p.short} a MP3
                    </Link>
                  ))}
                  <Link href={landingHref("video", "mp3")} className={linkCls}>
                    Cualquier enlace a MP3
                  </Link>
                </div>
                <div>
                  <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Vídeo a MP4</p>
                  {mainPlatforms.map((p) => (
                    <Link key={p.slug} href={landingHref(p.slug, "mp4")} className={linkCls}>
                      {p.short} a MP4
                    </Link>
                  ))}
                  <Link href={landingHref("video", "mp4")} className={linkCls}>
                    Cualquier enlace a MP4
                  </Link>
                </div>
              </div>
            </Dropdown>
            <Dropdown label="Plataformas">
              {PLATFORMS.filter((p) => p.slug !== "video").map((p) => (
                <div key={p.slug} className="flex items-center justify-between rounded-md px-2 py-1.5 hover:bg-slate-50">
                  <span className="text-[14px] text-[#2b3550]">{p.name}</span>
                  <span className="flex gap-1.5">
                    <Link href={landingHref(p.slug, "mp3")} className="rounded bg-[#eaf7ee] px-2 py-0.5 text-xs font-semibold text-[#139b45] hover:bg-[#139b45] hover:text-white">
                      MP3
                    </Link>
                    <Link href={landingHref(p.slug, "mp4")} className="rounded bg-[#eceefe] px-2 py-0.5 text-xs font-semibold text-[#5a62e6] hover:bg-[#6e75f0] hover:text-white">
                      MP4
                    </Link>
                  </span>
                </div>
              ))}
            </Dropdown>
            <Dropdown label="Ayuda">
              <Link href="/#como-funciona" className={linkCls}>Cómo funciona</Link>
              <Link href="/#faq" className={linkCls}>Preguntas frecuentes</Link>
              <Link href="/#limite" className={linkCls}>Límite diario de MP4</Link>
              <Link href="/contacto" className={linkCls}>Contacto</Link>
            </Dropdown>
            <Link href="/sobre-nosotros" className="flex h-[52px] items-center px-4 text-[15px] text-[#2b3550] hover:text-[#139b45]">
              Sobre nosotros
            </Link>
          </nav>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/contacto" className="px-3 text-[15px] text-[#2b3550] hover:text-[#139b45]">
            Contacto
          </Link>
          <Link
            href="/#convertidor"
            className="rounded border border-[#6e75f0] px-3.5 py-1.5 text-[15px] text-[#6e75f0] transition hover:bg-[#6e75f0] hover:text-white"
          >
            Convertir ahora
          </Link>
        </div>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md text-[#2b3550] hover:bg-slate-100 lg:hidden"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100vh-52px)] overflow-y-auto border-t border-slate-200 bg-white px-4 pb-6 pt-3 lg:hidden">
          <p className="px-2 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Convertir a MP3</p>
          {PLATFORMS.map((p) => (
            <Link key={`a-${p.slug}`} href={landingHref(p.slug, "mp3")} className={linkCls} onClick={close}>
              {p.short} a MP3
            </Link>
          ))}
          <p className="px-2 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Convertir a MP4</p>
          {PLATFORMS.map((p) => (
            <Link key={`b-${p.slug}`} href={landingHref(p.slug, "mp4")} className={linkCls} onClick={close}>
              {p.short} a MP4
            </Link>
          ))}
          <p className="px-2 pb-1 pt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Ayuda</p>
          <Link href="/#como-funciona" className={linkCls} onClick={close}>Cómo funciona</Link>
          <Link href="/#faq" className={linkCls} onClick={close}>Preguntas frecuentes</Link>
          <Link href="/sobre-nosotros" className={linkCls} onClick={close}>Sobre nosotros</Link>
          <Link href="/contacto" className={linkCls} onClick={close}>Contacto</Link>
          <Link
            href="/#convertidor"
            onClick={close}
            className="mt-4 block rounded bg-[#6e75f0] px-4 py-3 text-center font-medium text-white"
          >
            Convertir ahora
          </Link>
        </div>
      )}
    </header>
  );
}
