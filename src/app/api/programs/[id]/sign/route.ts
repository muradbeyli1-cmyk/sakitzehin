import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { programs } from "@/db/schema";
import { getCurrentClient, getProgramFull } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const client = await getCurrentClient();
  if (!client) return NextResponse.json({ error: "Giriş tələb olunur" }, { status: 401 });
  const { id } = await ctx.params;
  const full = await getProgramFull(client.id, Number(id));
  if (!full) return NextResponse.json({ error: "Tapılmadı" }, { status: 404 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim().slice(0, 100);
  const license = String(body?.license ?? "").trim().slice(0, 60);
  const comment = String(body?.comment ?? "").trim().slice(0, 3000);
  const signature = String(body?.signature ?? "");
  if (!name || !signature.startsWith("data:image/png;base64,") || signature.length > 600_000) {
    return NextResponse.json({ error: "Psixoloqun adı və imzası tələb olunur" }, { status: 400 });
  }

  await db
    .update(programs)
    .set({
      psychologistName: name,
      psychologistLicense: license || null,
      psychologistComment: comment || null,
      signatureData: signature,
      signedAt: new Date(),
    })
    .where(eq(programs.id, full.program.id));
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const client = await getCurrentClient();
  if (!client) return NextResponse.json({ error: "Giriş tələb olunur" }, { status: 401 });
  const { id } = await ctx.params;
  const full = await getProgramFull(client.id, Number(id));
  if (!full) return NextResponse.json({ error: "Tapılmadı" }, { status: 404 });
  await db
    .update(programs)
    .set({ signatureData: null, signedAt: null })
    .where(eq(programs.id, full.program.id));
  return NextResponse.json({ ok: true });
}
