import Link from "next/link";
import { notFound, redirect } from "next/navigation";
/* eslint-disable @next/next/no-img-element */
import ProgressChart from "@/components/ProgressChart";
import SignPanel, { PrintButton } from "@/components/SignPanel";
import { getCurrentClient, getProgramFull } from "@/lib/data";
import {
  AGE_GROUPS,
  TRACKS,
  computeProgress,
  formatDate,
  reductionPct,
  severityLabel,
  type AgeGroup,
  type Track,
} from "@/lib/measure";
import { STAGE_COLORS, getPlans, type SessionPlan } from "@/lib/sessions-content";

export const dynamic = "force-dynamic";

const STAGES: SessionPlan["stage"][] = ["Hazırlıq", "Xəritələmə", "Emal", "İnteqrasiya"];
const STAGE_DESC: Record<SessionPlan["stage"], string> = {
  Hazırlıq: "Təhlükəsizlik, resurslar və sakitləşmə bacarıqlarının qurulması",
  Xəritələmə: "Hədəflərin, inanc və tetikleyicilərin müəyyənləşdirilməsi",
  Emal: "BLS ilə yaddaşın desensitizasiyası və yenidən emalı",
  İnteqrasiya: "Gələcək şablonu, buraxma və nəticənin möhkəmləndirilməsi",
};

export default async function ReportPage({ params }: { params: Promise<{ programId: string }> }) {
  const client = await getCurrentClient();
  if (!client) redirect("/baslangic");
  const { programId } = await params;
  const full = await getProgramFull(client.id, Number(programId));
  if (!full) notFound();
  const { program, sessions } = full;
  const track = program.track as Track;
  const plans = getPlans(track);
  const prog = computeProgress(program.baselineIndex, sessions);
  const final = prog.currentIndex;
  const finalSuds = sessions.length ? sessions[sessions.length - 1].sudsAfter : program.baselineSuds;
  const isFinal = program.status === "completed";
  const sevStart = severityLabel(program.baselineIndex);
  const sevNow = severityLabel(final);
  const totalMin = Math.round(sessions.reduce((a, s) => a + s.durationSec, 0) / 60);
  const signed = !!program.signatureData;

  const stageRows = STAGES.map((st) => {
    const ss = sessions.filter((s) => plans.find((p) => p.n === s.number)?.stage === st);
    if (!ss.length) return null;
    const startIdx = ss[0].indexBefore;
    const endIdx = ss[ss.length - 1].indexAfter;
    return { st, count: ss.length, startIdx, endIdx, drop: reductionPct(startIdx, endIdx), range: `${ss[0].number}–${ss[ss.length - 1].number}` };
  }).filter(Boolean) as { st: SessionPlan["stage"]; count: number; startIdx: number; endIdx: number; drop: number; range: string }[];

  const verdict =
    prog.reduction >= 80
      ? "Klinik baxımdan əhəmiyyətli və möhkəm yaxşılaşma qeydə alınıb."
      : prog.reduction >= 60
        ? "Əhəmiyyətli yaxşılaşma var; möhkəmləndirmə və təqib tövsiyə olunur."
        : prog.reduction >= 30
          ? "Orta dərəcəli yaxşılaşma var; proqramın davamı və ya fərdi psixoterapiya tövsiyə olunur."
          : "Yaxşılaşma hələlik məhduddur; mütəxəssislə fərdi qiymətləndirmə tövsiyə olunur.";

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 print:max-w-none print:p-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href={`/panel?p=${program.id}`} className="text-sm font-medium text-teal-700 hover:underline">
          ← Panelə qayıt
        </Link>
        <PrintButton />
      </div>

      <article className="space-y-8 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10 print:rounded-none print:p-0 print:shadow-none print:ring-0">
        {/* Başlıq */}
        <header className="border-b-2 border-teal-600 pb-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">Sakit Zehin · EMDR üslublu proqram</p>
              <h1 className="mt-1 text-3xl font-bold text-slate-900">{isFinal ? "Yekun inkişaf hesabatı" : "Aralıq inkişaf hesabatı"}</h1>
              <p className="mt-1 text-slate-600">{TRACKS[track].name}</p>
            </div>
            <div className="text-4xl">{TRACKS[track].emoji}</div>
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-4">
            <Info k="Ad" v={client.name} />
            <Info k="Yaş qrupu" v={`${AGE_GROUPS[client.ageGroup as AgeGroup].label}, ${client.age}`} />
            <Info k="Başlanğıc" v={formatDate(program.createdAt)} />
            <Info k={isFinal ? "Bitmə tarixi" : "Hesabat tarixi"} v={formatDate(isFinal ? program.completedAt : new Date())} />
            <Info k="Seans sayı" v={`${sessions.length}`} />
            <Info k="Ümumi müddət" v={`${totalMin} dəq`} />
            <Info
              k="Bitmə növü"
              v={
                !isFinal
                  ? "Davam edir"
                  : program.completionType === "early"
                    ? "Erkən (meyar yerinə yetdi)"
                    : program.completionType === "extended"
                      ? "Uzadılmış (17–20)"
                      : "Planlı (16 seans)"
              }
            />
            {program.focus && <Info k="Fokus" v={program.focus} />}
            {program.screeningLabel && <Info k="Skrininq" v={program.screeningLabel} />}
          </dl>
        </header>

        {/* Xülasə */}
        <section>
          <h2 className="mb-4 text-xl font-bold text-slate-900">1. Ümumi nəticə</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card label="İlkin indeks" value={`${program.baselineIndex}%`} sub={sevStart.label} subClass={sevStart.color} />
            <Card label={isFinal ? "Yekun indeks" : "Hazırkı indeks"} value={`${final}%`} sub={sevNow.label} subClass={sevNow.color} />
            <Card label="Ümumi azalma" value={`−${prog.reduction}%`} sub={`SUDS ${program.baselineSuds} → ${finalSuds}`} subClass="text-slate-600" />
          </div>
          <div className="mt-4">
            <div className="h-4 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500" style={{ width: `${prog.reduction}%` }} />
            </div>
          </div>
          <p className="mt-4 rounded-2xl bg-teal-50 p-4 text-sm text-teal-900">{verdict}</p>
        </section>

        {/* Qrafik */}
        <section className="break-inside-avoid">
          <h2 className="mb-3 text-xl font-bold text-slate-900">2. İnkişaf qrafiki</h2>
          <ProgressChart baseline={program.baselineIndex} sessions={sessions} total={Math.max(sessions.length, isFinal ? 4 : prog.totalPlanned)} />
        </section>

        {/* Mərhələlər */}
        {stageRows.length > 0 && (
          <section className="break-inside-avoid">
            <h2 className="mb-3 text-xl font-bold text-slate-900">3. Mərhələlər üzrə inkişaf</h2>
            <div className="space-y-3">
              {stageRows.map((r) => (
                <div key={r.st} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STAGE_COLORS[r.st]}`}>{r.st}</span>
                      <span className="ml-2 text-sm text-slate-500">Seans {r.range}</span>
                    </div>
                    <p className="text-sm text-slate-700">
                      {r.startIdx}% → <b>{r.endIdx}%</b> {r.drop > 0 && <span className="text-emerald-700">(−{r.drop}%)</span>}
                    </p>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{STAGE_DESC[r.st]}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Seans-seans */}
        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">4. Addım-addım seans cədvəli</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b-2 border-slate-300 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-2">№</th>
                  <th className="pr-2">Tarix</th>
                  <th className="pr-2">Mövzu</th>
                  <th className="pr-2">SUDS</th>
                  <th className="pr-2">İndeks</th>
                  <th className="pr-2">Ümumi azalma</th>
                  <th>VOC</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <td className="py-2 pr-2 font-semibold">0</td>
                  <td className="pr-2">{formatDate(program.createdAt)}</td>
                  <td className="pr-2">İlkin ölçmə (giriş)</td>
                  <td className="pr-2">{program.baselineSuds}</td>
                  <td className="pr-2">{program.baselineIndex}%</td>
                  <td className="pr-2">—</td>
                  <td>—</td>
                </tr>
                {sessions.map((s) => {
                  const pl = plans.find((p) => p.n === s.number);
                  const red = reductionPct(program.baselineIndex, s.indexAfter);
                  return (
                    <tr key={s.id} className="break-inside-avoid border-b border-slate-100 align-top">
                      <td className="py-2 pr-2 font-semibold">{s.number}</td>
                      <td className="pr-2 whitespace-nowrap">{formatDate(s.completedAt)}</td>
                      <td className="pr-2">
                        {pl?.title}
                        {s.note && <span className="mt-0.5 block text-xs italic text-slate-500">“{s.note}”</span>}
                      </td>
                      <td className="pr-2 whitespace-nowrap">
                        {s.sudsBefore} → <b>{s.sudsAfter}</b>
                      </td>
                      <td className="pr-2 whitespace-nowrap">
                        {s.indexBefore}% → <b>{s.indexAfter}%</b>
                      </td>
                      <td className="pr-2">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-16 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full bg-emerald-500" style={{ width: `${red}%` }} />
                          </div>
                          <span className="font-semibold text-emerald-700">{red}%</span>
                        </div>
                      </td>
                      <td>{s.vocAfter ?? "—"}</td>
                    </tr>
                  );
                })}
                {sessions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-500">
                      Hələ seans keçirilməyib.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            İndeks = 60% simptom şkalası + 40% SUDS×10. VOC – müsbət inancın doğruluğuna inam (1–7). Azalma ilkin indeksə nəzərəndir.
          </p>
        </section>

        {/* Psixoloq rəyi */}
        <section className="break-inside-avoid">
          <h2 className="mb-3 text-xl font-bold text-slate-900">5. Psixoloqun rəyi və təsdiqi</h2>
          {signed ? (
            <div className="rounded-2xl border border-slate-200 p-5">
              {program.psychologistComment ? (
                <p className="whitespace-pre-line text-slate-800">{program.psychologistComment}</p>
              ) : (
                <p className="text-slate-500">Əlavə rəy qeyd olunmayıb.</p>
              )}
              <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="font-semibold text-slate-900">{program.psychologistName}</p>
                  {program.psychologistLicense && <p className="text-sm text-slate-600">Lisenziya №: {program.psychologistLicense}</p>}
                  <p className="text-sm text-slate-600">İmza tarixi: {formatDate(program.signedAt)}</p>
                </div>
                <div className="text-center">
                  <img src={program.signatureData!} alt="Psixoloqun imzası" className="h-24 w-56 object-contain" />
                  <div className="border-t border-slate-400 pt-1 text-xs text-slate-500">Psixoloqun imzası</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              Psixoloqun imzası gözlənilir.
              <div className="mx-auto mt-10 w-64 border-t border-slate-400 pt-1 text-xs">Psixoloqun imzası</div>
            </div>
          )}
        </section>

        <p className="text-[11px] leading-relaxed text-slate-400">
          Bu hesabat EMDR üslublu rəqəmsal proqramın öz-qiymətləndirmə nəticələrinə əsaslanır. Rəsmi klinik diaqnoz deyil. Psixoloqun imzası
          göstərilən nəticələrin yoxlanıldığını təsdiq edir.
        </p>
      </article>

      <div className="mt-6">
        <SignPanel programId={program.id} signed={signed} />
      </div>
    </main>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{k}</dt>
      <dd className="font-medium text-slate-900">{v}</dd>
    </div>
  );
}

function Card({ label, value, sub, subClass }: { label: string; value: string; sub: string; subClass: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-5 text-center">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-4xl font-bold text-slate-900">{value}</p>
      <p className={`mt-1 text-sm font-semibold ${subClass}`}>{sub}</p>
    </div>
  );
}
