import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { PageShell } from "@/components/PageShell";
import { CONTACT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Contacta con FreesConverts para dudas, sugerencias, errores o solicitudes de retirada de contenido.",
  alternates: { canonical: "/contacto" },
};

export default function ContactPage() {
  return (
    <PageShell title="Contacto" intro="¿Tienes una duda, una sugerencia o has encontrado un error? Escríbenos y te responderemos lo antes posible.">
      <p>
        También puedes escribirnos directamente a <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
      <ContactForm />
    </PageShell>
  );
}
