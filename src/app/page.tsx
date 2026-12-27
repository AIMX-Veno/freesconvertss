import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { Converter } from "@/components/Converter";
import { CtaBand, FAQ_ITEMS, Faq, Features, HowItWorks, LimitSection, PlatformsGrid } from "@/components/Sections";
import { SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  title: { absolute: "FreesConverts - Convertidor de vídeo a MP3 y MP4 online gratis" },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "FreesConverts",
      url: SITE_URL,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Web",
      inLanguage: "es",
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      description: "Convierte enlaces de vídeo a MP3 o MP4 online.",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="bg-gradient-to-b from-[#f1fbf4] to-white px-4 pb-14 pt-12 sm:pt-16">
        <h1 className="m-0 text-center text-[clamp(1.9rem,4.5vw,3rem)] font-semibold leading-tight text-[#1f2d4a]">
          Convertidor de vídeo a MP3 y MP4
        </h1>
        <p className="mx-auto mb-9 mt-4 max-w-[720px] text-center text-[17px] leading-relaxed text-slate-600">
          Pega cualquier enlace de YouTube, TikTok, Instagram, X o miles de webs más y descárgalo en MP3 o MP4. Gratis, rápido y sin registro.
        </p>
        <Converter defaultFormat="mp3" />
      </section>

      <AdSlot placement="content" className="my-4" />
      <Features />
      <HowItWorks />
      <LimitSection />
      <PlatformsGrid />

      <section className="mx-auto max-w-[860px] px-4 py-16">
        <h2 className="m-0 text-3xl font-semibold text-[#1f2d4a]">Descarga audio y vídeo desde cualquier enlace</h2>
        <div className="mt-4 space-y-4 text-[16px] leading-[1.8] text-slate-600">
          <p className="m-0">
            FreesConverts es un conversor online pensado para que puedas guardar el audio o el vídeo de un enlace en pocos segundos. Solo tienes que pegar la
            dirección del contenido, elegir si lo quieres en MP3 o en MP4 y descargar el archivo resultante. No necesitas crear una cuenta, instalar
            programas ni extensiones.
          </p>
          <p className="m-0">
            El formato MP3 es perfecto para escuchar música, podcasts, entrevistas, clases o audiolibros sin consumir datos ni depender de la conexión. El
            formato MP4 es el más compatible para guardar vídeo: se reproduce en prácticamente cualquier móvil, tablet, ordenador o televisor.
          </p>
          <p className="m-0">
            Utiliza FreesConverts únicamente con contenido propio, de dominio público o que tengas permiso para descargar. Respetamos los derechos de
            autor y atendemos cualquier solicitud de retirada desde nuestra página de{" "}
            <Link href="/derechos-de-autor" className="font-medium text-[#139b45] underline">
              derechos de autor
            </Link>
            .
          </p>
        </div>
      </section>

      <Faq />
      <CtaBand />
      <AdSlot placement="footer" className="py-8" />
    </>
  );
}
