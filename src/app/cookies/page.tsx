import type { Metadata } from "next";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Política de cookies",
  description: "Qué cookies utiliza FreesConverts y cómo puedes gestionarlas.",
  alternates: { canonical: "/cookies" },
};

export default function CookiesPage() {
  return (
    <PageShell title="Política de cookies" intro="Última actualización: 2026. Aquí te explicamos qué son las cookies y cuáles utilizamos.">
      <h2>¿Qué son las cookies?</h2>
      <p>Son pequeños archivos que se guardan en tu navegador cuando visitas una web y permiten recordar información sobre tu visita.</p>

      <h2>Cookies que utilizamos</h2>
      <ul>
        <li>
          <strong>fc_uid</strong> (propia, necesaria, 1 año): identificador anónimo para aplicar el límite diario de conversión a MP4.
        </li>
        <li>
          <strong>fc_consent</strong> (propia, almacenamiento local, necesaria): guarda tu elección sobre el aviso de cookies.
        </li>
        <li>
          <strong>Cookies de Google AdSense / DoubleClick</strong> (terceros, publicidad): sirven para mostrar anuncios y medir su rendimiento. Pueden ser
          personalizadas o no, según tu elección.
        </li>
      </ul>

      <h2>Cómo gestionar tu consentimiento</h2>
      <p>
        Al entrar por primera vez puedes elegir «Aceptar todas» o «Solo necesarias» (con anuncios no personalizados). Para cambiar tu decisión, borra los datos
        del sitio en tu navegador y volverá a aparecer el aviso.
      </p>
      <p>
        También puedes bloquear o eliminar cookies desde la configuración de tu navegador, y gestionar la publicidad personalizada de Google en{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
          adssettings.google.com
        </a>
        . Ten en cuenta que, si bloqueas las cookies necesarias, el límite diario y otras funciones podrían no funcionar correctamente.
      </p>

      <h2>Más información</h2>
      <p>
        Consulta cómo Google utiliza los datos de sitios que usan sus servicios en{" "}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
          policies.google.com/technologies/partner-sites
        </a>
        .
      </p>
    </PageShell>
  );
}
