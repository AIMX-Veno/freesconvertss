import Link from "next/link";
import { Logo } from "./Logo";
import { landingHref } from "@/lib/platforms";

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Convertidor de vídeo",
    links: [
      { label: "YouTube a MP4", href: landingHref("youtube", "mp4") },
      { label: "TikTok a MP4", href: landingHref("tiktok", "mp4") },
      { label: "Instagram a MP4", href: landingHref("instagram", "mp4") },
      { label: "X (Twitter) a MP4", href: landingHref("twitter", "mp4") },
      { label: "Cualquier enlace a MP4", href: landingHref("video", "mp4") },
    ],
  },
  {
    title: "Convertidor de audio",
    links: [
      { label: "YouTube a MP3", href: landingHref("youtube", "mp3") },
      { label: "TikTok a MP3", href: landingHref("tiktok", "mp3") },
      { label: "Instagram a MP3", href: landingHref("instagram", "mp3") },
      { label: "X (Twitter) a MP3", href: landingHref("twitter", "mp3") },
      { label: "Cualquier enlace a MP3", href: landingHref("video", "mp3") },
    ],
  },
  {
    title: "Más plataformas",
    links: [
      { label: "Facebook a MP4", href: landingHref("facebook", "mp4") },
      { label: "Facebook a MP3", href: landingHref("facebook", "mp3") },
      { label: "Vimeo a MP4", href: landingHref("vimeo", "mp4") },
      { label: "Vimeo a MP3", href: landingHref("vimeo", "mp3") },
      { label: "Reddit a MP4", href: landingHref("reddit", "mp4") },
      { label: "Reddit a MP3", href: landingHref("reddit", "mp3") },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { label: "Cómo funciona", href: "/#como-funciona" },
      { label: "Preguntas frecuentes", href: "/#faq" },
      { label: "Límite diario de MP4", href: "/#limite" },
      { label: "Contacto", href: "/contacto" },
    ],
  },
  {
    title: "Información legal",
    links: [
      { label: "Política de privacidad", href: "/privacidad" },
      { label: "Términos de uso", href: "/terminos" },
      { label: "Política de cookies", href: "/cookies" },
      { label: "Derechos de autor", href: "/derechos-de-autor" },
    ],
  },
];

const bottomLinks = [
  { label: "Sobre nosotros", href: "/sobre-nosotros" },
  { label: "Privacidad", href: "/privacidad" },
  { label: "Términos", href: "/terminos" },
  { label: "Cookies", href: "/cookies" },
  { label: "Derechos de autor", href: "/derechos-de-autor" },
  { label: "Contacto", href: "/contacto" },
];

export function Footer() {
  return (
    <footer className="bg-[#1f2d4a] text-slate-200">
      <div className="mx-auto max-w-[1280px] px-6 pb-8 pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
          {columns.map((c) => (
            <div key={c.title}>
              <h3 className="mb-4 text-[17px] font-normal text-white">{c.title}</h3>
              <ul className="m-0 list-none space-y-3 p-0">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-[14px] text-slate-300 hover:text-white hover:underline">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <ul className="m-0 mt-14 flex list-none flex-wrap gap-x-7 gap-y-3 p-0 text-[14px]">
          {bottomLinks.map((l) => (
            <li key={l.label}>
              <Link href={l.href} className="text-slate-200 hover:text-white hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 md:flex-row md:items-center">
          <Logo dark size={28} />
          <p className="m-0 text-[13px] text-slate-400">© FreesConverts.com. Todos los derechos reservados ({new Date().getFullYear()})</p>
          <span className="flex items-center gap-2 text-[14px] text-slate-300">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <path d="M2.5 12h19M12 2.5c2.6 2.7 3.9 5.9 3.9 9.5S14.600 18.800 12 21.500C9.400 18.800 8.100 15.600 8.100 12S9.400 5.200 12 2.500Z" />
            </svg>
            Español
          </span>
        </div>
      </div>
    </footer>
  );
}
