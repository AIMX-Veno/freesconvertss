import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CookieBanner } from "@/components/CookieBanner";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ADSENSE_CLIENT, SITE_NAME, SITE_URL } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FreesConverts - Convertidor de vídeo a MP3 y MP4 online gratis",
    template: "%s | FreesConverts",
  },
  description:
    "Convierte enlaces de YouTube, TikTok, Instagram, X y miles de webs a MP3 o MP4 online, gratis y sin registro. MP3 ilimitado y 1 conversión MP4 al día.",
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "es_ES",
    title: "FreesConverts - Convertidor de vídeo a MP3 y MP4 online gratis",
    description: "Pega cualquier enlace de vídeo y descárgalo en MP3 o MP4. Rápido, gratis y sin registro.",
    url: SITE_URL,
  },
  twitter: { card: "summary", title: "FreesConverts", description: "Convierte cualquier enlace de vídeo a MP3 o MP4." },
  other: ADSENSE_CLIENT ? { "google-adsense-account": ADSENSE_CLIENT } : undefined,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#139b45",
};

const consentScript = `try{if(localStorage.getItem('fc_consent')==='necessary'){(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1}}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <script dangerouslySetInnerHTML={{ __html: consentScript }} />
        {ADSENSE_CLIENT && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="min-h-screen bg-white text-[#1f2d4a] antialiased">
        <Header />
        <main>{children}</main>
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
