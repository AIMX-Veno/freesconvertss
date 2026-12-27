import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export const UID_COOKIE = "fc_uid";

export type Identity = { uid: string; ipHash: string; isNew: boolean; secure: boolean };

export function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || req.headers.get("cf-connecting-ip") || "unknown";
}

export function getIdentity(req: NextRequest): Identity {
  const existing = req.cookies.get(UID_COOKIE)?.value;
  const valid = existing && /^[a-f0-9-]{32,40}$/i.test(existing);
  const uid = valid ? existing : crypto.randomUUID();
  const salt = process.env.IP_HASH_SALT || "freesconverts-salt";
  const ipHash = crypto.createHash("sha256").update(`${salt}:${getClientIp(req)}`).digest("hex").slice(0, 40);
  const secure = (req.headers.get("x-forwarded-proto") || req.nextUrl.protocol.replace(":", "")) === "https";
  return { uid, ipHash, isNew: !valid, secure };
}

/** Respuesta JSON que fija la cookie anónima del usuario si hace falta. */
export function json(data: unknown, identity: Identity, init?: ResponseInit) {
  const res = NextResponse.json(data, init);
  res.headers.set("Cache-Control", "no-store");
  if (identity.isNew) {
    res.cookies.set(UID_COOKIE, identity.uid, {
      httpOnly: true,
      sameSite: "lax",
      secure: identity.secure,
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}

const buckets = new Map<string, number[]>();

/** Límite de peticiones simple en memoria. Devuelve true si se permite. */
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    buckets.set(key, arr);
    return false;
  }
  arr.push(now);
  buckets.set(key, arr);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
  }
  return true;
}
