import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { PLATFORMS, landingSlug } from "@/lib/platforms";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const fixed = ["", "/sobre-nosotros", "/contacto", "/privacidad", "/terminos", "/cookies", "/derechos-de-autor"];
  const landings = PLATFORMS.flatMap((p) => (["mp3", "mp4"] as const).map((f) => `/convertir/${landingSlug(p.slug, f)}`));
  return [...fixed, ...landings].map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/convertir") ? 0.8 : 0.4,
  }));
}
