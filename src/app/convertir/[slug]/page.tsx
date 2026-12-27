import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/AdSlot";
import { Converter } from "@/components/Converter";
import { CtaBand, Faq, HowItWorks, LimitSection } from "@/components/Sections";
import { PLATFORMS, landingHref, landingSlug, parseLandingSlug } from "@/lib/platforms";

export const dynamicParams = false;

export function generateStaticParams() {
  return PLATFORMS.flatMap((p) => (["mp3", "mp4"] as const).map((f) => ({ slug: landingSlug(p.slug, f) })));
}

function titleFor(name: string, slug: string, format: "mp3" | "mp4") {
  const F = format.toUpperCase();
  return slug === "video" ? `Convertidor de vídeo a ${F} online` : `Convertidor de ${name} a ${F}`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const parsed = parseLandingSlug(slug);
  if (!parsed) return {};
  const { platform, format } = parsed;
  const F = format.toUpperCase();
  const title = `${titleFor(platform.name, platform.slug, format)} gratis`;
  const description =
    format === "mp3"
      ? `Convierte enlaces de ${platform.name === "Cualquier enlace" ? "cualquier web" : platform.name} a MP3 online, gratis, sin registro y sin límite diario. Hasta 320 kbps.`
      : `Convierte enlaces de ${platform.name === "Cualquier enlace" ? "cualquier web" : platform.name} a MP4 online, gratis y sin registro. Hasta 1080p con audio.`;
  return {
    title,
    description,
    alternates: { canonical: `/convertir/${slug}` },
    openGraph: { title: `${title} | FreesConverts`, description: `${description} (${F})`, url: `/convertir/${slug}` },
  };
}

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = parseLandingSlug(slug);
  if (!parsed) notFound();
  const { platform, format } = parsed;
  const F = format.toUpperCase();
  const other = format === "mp3" ? "mp4" : "mp3";
  const isGeneric = platform.slug === "video";
  const h1 = isGeneric ? `Convertidor de vídeo a ${F}` : `${platform.name} a ${F}`;

  const formatText =
    format === "mp3"
      ? `El formato MP3 guarda solo el audio, por lo que el archivo es muy ligero y compatible con cualquier reproductor. Puedes elegir entre 128, 192 y 320 kbps. Las conversiones a MP3 no tienen límite diario.`
      : `El formato MP4 guarda el vídeo con su audio y se reproduce en prácticamente cualquier dispositivo. Puedes elegir entre 360p, 480p, 720p y 1080p. Para mantener el servicio gratuito, cada usuario puede hacer 1 conversión a MP4 cada 24 horas; las de MP3 son ilimitadas.`;

  const faq = [
    {
      q: `¿Cómo convierto un enlace de ${isGeneric ? "un vídeo" : platform.name} a ${F}?`,
      a: `Copia la dirección del ${isGeneric ? "vídeo" : `vídeo de ${platform.name}`}, pégala en el cuadro de esta página, pulsa Continuar, elige ${F} y pulsa Convertir. Cuando termine podrás descargar el archivo.`,
    },
    {
      q: `¿Es gratis convertir a ${F}?`,
      a:
        format === "mp3"
          ? "Sí, es gratis y no tiene límite diario. No necesitas registrarte."
          : "Sí, es gratis. Puedes hacer 1 conversión a MP4 cada 24 horas y todas las conversiones a MP3 que quieras.",
    },
    {
      q: "¿Puedo convertir vídeos privados?",
      a: "No. Solo se pueden convertir vídeos públicos que no requieran iniciar sesión ni tengan restricciones de acceso.",
    },
    {
      q: "¿Cuánto tiempo se guarda el archivo?",
      a: "El archivo convertido se elimina automáticamente de nuestros servidores pasada 1 hora.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="bg-gradient-to-b from-[#f1fbf4] to-white px-4 pb-14 pt-12 sm:pt-16">
        <nav aria-label="Migas de pan" className="mx-auto mb-4 max-w-[920px] text-sm text-slate-500">
          <Link href="/" className="hover:text-[#139b45]">
            Inicio
          </Link>{" "}
          / <span>{h1}</span>
        </nav>
        <h1 className="m-0 text-center text-[clamp(1.9rem,4.5vw,3rem)] font-semibold leading-tight text-[#1f2d4a]">{h1}</h1>
        <p className="mx-auto mb-9 mt-4 max-w-[720px] text-center text-[17px] leading-relaxed text-slate-600">{platform.blurb}</p>
        <Converter key={slug} defaultFormat={format} />
      </section>

      <AdSlot placement="content" className="my-4" />

      <section className="mx-auto max-w-[860px] px-4 py-14">
        <h2 className="m-0 text-3xl font-semibold text-[#1f2d4a]">
          {isGeneric ? `Cómo convertir cualquier vídeo a ${F}` : `Cómo convertir ${platform.name} a ${F}`}
        </h2>
        <p className="mt-4 text-[16px] leading-[1.8] text-slate-600">{formatText}</p>
        <h3 className="mb-0 mt-8 text-xl font-semibold text-slate-900">Consejos para {isGeneric ? "tus enlaces" : platform.name}</h3>
        <ul className="mt-3 space-y-2 pl-5 text-[16px] leading-[1.7] text-slate-600">
          {platform.tips.map((t) => (
            <li key={t} className="list-disc">
              {t}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[15px] text-slate-600">
          ¿Prefieres {other.toUpperCase()}?{" "}
          <Link href={landingHref(platform.slug, other)} className="font-medium text-[#139b45] underline">
            {isGeneric ? `Convertidor de vídeo a ${other.toUpperCase()}` : `${platform.name} a ${other.toUpperCase()}`}
          </Link>
          .
        </p>
      </section>

      <HowItWorks target={F} />
      {format === "mp4" && <LimitSection />}
      <Faq items={faq} />
      <CtaBand />
      <AdSlot placement="footer" className="py-8" />
    </>
  );
}
