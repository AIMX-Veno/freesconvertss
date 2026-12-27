import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { CONTACT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Derechos de autor y retirada de contenido",
  description: "Política de derechos de autor de FreesConverts y cómo solicitar la retirada de contenido.",
  alternates: { canonical: "/derechos-de-autor" },
};

export default function CopyrightPage() {
  return (
    <PageShell
      title="Derechos de autor"
      intro="FreesConverts respeta la propiedad intelectual y espera que sus usuarios hagan lo mismo."
    >
      <h2>Uso responsable</h2>
      <p>
        El servicio está pensado para convertir contenido propio, de dominio público o para el que cuentes con permiso. No está permitido utilizarlo para
        infringir derechos de autor. Consulta nuestros <Link href="/terminos">términos de uso</Link>.
      </p>

      <h2>Cómo solicitar la retirada de contenido</h2>
      <p>
        Si eres titular de derechos (o su representante) y consideras que algún contenido se está utilizando a través de FreesConverts sin autorización,
        escríbenos a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> o usa el <Link href="/contacto">formulario de contacto</Link> e incluye:
      </p>
      <ul>
        <li>Tu nombre y datos de contacto.</li>
        <li>La descripción de la obra protegida y una prueba de tu titularidad.</li>
        <li>La dirección (URL) del contenido concreto que quieres que bloqueemos.</li>
        <li>Una declaración de buena fe de que el uso no está autorizado por el titular, la ley o sus representantes.</li>
        <li>Una declaración de que la información facilitada es exacta y de que actúas en nombre del titular.</li>
      </ul>

      <h2>Qué haremos</h2>
      <p>Revisaremos cada solicitud y, cuando proceda, bloquearemos el enlace afectado y eliminaremos los archivos temporales relacionados lo antes posible.</p>

      <h2>Reincidencia</h2>
      <p>Podemos restringir el acceso al servicio a los usuarios que infrinjan reiteradamente los derechos de autor de terceros.</p>
    </PageShell>
  );
}
