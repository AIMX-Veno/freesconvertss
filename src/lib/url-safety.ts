import dns from "node:dns/promises";
import net from "node:net";

function isPrivateV4(ip: string) {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some((n) => Number.isNaN(n))) return true;
  const [a, b] = p;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19))
  );
}

function isPrivateIp(ip: string): boolean {
  const v = net.isIP(ip);
  if (v === 4) return isPrivateV4(ip);
  if (v === 6) {
    const l = ip.toLowerCase();
    if (l === "::" || l === "::1") return true;
    if (l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe8") || l.startsWith("fe9") || l.startsWith("fea") || l.startsWith("feb")) return true;
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(l);
    if (mapped) return isPrivateV4(mapped[1]);
    return false;
  }
  return true;
}

export type UrlCheck = { ok: true; url: string } | { ok: false; error: string };

/** Valida que sea una URL http(s) pública (evita SSRF hacia la red interna). */
export async function checkPublicUrl(raw: unknown): Promise<UrlCheck> {
  if (typeof raw !== "string") return { ok: false, error: "Introduce un enlace válido." };
  let input = raw.trim();
  if (!input || input.length > 2000) return { ok: false, error: "Introduce un enlace válido." };
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) input = `https://${input}`;

  let u: URL;
  try {
    u = new URL(input);
  } catch {
    return { ok: false, error: "El enlace no es válido. Comprueba que lo has copiado completo." };
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") {
    return { ok: false, error: "Solo se admiten enlaces http o https." };
  }
  if (u.username || u.password) return { ok: false, error: "El enlace no puede contener credenciales." };

  const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host || host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".localhost")) {
    return { ok: false, error: "Este enlace no es público." };
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) return { ok: false, error: "Este enlace no es público." };
  } else {
    if (!host.includes(".")) return { ok: false, error: "El enlace no es válido." };
    try {
      const addrs = await dns.lookup(host, { all: true });
      if (addrs.length === 0 || addrs.some((a) => isPrivateIp(a.address))) {
        return { ok: false, error: "Este enlace no es público." };
      }
    } catch {
      return { ok: false, error: "No hemos podido encontrar esa web. Revisa el enlace." };
    }
  }
  return { ok: true, url: u.toString() };
}
