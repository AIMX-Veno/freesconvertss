import { and, asc, eq, gt, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { conversions } from "@/db/schema";

export const MP4_DAILY_LIMIT = Math.max(1, Number(process.env.MP4_DAILY_LIMIT) || 1);
export const WINDOW_MS = 24 * 60 * 60 * 1000;

type Executor = Pick<typeof db, "select">;

export type Mp4Usage = {
  limit: number;
  used: number;
  remaining: number;
  blocked: boolean;
  resetAt: string | null;
};

/** Cuenta las conversiones MP4 de las últimas 24 h del usuario (cookie anónima o misma IP). */
export async function getMp4Usage(uid: string, ipHash: string, ex: Executor = db): Promise<Mp4Usage> {
  const since = new Date(Date.now() - WINDOW_MS);
  const rows = await ex
    .select({ createdAt: conversions.createdAt })
    .from(conversions)
    .where(
      and(
        eq(conversions.format, "mp4"),
        inArray(conversions.status, ["processing", "done"]),
        gt(conversions.createdAt, since),
        or(eq(conversions.uid, uid), eq(conversions.ipHash, ipHash)),
      ),
    )
    .orderBy(asc(conversions.createdAt));

  const used = rows.length;
  const blocked = used >= MP4_DAILY_LIMIT;
  const resetAt = blocked ? new Date(rows[used - MP4_DAILY_LIMIT].createdAt.getTime() + WINDOW_MS).toISOString() : null;
  return { limit: MP4_DAILY_LIMIT, used, remaining: Math.max(0, MP4_DAILY_LIMIT - used), blocked, resetAt };
}
