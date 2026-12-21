import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { cookies } from "next/headers";
import { db } from "@/db";
import { clients, programs } from "@/db/schema";
import { ageGroupOf, distressIndex, scalePercent, screeningResult, SCALE_ITEMS, type Track } from "@/lib/measure";
import { COOKIE_NAME, getCurrentClient, getPrograms } from "@/lib/data";

export const dynamic = "force-dynamic";

const TRACK_LIST: Track[] = ["trauma", "alcohol", "smoking"];

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Yanlış sorğu" }, { status: 400 });

  const track = body.track as Track;
  if (!TRACK_LIST.includes(track)) return NextResponse.json({ error: "Proqram seçilməyib" }, { status: 400 });

  const answers: number[] = Array.isArray(body.answers) ? body.answers.map((n: unknown) => Number(n)) : [];
  if (answers.length !== SCALE_ITEMS[track].length || answers.some((n) => !Number.isInteger(n) || n < 0 || n > 4)) {
    return NextResponse.json({ error: "Ölçmə tam doldurulmayıb" }, { status: 400 });
  }
  const suds = Number(body.suds);
  if (!Number.isInteger(suds) || suds < 0 || suds > 10) {
    return NextResponse.json({ error: "SUDS dəyəri yanlışdır" }, { status: 400 });
  }

  let client = await getCurrentClient();
  const store = await cookies();

  if (!client) {
    const name = String(body.name ?? "").trim().slice(0, 80);
    const age = Number(body.age);
    if (!name || !Number.isInteger(age) || age < 6 || age > 110) {
      return NextResponse.json({ error: "Ad və yaş düzgün daxil edilməlidir" }, { status: 400 });
    }
    const ageGroup = ageGroupOf(age);
    if (age < 18 && !String(body.guardianName ?? "").trim()) {
      return NextResponse.json({ error: "18 yaşdan kiçiklər üçün valideyn/qəyyum adı tələb olunur" }, { status: 400 });
    }
    const token = randomUUID();
    const [created] = await db
      .insert(clients)
      .values({
        token,
        name,
        age,
        ageGroup,
        guardianName: body.guardianName ? String(body.guardianName).trim().slice(0, 80) : null,
      })
      .returning();
    client = created;
    store.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }

  if (track !== "trauma" && client.age < 13) {
    return NextResponse.json({ error: "Asılılıq proqramları 13 yaşdan yuxarı üçündür" }, { status: 400 });
  }

  const existing = await getPrograms(client.id);
  if (existing.some((p) => p.track === track && p.status === "active")) {
    return NextResponse.json({ error: "Bu proqram artıq aktivdir" }, { status: 400 });
  }

  const screeningValues: Record<string, number> | null =
    body.screening && typeof body.screening === "object" ? (body.screening as Record<string, number>) : null;
  const sr = screeningValues ? screeningResult(track, screeningValues) : null;

  const scale = scalePercent(answers);
  const index = distressIndex(scale, suds);

  const [program] = await db
    .insert(programs)
    .values({
      clientId: client.id,
      track,
      focus: body.focus ? String(body.focus).trim().slice(0, 400) : null,
      negativeBelief: body.negativeBelief ? String(body.negativeBelief).trim().slice(0, 200) : null,
      positiveBelief: body.positiveBelief ? String(body.positiveBelief).trim().slice(0, 200) : null,
      baselineScale: scale,
      baselineSuds: suds,
      baselineIndex: index,
      baselineAnswers: answers,
      screening: screeningValues,
      screeningLabel: sr?.label ?? null,
    })
    .returning();

  return NextResponse.json({ programId: program.id });
}
