import Link from "next/link";
import { redirect } from "next/navigation";
import CompleteButton from "@/components/CompleteButton";
import ProgressChart from "@/components/ProgressChart";
import { getCurrentClient, getProgramFull, getPrograms } from "@/lib/data";
import {
  AGE_GROUPS,
  MAX_SESSIONS,
  TRACKS,
  computeProgress,
  formatDate,
  severityLabel,
  type AgeGroup,
  type Track,
} from "@/lib/measure";
import { STAGE_COLORS, getPlans } from "@/lib/sessions-content";

export const dynamic = "force-dynamic";

export default async function PanelPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const client = await getCurrentClient();
  if (!client) redirect("/baslangic");
  const programs = await getPrograms(client.id);
  if (programs.length === 0) redirect("/proqram/yeni");

  const sp = await searchParams;
  const selectedId =
    programs.find((p) => String(p.id) === sp.p)?.id ?? programs.find((p) => p.status === "active")?.id ?? programs[programs.length - 1].id;
  const full = (await getProgramFull(client.id, selectedId))!;
  const { program, sessions } = full;
  const track = program.track as Track;
  const prog = computeProgress(program.baselineIndex, sessions);
  const plans = getPlans(track);
  const sev = severityLabel(prog.currentIndex);
  const done = new Map(sessions.map((s) => [s.number, s]));
  const isActive = program.status === "active";
  const shown = isActive ? (prog.totalPlanned === MAX_SESSIONS ? MAX_SESSIONS : 16) : sessions.length;
  const canAddMore = (["trauma", "alcohol", "smoking"] as Track[]).some(
    (t) => !programs.some((p) => p.track === t && p.status === "active") && (t === "trauma" || client.age >= 13),
  );

  const ringR = 54;
  const circ = 2 * Math.PI * ringR;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">
            {AGE_GROUPS[client.ageGroup as AgeGroup].emoji} {AGE_GROUPS[client.ageGroup as AgeGroup].label} · {client.age} yaş
          </p>
          <h1 className="text-3xl font-bold">Salam, {client.name} 👋</h1>
        </div>
        {canAddMore && (
          <Link href="/proqram/yeni" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-teal-700 ring-1 ring-teal-300 hover:bg-teal-50">
            + Yeni proqram əlavə et
          </Link>
        )}
      </div>

      {programs.length > 1 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {programs.map((p) => (
            <Link
              key={p.id}
              href={`/panel?p=${p.id}`}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                p.id === program.id ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"
              }`}
            >
              {TRACKS[p.track as Track].emoji} {TRACKS[p.track as Track].short}
              {p.status === "completed" && " ✓"}
            </Link>
          ))}
        </div>
      )}

      {/* Başlıq kartı */}
      <section className={`mt-6 rounded-3xl bg-gradient-to-br ${TRACKS[track].color} p-6 text-white shadow-xl sm:p-8`}>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-md">
            <p className="text-sm text-white/80">{TRACKS[track].emoji} Aktiv proqram</p>
            <h2 className="mt-1 text-2xl font-bold">{TRACKS[track].name}</h2>
            <p className="mt-2 text-sm text-white/85">
              {program.focus ? `Fokus: ${program.focus}. ` : ""}
              {program.screeningLabel ? `${program.screeningLabel}. ` : ""}
              Başlanğıc: {formatDate(program.createdAt)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white/20 px-3 py-1">
                Seans: {prog.completed}/{isActive ? prog.totalPlanned : sessions.length}
              </span>
              <span className="rounded-full bg-white/20 px-3 py-1">İlkin indeks: {program.baselineIndex}%</span>
              <span className="rounded-full bg-white/20 px-3 py-1">
                Hazırkı: {prog.currentIndex}% · {sev.label}
              </span>
            </div>
          </div>
          <div className="relative grid h-36 w-36 place-items-center">
            <svg viewBox="0 0 128 128" className="absolute inset-0 -rotate-90">
              <circle cx="64" cy="64" r={ringR} stroke="rgba(255,255,255,0.25)" strokeWidth="10" fill="none" />
              <circle
                cx="64"
                cy="64"
                r={ringR}
                stroke="#fff"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={circ * (1 - prog.reduction / 100)}
              />
            </svg>
            <div className="text-center">
              <p className="text-3xl font-bold">{prog.reduction}%</p>
              <p className="text-[11px] text-white/80">azalma</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mesaj və bitirmə */}
      {isActive ? (
        <section className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-700">{prog.message}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {prog.nextNumber && (
              <Link
                href={`/seans/${program.id}/${prog.nextNumber}`}
                className="rounded-full bg-teal-600 px-7 py-3 font-semibold text-white shadow-lg hover:bg-teal-700"
              >
                ▶ Seans {prog.nextNumber}-i başlat (50 dəq)
              </Link>
            )}
            {prog.canFinishEarly && <CompleteButton programId={program.id} label="✓ Proqramı erkən yekunlaşdır" />}
            {prog.canFinishPlanned && <CompleteButton programId={program.id} label="✓ Proqramı yekunlaşdır" />}
          </div>
          <p className="mt-3 text-xs text-slate-500">Tövsiyə: seanslar arasında ən azı 1 gün, ideal olaraq həftədə 2–3 seans.</p>
        </section>
      ) : (
        <section className="mt-6 rounded-2xl bg-emerald-50 p-5 text-emerald-900 ring-1 ring-emerald-200">
          <p className="font-semibold">
            ✅ Proqram tamamlandı ({formatDate(program.completedAt)}) —{" "}
            {program.completionType === "early" ? "erkən yekunlaşdırıldı" : program.completionType === "extended" ? "uzadılmış formatda" : "planlı şəkildə"}.
          </p>
          <Link href={`/hesabat/${program.id}`} className="mt-3 inline-block rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white">
            Yekun hesabata bax
          </Link>
        </section>
      )}

      {/* Qrafik */}
      <section className="mt-6 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Narahatlıq indeksi qrafiki</h3>
          <Link href={`/hesabat/${program.id}`} className="text-sm font-medium text-teal-700 hover:underline">
            Hesabat →
          </Link>
        </div>
        <ProgressChart baseline={program.baselineIndex} sessions={sessions} total={isActive ? prog.totalPlanned : Math.max(sessions.length, 4)} />
      </section>

      {/* Seanslar */}
      <section className="mt-6">
        <h3 className="mb-3 text-lg font-semibold">Seanslar</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {plans.slice(0, Math.max(shown, 1)).map((pl) => {
            const s = done.get(pl.n);
            const isNext = isActive && prog.nextNumber === pl.n;
            const locked = !s && !isNext;
            return (
              <div
                key={pl.n}
                className={`rounded-2xl p-4 ring-1 ${
                  s ? "bg-white ring-emerald-200" : isNext ? "bg-teal-50 ring-2 ring-teal-400" : "bg-slate-50 opacity-70 ring-slate-200"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
                        s ? "bg-emerald-500 text-white" : isNext ? "bg-teal-600 text-white" : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {s ? "✓" : pl.n}
                    </span>
                    <div>
                      <p className="font-semibold leading-snug text-slate-900">{pl.title}</p>
                      <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${STAGE_COLORS[pl.stage]}`}>{pl.stage}</span>
                    </div>
                  </div>
                  {locked && <span className="text-slate-400">🔒</span>}
                </div>
                {s && (
                  <p className="mt-3 text-sm text-slate-600">
                    İndeks: <b>{s.indexBefore}%</b> → <b className="text-emerald-700">{s.indexAfter}%</b> · SUDS {s.sudsBefore}→{s.sudsAfter}
                  </p>
                )}
                {isNext && (
                  <Link href={`/seans/${program.id}/${pl.n}`} className="mt-3 inline-block rounded-full bg-teal-600 px-5 py-2 text-sm font-semibold text-white">
                    Başla →
                  </Link>
                )}
                {!s && !isNext && <p className="mt-2 text-xs text-slate-500">{pl.goal}</p>}
              </div>
            );
          })}
        </div>
        {isActive && prog.totalPlanned === 16 && (
          <p className="mt-3 text-xs text-slate-500">
            17–20-ci seanslar yalnız 16-cı seansda nəticə kifayət qədər möhkəm olmadıqda (azalma &lt;70%) avtomatik açılır.
          </p>
        )}
      </section>
    </main>
  );
}
