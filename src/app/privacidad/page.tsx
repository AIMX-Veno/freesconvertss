import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/PageShell";
import { CONTACT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description: "Cómo FreesConverts trata tus datos personales, las cookies y la publicidad de Google AdSense.",
  alternates: { canonical: "/privacidad" },
};

export default function PrivacyPage() {
  return (
    <PageShell title="Política de privacidad" intro="Última actualización: 2026. En FreesConverts nos tomamos tu privacidad en serio. Esta página explica qué datos tratamos y por qué.">
      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable del sitio web freesconverts.com (en adelante, «FreesConverts») es su titular. Puedes contactar con nosotros en{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> o a través de la <Link href="/contacto">página de contacto</Link>.
      </p>

      <h2>2. Datos que tratamos</h2>
      <ul>
        <li>
          <strong>Enlaces que conviertes:</strong> la dirección URL, el formato elegido y la fecha de la conversión, necesarios para prestar el servicio.
        </li>
        <li>
          <strong>Identificador anónimo (cookie «fc_uid»):</strong> un código aleatorio que guardamos en tu navegador para aplicar el límite diario de
          conversión a MP4. No contiene datos personales.
        </li>
        <li>
          <strong>Dirección IP (con hash):</strong> almacenamos únicamente una huella irreversible (hash) de tu IP para evitar abusos y aplicar el límite diario.
          No guardamos tu IP en claro.
        </li>
        <li>
          <strong>Mensajes de contacto:</strong> si nos escribes, guardamos tu nombre, correo y mensaje para poder responderte.
        </li>
        <li>
          <strong>Datos técnicos de navegación</strong> tratados por nuestro proveedor de alojamiento (registros del servidor) por motivos de seguridad.
        </li>
      </ul>

      <h2>3. Archivos convertidos</h2>
      <p>Los archivos generados se almacenan temporalmente en nuestros servidores y se eliminan automáticamente transcurrida aproximadamente 1 hora. No los revisamos ni los compartimos con terceros.</p>

      <h2>4. Finalidad y base legal</h2>
      <ul>
        <li>Prestar el servicio de conversión que solicitas (ejecución del servicio).</li>
        <li>Aplicar el límite diario y prevenir el abuso (interés legítimo).</li>
        <li>Responder a tus consultas (consentimiento / interés legítimo).</li>
        <li>Mostrar publicidad (consentimiento, a través del aviso de cookies).</li>
      </ul>

      <h2>5. Publicidad de Google AdSense</h2>
      <p>
        Este sitio utiliza Google AdSense para mostrar anuncios. Google, como proveedor externo, utiliza cookies (incluida la cookie DoubleClick) para
        publicar anuncios basados en tus visitas a este y otros sitios web. Puedes inhabilitar la publicidad personalizada en{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
          Configuración de anuncios de Google
        </a>{" "}
        y obtener más información sobre cómo Google usa los datos en{" "}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/partner-sites
        </a>
        . Si eliges «Solo necesarias» en nuestro aviso de cookies, solicitaremos anuncios no personalizados.
      </p>

      <h2>6. Cookies</h2>
      <p>
        Puedes consultar el detalle de las cookies que usamos en nuestra <Link href="/cookies">política de cookies</Link>.
      </p>

      <h2>7. Conservación de los datos</h2>
      <p>
        Los registros de conversión se conservan el tiempo mínimo necesario para aplicar el límite diario y para fines de seguridad. Los mensajes de contacto
        se conservan mientras sea necesario para atender tu solicitud.
      </p>

      <h2>8. Tus derechos</h2>
      <p>
        Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiéndonos a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. También tienes derecho a presentar una reclamación ante la autoridad de protección de datos
        de tu país (en España, la Agencia Española de Protección de Datos).
      </p>

      <h2>9. Menores</h2>
      <p>El servicio no está dirigido a menores de 14 años. Si crees que un menor nos ha facilitado datos, contacta con nosotros para eliminarlos.</p>

      <h2>10. Cambios en esta política</h2>
      <p>Podemos actualizar esta política para reflejar cambios legales o del servicio. La versión vigente siempre estará disponible en esta página.</p>
    </PageShell>
  );
}
