import Link from "next/link";
import { PLATFORMS, landingHref } from "@/lib/platforms";

export const FAQ_ITEMS = [
  {
    q: "¿FreesConverts es gratis?",
    a: "Sí. Puedes convertir enlaces de vídeo a MP3 sin límite y a MP4 una vez cada 24 horas, sin registrarte y sin pagar nada. Mostramos publicidad para poder mantener el servicio gratuito.",
  },
  {
    q: "¿Qué webs y redes sociales son compatibles?",
    a: "Funciona con YouTube, TikTok, Instagram, X (Twitter), Facebook, Vimeo, Reddit y con miles de webs más. Si el enlace contiene un vídeo o un audio público, lo más probable es que podamos convertirlo.",
  },
  {
    q: "¿Por qué hay un límite diario para MP4?",
    a: "Convertir y servir vídeo consume muchos más recursos que el audio. Para que el servicio siga siendo gratuito y rápido para todos, cada usuario puede hacer 1 conversión a MP4 cada 24 horas. El MP3 y el resto de usos no tienen límite.",
  },
  {
    q: "¿Cuándo puedo volver a convertir a MP4?",
    a: "El límite se renueva pasadas 24 horas desde tu última conversión a MP4. Cuando lo alcances, el propio conversor te mostrará cuánto falta y te ofrecerá seguir convirtiendo a MP3 al instante.",
  },
  {
    q: "¿Qué calidad tienen los archivos?",
    a: "El MP3 se puede generar a 128, 192 o 320 kbps. El MP4 se puede generar en 360p, 480p, 720p o 1080p, siempre que el vídeo original tenga esa resolución disponible.",
  },
  {
    q: "¿Guardáis mis archivos o mis enlaces?",
    a: "Los archivos convertidos se eliminan automáticamente de nuestros servidores pasada 1 hora. Solo guardamos de forma temporal datos técnicos necesarios para aplicar el límite diario. Consulta la política de privacidad para más detalles.",
  },
  {
    q: "¿Es legal convertir vídeos?",
    a: "Solo debes convertir contenido que sea tuyo, que esté libre de derechos o para el que tengas permiso del titular. Tú eres responsable del uso que hagas de los archivos. No permitimos usos que infrinjan derechos de autor.",
  },
  {
    q: "Mi enlace da error, ¿qué puedo hacer?",
    a: "Comprueba que el vídeo es público (no privado ni con restricción de edad), que no es un directo en vivo y que has copiado el enlace completo. Si sigue fallando, inténtalo de nuevo en unos minutos o escríbenos desde la página de contacto.",
  },
  {
    q: "¿Necesito instalar algún programa?",
    a: "No. Todo funciona desde el navegador de tu ordenador, tablet o móvil, sin extensiones ni aplicaciones.",
  },
];

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#eaf7ee] text-[#139b45]">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </span>
  );
}

export function Features() {
  const items = [
    {
      title: "Cualquier enlace",
      text: "Pega la dirección de un vídeo de redes sociales o de otras webs y conviértela a MP3 o MP4 en segundos.",
      icon: (
        <>
          <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
          <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
        </>
      ),
    },
    {
      title: "Sin registro ni instalación",
      text: "Funciona desde el navegador, en ordenador y móvil. No necesitas crear una cuenta ni instalar nada.",
      icon: (
        <>
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M8 21h8M12 18v3" />
        </>
      ),
    },
    {
      title: "Rápido y seguro",
      text: "Conexión cifrada y borrado automático de los archivos al cabo de una hora. Tus datos no se venden.",
      icon: (
        <>
          <path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" />
          <path d="m9 12 2 2 4-4" />
        </>
      ),
    },
  ];
  return (
    <section className="mx-auto max-w-[1100px] px-4 py-16">
      <h2 className="m-0 text-center text-3xl font-semibold text-[#1f2d4a]">Un conversor sencillo, gratuito y potente</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {items.map((i) => (
          <div key={i.title} className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <Icon>{i.icon}</Icon>
            <h3 className="m-0 text-lg font-semibold text-slate-900">{i.title}</h3>
            <p className="m-0 mt-2 text-[15px] leading-relaxed text-slate-600">{i.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks({ target = "MP3 o MP4" }: { target?: string }) {
  const steps = [
    { n: 1, title: "Pega el enlace", text: "Copia la dirección del vídeo desde YouTube, TikTok, Instagram, X u otra web y pégala en el cuadro de arriba." },
    { n: 2, title: `Elige ${target}`, text: "Selecciona el formato y la calidad que prefieras. Verás una vista previa para confirmar que es el vídeo correcto." },
    { n: 3, title: "Descarga tu archivo", text: "Pulsa Convertir y, en cuanto termine, descarga el archivo directamente a tu dispositivo." },
  ];
  return (
    <section id="como-funciona" className="scroll-mt-20 bg-[#f6f7fb] py-16">
      <div className="mx-auto max-w-[1100px] px-4">
        <h2 className="m-0 text-center text-3xl font-semibold text-[#1f2d4a]">Cómo funciona</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="text-center">
              <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#139b45] text-xl font-bold text-white">{s.n}</span>
              <h3 className="m-0 text-lg font-semibold text-slate-900">{s.title}</h3>
              <p className="m-0 mt-2 text-[15px] leading-relaxed text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function LimitSection() {
  return (
    <section id="limite" className="mx-auto max-w-[1000px] scroll-mt-20 px-4 py-16">
      <h2 className="m-0 text-center text-3xl font-semibold text-[#1f2d4a]">MP3 ilimitado y 1 conversión MP4 al día</h2>
      <p className="mx-auto mb-0 mt-3 max-w-[720px] text-center text-[15px] leading-relaxed text-slate-600">
        Para mantener FreesConverts gratis y rápido, el vídeo tiene un límite diario. El audio no.
      </p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border-2 border-[#139b45] bg-white p-6">
          <p className="m-0 text-2xl font-bold text-[#139b45]">MP3</p>
          <p className="m-0 mt-1 text-sm font-semibold uppercase tracking-wide text-slate-500">Conversiones ilimitadas</p>
          <ul className="m-0 mt-4 list-none space-y-2 p-0 text-[15px] text-slate-700">
            <li>✓ Sin límite diario</li>
            <li>✓ 128, 192 y 320 kbps</li>
            <li>✓ Ideal para música, podcasts y entrevistas</li>
          </ul>
        </div>
        <div className="rounded-xl border-2 border-[#6e75f0] bg-white p-6">
          <p className="m-0 text-2xl font-bold text-[#5a62e6]">MP4</p>
          <p className="m-0 mt-1 text-sm font-semibold uppercase tracking-wide text-slate-500">1 conversión cada 24 horas</p>
          <ul className="m-0 mt-4 list-none space-y-2 p-0 text-[15px] text-slate-700">
            <li>✓ Hasta 1080p Full HD</li>
            <li>✓ Con audio incluido</li>
            <li>✓ Al alcanzar el límite puedes seguir con MP3</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function PlatformsGrid() {
  const list = PLATFORMS.filter((p) => p.slug !== "video");
  return (
    <section className="bg-[#f6f7fb] py-16">
      <div className="mx-auto max-w-[1100px] px-4">
        <h2 className="m-0 text-center text-3xl font-semibold text-[#1f2d4a]">Convierte vídeos de tus plataformas favoritas</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <div key={p.slug} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full" style={{ background: p.color }} aria-hidden="true" />
                <h3 className="m-0 text-base font-semibold text-slate-900">{p.name}</h3>
              </div>
              <div className="mt-4 flex gap-2">
                <Link href={landingHref(p.slug, "mp3")} className="flex-1 rounded bg-[#eaf7ee] px-3 py-2 text-center text-sm font-semibold text-[#139b45] hover:bg-[#139b45] hover:text-white">
                  a MP3
                </Link>
                <Link href={landingHref(p.slug, "mp4")} className="flex-1 rounded bg-[#eceefe] px-3 py-2 text-center text-sm font-semibold text-[#5a62e6] hover:bg-[#6e75f0] hover:text-white">
                  a MP4
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq({ items = FAQ_ITEMS }: { items?: { q: string; a: string }[] }) {
  return (
    <section id="faq" className="mx-auto max-w-[860px] scroll-mt-20 px-4 py-16">
      <h2 className="m-0 text-center text-3xl font-semibold text-[#1f2d4a]">Preguntas frecuentes</h2>
      <div className="mt-8 space-y-3">
        {items.map((f) => (
          <details key={f.q} className="group rounded-xl border border-slate-200 bg-white px-5 py-4 open:shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium text-slate-900 [&::-webkit-details-marker]:hidden">
              {f.q}
              <svg className="shrink-0 text-slate-400 transition-transform group-open:rotate-180" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>
            <p className="m-0 mt-3 text-[15px] leading-relaxed text-slate-600">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="bg-[#6e75f0] px-4 py-14 text-center text-white">
      <h2 className="m-0 text-3xl font-semibold">Convierte tus enlaces a MP3 sin límites</h2>
      <p className="mx-auto mb-0 mt-3 max-w-[560px] text-[16px] text-white/90">
        Sin registro, sin instalar nada. Pega un enlace y descarga tu audio en segundos.
      </p>
      <Link
        href="/#convertidor"
        className="mt-6 inline-block rounded bg-[#ffc533] px-8 py-3 text-[16px] font-semibold tracking-wide text-[#1f2d4a] shadow-[0_2px_0_#d9a21a] hover:bg-[#ffcf55]"
      >
        Empezar ahora
      </Link>
    </section>
  );
}
