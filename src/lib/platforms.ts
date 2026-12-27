import type { Format } from "./config";

export type Platform = {
  slug: string;
  name: string;
  short: string;
  color: string;
  blurb: string;
  tips: string[];
  example: string;
};

export const PLATFORMS: Platform[] = [
  {
    slug: "video",
    name: "Cualquier enlace",
    short: "Cualquier vídeo",
    color: "#139b45",
    blurb:
      "Pega el enlace de cualquier página que contenga un vídeo o audio público y conviértelo a MP3 o MP4. Funcionamos con miles de webs: redes sociales, plataformas de vídeo, medios de comunicación y mucho más.",
    tips: [
      "Copia la dirección completa de la página (empieza por https://).",
      "El contenido debe ser público: no podemos acceder a vídeos privados ni que requieran iniciar sesión.",
      "Si la web no es compatible te lo indicaremos al instante, sin gastar tu conversión diaria de MP4.",
    ],
    example: "https://sitio.com/video/123",
  },
  {
    slug: "youtube",
    name: "YouTube",
    short: "YouTube",
    color: "#ff0000",
    blurb:
      "Convierte vídeos de YouTube, YouTube Shorts y música a MP3 o MP4 desde el navegador, sin instalar nada y sin registrarte.",
    tips: [
      "Sirve el enlace del navegador (youtube.com/watch?v=...), el enlace corto (youtu.be/...) y los Shorts.",
      "Si el enlace pertenece a una lista de reproducción, convertiremos solo el vídeo indicado.",
      "Para música y podcasts recomendamos MP3 a 192 kbps: buena calidad y poco peso.",
    ],
    example: "https://www.youtube.com/watch?v=...",
  },
  {
    slug: "tiktok",
    name: "TikTok",
    short: "TikTok",
    color: "#010101",
    blurb:
      "Guarda vídeos de TikTok en MP4 o extrae el sonido en MP3. Pega el enlace del vídeo y listo.",
    tips: [
      "En la app pulsa Compartir y después Copiar enlace.",
      "Funcionan los enlaces cortos (vm.tiktok.com) y los enlaces completos con nombre de usuario.",
      "Para quedarte solo con la canción o el audio de un vídeo, elige MP3.",
    ],
    example: "https://www.tiktok.com/@usuario/video/...",
  },
  {
    slug: "instagram",
    name: "Instagram",
    short: "Instagram",
    color: "#e1306c",
    blurb:
      "Convierte Reels y vídeos públicos de Instagram a MP4 o MP3 de forma rápida y gratuita.",
    tips: [
      "Abre el Reel o la publicación, pulsa Compartir y copia el enlace.",
      "Solo se pueden convertir publicaciones de cuentas públicas.",
      "Si Instagram pide iniciar sesión para ver el contenido, no podremos procesarlo.",
    ],
    example: "https://www.instagram.com/reel/...",
  },
  {
    slug: "twitter",
    name: "X (Twitter)",
    short: "X (Twitter)",
    color: "#111111",
    blurb:
      "Descarga los vídeos de publicaciones de X (antes Twitter) en MP4 o extrae su audio en MP3.",
    tips: [
      "Pulsa el icono de compartir de la publicación y elige Copiar enlace.",
      "Valen los enlaces de x.com y de twitter.com.",
      "La publicación debe contener un vídeo o GIF y ser pública.",
    ],
    example: "https://x.com/usuario/status/...",
  },
  {
    slug: "facebook",
    name: "Facebook",
    short: "Facebook",
    color: "#1877f2",
    blurb:
      "Convierte vídeos públicos de Facebook y Facebook Watch a MP4 o a MP3 en unos segundos.",
    tips: [
      "Copia el enlace desde el menú Compartir del vídeo.",
      "Los vídeos de grupos privados o con privacidad limitada no se pueden procesar.",
      "También funcionan los Reels públicos de Facebook.",
    ],
    example: "https://www.facebook.com/watch/?v=...",
  },
  {
    slug: "vimeo",
    name: "Vimeo",
    short: "Vimeo",
    color: "#1ab7ea",
    blurb:
      "Pasa vídeos públicos de Vimeo a MP4 o a MP3 con un solo clic y sin marcas de agua.",
    tips: [
      "Usa la dirección de la página del vídeo (vimeo.com/123456789).",
      "Los vídeos protegidos con contraseña o solo para suscriptores no son compatibles.",
      "Para entrevistas, charlas o música en directo, MP3 es la opción más ligera.",
    ],
    example: "https://vimeo.com/123456789",
  },
  {
    slug: "reddit",
    name: "Reddit",
    short: "Reddit",
    color: "#ff4500",
    blurb:
      "Guarda los vídeos de las publicaciones de Reddit con sonido, en MP4 o MP3.",
    tips: [
      "Copia el enlace de la publicación (reddit.com/r/.../comments/...).",
      "Reddit separa el audio y el vídeo; nosotros los unimos automáticamente.",
      "La publicación debe ser de una comunidad pública.",
    ],
    example: "https://www.reddit.com/r/.../comments/...",
  },
];

export function getPlatform(slug: string) {
  return PLATFORMS.find((p) => p.slug === slug);
}

export function parseLandingSlug(slug: string): { platform: Platform; format: Format } | null {
  const m = /^([a-z0-9]+)-a-(mp3|mp4)$/.exec(slug);
  if (!m) return null;
  const platform = getPlatform(m[1]);
  if (!platform) return null;
  return { platform, format: m[2] as Format };
}

export function landingSlug(platform: string, format: Format) {
  return `${platform}-a-${format}`;
}

export function landingHref(platform: string, format: Format) {
  return `/convertir/${landingSlug(platform, format)}`;
}
