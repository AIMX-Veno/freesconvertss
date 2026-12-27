import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Sobre nosotros",
  description: "Conoce FreesConverts: un conversor gratuito de enlaces de vídeo a MP3 y MP4.",
  alternates: { canonical: "/sobre-nosotros" },
};

export default function AboutPage() {
  return (
    <PageShell title="Sobre nosotros" intro="FreesConverts nació con una idea simple: que convertir un enlace de vídeo a MP3 o MP4 sea rápido, gratuito y sin complicaciones.">
      <h2>Nuestra misión</h2>
      <p>
        Muchas herramientas de conversión obligan a registrarse, instalar programas o llenan la pantalla de ventanas emergentes. Nosotros queremos lo contrario:
        una página limpia donde pegas un enlace, eliges el formato y descargas tu archivo.
      </p>

      <h2>Qué hacemos</h2>
      <ul>
        <li>Convertimos enlaces de YouTube, TikTok, Instagram, X, Facebook, Vimeo, Reddit y miles de webs más a MP3 y MP4.</li>
        <li>Ofrecemos conversiones a MP3 sin límite y una conversión a MP4 cada 24 horas para mantener el servicio gratuito para todos.</li>
        <li>Eliminamos los archivos de nuestros servidores a la hora de ser creados.</li>
      </ul>

      <h2>Cómo nos financiamos</h2>
      <p>
        FreesConverts es gratuito gracias a la publicidad. Mostramos anuncios claramente señalizados y evitamos las ventanas emergentes o los avisos engañosos.
      </p>

      <h2>Uso responsable</h2>
      <p>
        Creemos en el respeto a los creadores. Te pedimos que uses el servicio solo con contenido propio, libre de derechos o con permiso. Más información en
        nuestra página de <Link href="/derechos-de-autor">derechos de autor</Link>.
      </p>

      <h2>Contacto</h2>
      <p>
        ¿Sugerencias, errores o dudas? Escríbenos desde la <Link href="/contacto">página de contacto</Link>.
      </p>
    </PageShell>
  );
}
