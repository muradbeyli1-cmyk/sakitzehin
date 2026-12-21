import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { programs } from "@/db/schema";
import { computeProgress } from "@/lib/measure";
import { getCurrentClient, getProgramFull } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const client = await getCurrentClient();
  if (!client) return NextResponse.json({ error: "Giriş tələb olunur" }, { status: 401 });
  const { id } = await ctx.params;
  const full = await getProgramFull(client.id, Number(id));
  if (!full) return NextResponse.json({ error: "Tapılmadı" }, { status: 404 });

  const p = computeProgress(full.program.baselineIndex, full.sessions);
  let type: "early" | "planned" | "extended" | null = null;
  if (p.canFinishEarly) type = "early";
  else if (p.canFinishPlanned) type = p.completed > 16 ? "extended" : "planned";
  if (!type) return NextResponse.json({ error: "Proqramı hələ bitirmək olmaz" }, { status: 400 });

  await db
    .update(programs)
    .set({ status: "completed", completionType: type, completedAt: new Date() })
    .where(eq(programs.id, full.program.id));
  return NextResponse.json({ ok: true });
}
