import { NextResponse } from "next/server";
import { db } from "@/db";
import { sessions } from "@/db/schema";
import { distressIndex, MAX_SESSIONS, SCALE_ITEMS, scalePercent, type Track } from "@/lib/measure";
import { getCurrentClient, getProgramFull } from "@/lib/data";

export const dynamic = "force-dynamic";

function validAnswers(a: unknown, len: number): a is number[] {
  return Array.isArray(a) && a.length === len && a.every((n) => Number.isInteger(n) && n >= 0 && n <= 4);
}

export async function POST(req: Request) {
  const client = await getCurrentClient();
  if (!client) return NextResponse.json({ error: "Giriş tələb olunur" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Yanlış sorğu" }, { status: 400 });

  const full = await getProgramFull(client.id, Number(body.programId));
  if (!full) return NextResponse.json({ error: "Proqram tapılmadı" }, { status: 404 });
  const { program, sessions: done } = full;
  if (program.status !== "active") return NextResponse.json({ error: "Proqram tamamlanıb" }, { status: 400 });

  const number = Number(body.number);
  if (number !== done.length + 1 || number > MAX_SESSIONS) {
    return NextResponse.json({ error: "Seans növbəsi düzgün deyil" }, { status: 400 });
  }

  const len = SCALE_ITEMS[program.track as Track].length;
  if (!validAnswers(body.answersBefore, len) || !validAnswers(body.answersAfter, len)) {
    return NextResponse.json({ error: "Ölçmə tam deyil" }, { status: 400 });
  }
  const sudsBefore = Number(body.sudsBefore);
  const sudsAfter = Number(body.sudsAfter);
  if ([sudsBefore, sudsAfter].some((n) => !Number.isInteger(n) || n < 0 || n > 10)) {
    return NextResponse.json({ error: "SUDS yanlışdır" }, { status: 400 });
  }
  const voc = body.voc == null ? null : Math.min(7, Math.max(1, Number(body.voc)));

  const scaleBefore = scalePercent(body.answersBefore);
  const scaleAfter = scalePercent(body.answersAfter);

  await db.insert(sessions).values({
    programId: program.id,
    number,
    sudsBefore,
    sudsAfter,
    scaleBefore,
    scaleAfter,
    indexBefore: distressIndex(scaleBefore, sudsBefore),
    indexAfter: distressIndex(scaleAfter, sudsAfter),
    vocAfter: voc,
    tasksDone: Array.isArray(body.tasksDone) ? body.tasksDone.map(String).slice(0, 20) : [],
    note: body.note ? String(body.note).slice(0, 1000) : null,
    durationSec: Math.max(0, Math.min(60 * 180, Number(body.durationSec) || 0)),
  });

  return NextResponse.json({ ok: true });
}
