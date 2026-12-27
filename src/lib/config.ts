export const SITE_NAME = "FreesConverts";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://freesconverts.com").replace(/\/$/, "");
export const CONTACT_EMAIL = "contacto@freesconverts.com";

export const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "";
export const ADSENSE_SLOT_CONTENT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT || "";
export const ADSENSE_SLOT_FOOTER = process.env.NEXT_PUBLIC_ADSENSE_SLOT_FOOTER || "";

export const MP4_QUALITIES = ["360", "480", "720", "1080"] as const;
export const MP3_QUALITIES = ["128", "192", "320"] as const;
export type Format = "mp3" | "mp4";

export const MAX_DURATION_SECONDS = 3 * 60 * 60; // 3 horas
