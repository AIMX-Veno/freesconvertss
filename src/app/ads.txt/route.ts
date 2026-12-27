import { ADSENSE_CLIENT } from "@/lib/config";

export const dynamic = "force-static";

// ads.txt requerido por Google AdSense. Se genera con NEXT_PUBLIC_ADSENSE_CLIENT (ca-pub-XXXXXXXXXXXXXXXX).
export function GET() {
  const pub = ADSENSE_CLIENT.replace(/^ca-/, "");
  const body = pub
    ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`
    : "# Configura NEXT_PUBLIC_ADSENSE_CLIENT para generar tu línea de ads.txt de Google AdSense.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
