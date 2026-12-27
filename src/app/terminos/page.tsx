import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Términos de uso",
  description: "Condiciones de uso del servicio FreesConverts: uso permitido, límites y responsabilidades.",
  alternates: { canonical: "/terminos" },
};

export default function TermsPage() {
  return (
    <PageShell title="Términos de uso" intro="Última actualización: 2026. Al utilizar FreesConverts aceptas estas condiciones.">
      <h2>1. El servicio</h2>
      <p>
        FreesConverts es una herramienta online que permite convertir a MP3 o MP4 contenido de audio y vídeo accesible públicamente a través de un enlace. El
        servicio se ofrece de forma gratuita y «tal cual», sin garantías de disponibilidad continua.
      </p>

      <h2>2. Uso permitido</h2>
      <p>Solo puedes utilizar el servicio con contenido que:</p>
      <ul>
        <li>sea de tu propiedad,</li>
        <li>esté en el dominio público o bajo una licencia que permita su descarga, o</li>
        <li>cuente con la autorización expresa del titular de los derechos.</li>
      </ul>
      <p>
        Es tu responsabilidad comprobar que tienes derecho a descargar y utilizar el contenido, así como cumplir con las condiciones de la plataforma de origen
        y con la legislación aplicable.
      </p>

      <h2>3. Usos prohibidos</h2>
      <ul>
        <li>Infringir derechos de autor, marcas u otros derechos de terceros.</li>
        <li>Descargar contenido ilegal, ofensivo, que vulnere la intimidad o que involucre a menores.</li>
        <li>Intentar sobrecargar, atacar o eludir los límites técnicos del servicio, o automatizar su uso de forma masiva.</li>
        <li>Revender o redistribuir el servicio sin autorización.</li>
      </ul>

      <h2>4. Límites de uso</h2>
      <p>
        Cada usuario puede realizar <strong>1 conversión a MP4 cada 24 horas</strong>. Las conversiones a MP3 no tienen límite diario, aunque nos reservamos el
        derecho de aplicar restricciones razonables para proteger el servicio. También pueden aplicarse límites de duración (3 horas) y de tamaño (500 MB).
      </p>

      <h2>5. Propiedad intelectual</h2>
      <p>
        El diseño, el código y la marca FreesConverts pertenecen a su titular. El contenido que conviertes pertenece a sus respectivos titulares; FreesConverts no
        reclama ningún derecho sobre él. Si crees que se está usando el servicio para infringir tus derechos, consulta nuestra página de{" "}
        <Link href="/derechos-de-autor">derechos de autor</Link>.
      </p>

      <h2>6. Exclusión de responsabilidad</h2>
      <p>
        No somos responsables del uso que los usuarios hagan de los archivos obtenidos, ni de los daños derivados de la interrupción del servicio, errores o
        indisponibilidad de las plataformas de origen. Los enlaces a webs de terceros se facilitan solo a título informativo.
      </p>

      <h2>7. Publicidad</h2>
      <p>El servicio se financia con publicidad de terceros (Google AdSense). Los anuncios están claramente identificados como tales y no forman parte del servicio de conversión.</p>

      <h2>8. Modificaciones y suspensión</h2>
      <p>Podemos modificar estos términos o suspender el acceso a usuarios que los incumplan. Los cambios se publicarán en esta página.</p>

      <h2>9. Legislación aplicable</h2>
      <p>Estos términos se rigen por la legislación española. Para cualquier controversia, las partes se someten a los juzgados y tribunales que correspondan conforme a la ley.</p>
    </PageShell>
  );
}
