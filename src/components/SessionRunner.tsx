"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import BilateralPanel from "./BilateralPanel";
import BreathingCircle from "./BreathingCircle";
import Measure, { isMeasureComplete } from "./Measure";
import ProgressChart from "./ProgressChart";
import StepGuide from "./StepGuide";
import { STAGE_COLORS, type SessionPlan } from "@/lib/sessions-content";
import { TECH_MAP } from "@/lib/techniques";
import {
  SCALE_ITEMS,
  computeProgress,
  distressIndex,
  reductionPct,
  scalePercent,
  type AgeGroup,
  type Track,
} from "@/lib/measure";

type Prev = { number: number; indexBefore: number; indexAfter: number; sudsBefore: number; sudsAfter: number };

type Props = {
  programId: number;
  track: Track;
  ageGroup: AgeGroup;
  plan: SessionPlan;
  baselineIndex: number;
  previous: Prev[];
  personalBelief: string | null;
};

const PHASES = [
  { key: "intro", title: "Qarşılama və giriş ölçməsi", min: 5, icon: "📋" },
  { key: "stab", title: "Sabitləşmə", min: 7, icon: "🌿" },
  { key: "process", title: "Əsas emal (BLS)", min: 18, icon: "🌀" },
  { key: "sub", title: "Şüuraltı tapşırığı", min: 8, icon: "🪜" },
  { key: "install", title: "İnanc quraşdırma və bədən skanı", min: 5, icon: "💎" },
  { key: "close", title: "Bağlanış", min: 4, icon: "🧰" },
  { key: "final", title: "Yekun ölçmə", min: 3, icon: "📈" },
] as const;

const TASK_LABELS: Record<string, string> = {
  stab: "Sabitləşmə texnikası",
  process: "BLS ilə əsas emal",
  sub: "Şüuraltı tapşırığı",
  install: "İnanc quraşdırma və bədən skanı",
  close: "Bağlanış (konteyner, nəfəs)",
};

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;

export default function SessionRunner({ programId, track, ageGroup, plan, baselineIndex, previous, personalBelief }: Props) {
  const itemCount = SCALE_ITEMS[track].length;
  const [phase, setPhase] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [phaseStart, setPhaseStart] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sos, setSos] = useState(false);

  const [sudsBefore, setSudsBefore] = useState<number | null>(null);
  const [answersBefore, setAnswersBefore] = useState<number[]>(Array(itemCount).fill(-1));
  const [sudsAfter, setSudsAfter] = useState<number | null>(null);
  const [answersAfter, setAnswersAfter] = useState<number[]>(Array(itemCount).fill(-1));
  const [voc, setVoc] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [tasks, setTasks] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<null | { before: number; after: number }>(null);

  useEffect(() => {
    if (paused || sos || result) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [paused, sos, result]);

  const stabTech = TECH_MAP[plan.stab];
  const subTech = TECH_MAP[plan.sub];
  const belief = personalBelief || plan.belief;
  const big = ageGroup === "senior";

  const steps = useMemo(() => {
    const processSteps = [
      ...plan.targetSteps,
      "BLS dəsti: hədəfə qayıt və 30–40 saniyə izlə. Sonra dayan, dərin nəfəs al: “Nə gəldi?” — yalnız fərq et.",
      "Gələn şəkil, düşüncə və ya bədən hissinə izləyici kimi baxmağa davam et. Nəyisə dəyişməyə çalışma.",
      "Növbəti dəst: ən güclü hissə qayıt. Gərginlik dəyişir, azalır, yoxsa yerini dəyişir?",
      "Növbəti dəst: yeni gələn fikirlərə icazə ver. Onlar bulud kimi keçib gedə bilər.",
      "Qısa SUDS yoxlaması: indi 0–10 neçədir? Hələ yüksəkdirsə, yenə dəstlərə davam et. Aşağıdırsa, müsbət inancı əlavə et.",
      "Çox ağırlaşırsa, sürəti azalt, gözlərini yum və ya sağ-aşağıdakı “Çox ağırdır” düyməsindən istifadə et.",
    ];
    return {
      stab: stabTech.steps,
      process: processSteps,
      sub: [plan.subFocus, ...subTech.steps],
      install: [
        `Müsbət inanc: “${belief}” — ucadan və ya içində de və ürəyində hiss et.`,
        "Hədəf mövzunu və müsbət inancı birlikdə tut. İnam 1–7 şkalada neçədir? BLS-i yavaş başlat.",
        ...TECH_MAP.body_scan.steps.slice(1),
      ],
      close: [
        "Bu gün ortaya çıxan bütün düşüncə və hissləri konteynerə yerləşdir, qapağı bağla.",
        "Təhlükəsiz məkanına qayıt, orada bir neçə saniyə dincəl.",
        "Üç dərin nəfəs al. Ayaqlarını yerdə, bədənini stulda hiss et.",
        `Evə tapşırığın: ${plan.homework}`,
        "Seansdan sonra su iç, yüngül hərəkət et və özünə mehriban ol. Gərginlik artsa, 5-4-3-2-1 məşqini et.",
      ],
    };
  }, [plan, stabTech, subTech, belief]);

  const goTo = (p: number) => {
    // keçilən mərhələni tapşırıq kimi qeyd et
    const k = PHASES[phase].key;
    if (TASK_LABELS[k] && p > phase) setTasks((t) => (t.includes(k) ? t : [...t, k]));
    setPhase(p);
    setPhaseStart(elapsed);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const save = async () => {
    if (sudsBefore === null || sudsAfter === null) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId,
          number: plan.n,
          sudsBefore,
          sudsAfter,
          answersBefore,
          answersAfter,
          voc,
          tasksDone: tasks,
          note,
          durationSec: elapsed,
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error ?? "Yadda saxlama alınmadı");
      }
      setResult({
        before: distressIndex(scalePercent(answersBefore), sudsBefore),
        after: distressIndex(scalePercent(answersAfter), sudsAfter),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xəta baş verdi");
    } finally {
      setSaving(false);
    }
  };

  // -------- NƏTİCƏ EKRANI --------
  if (result) {
    const all = [
      ...previous,
      {
        number: plan.n,
        indexBefore: result.before,
        indexAfter: result.after,
        sudsBefore: sudsBefore ?? 0,
        sudsAfter: sudsAfter ?? 0,
      },
    ];
    const prog = computeProgress(baselineIndex, all);
    const sessionDrop = reductionPct(result.before, result.after);
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-cyan-700 p-6 text-white shadow-xl">
          <p className="text-sm text-teal-100">Seans {plan.n} tamamlandı 🎉</p>
          <h2 className="mt-1 text-2xl font-bold">Bu seansın nəticəsi</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Seansdan əvvəl" value={`${result.before}%`} />
            <Stat label="Seansdan sonra" value={`${result.after}%`} />
            <Stat label="Seans ərzində azalma" value={`−${sessionDrop}%`} />
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-sm text-teal-100">
              <span>İlkin göstəriciyə nəzərən ümumi azalma</span>
              <b className="text-white">{prog.reduction}%</b>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-white transition-all" style={{ width: `${prog.reduction}%` }} />
            </div>
          </div>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h3 className="mb-3 font-semibold text-slate-900">Narahatlıq indeksinin dinamikası</h3>
          <ProgressChart baseline={baselineIndex} sessions={all} total={prog.totalPlanned} />
        </div>
        <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">{prog.message}</div>
        <div className="flex flex-wrap gap-3">
          <Link href="/panel" className="rounded-full bg-teal-600 px-6 py-3 font-semibold text-white shadow hover:bg-teal-700">
            Panelə qayıt
          </Link>
          <Link href={`/hesabat/${programId}`} className="rounded-full bg-white px-6 py-3 font-semibold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50">
            Hesabata bax
          </Link>
        </div>
      </div>
    );
  }

  const cur = PHASES[phase];
  const remaining = cur.min * 60 - (elapsed - phaseStart);
  const totalRemaining = 50 * 60 - elapsed;

  return (
    <div className={big ? "text-lg" : ""}>
      {/* Üst zolaq: vaxt */}
      <div className="sticky top-0 z-30 -mx-4 mb-6 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs text-slate-500">
              Seans {plan.n} · {plan.title}
            </p>
            <p className="truncate font-semibold text-slate-900">
              {cur.icon} {cur.title}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-right">
            <div>
              <p className={`font-mono text-lg font-bold ${remaining < 0 ? "text-amber-600" : "text-teal-700"}`}>{mmss(remaining)}</p>
              <p className="text-[10px] text-slate-500">mərhələ</p>
            </div>
            <div>
              <p className="font-mono text-lg font-bold text-slate-700">{mmss(totalRemaining)}</p>
              <p className="text-[10px] text-slate-500">cəmi / 50 dəq</p>
            </div>
            <button
              onClick={() => setPaused((p) => !p)}
              className="rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700"
              aria-label="Pauza"
            >
              {paused ? "▶" : "⏸"}
            </button>
          </div>
        </div>
        <div className="mx-auto mt-2 flex max-w-3xl gap-1">
          {PHASES.map((p, i) => (
            <div
              key={p.key}
              title={p.title}
              className={`h-1.5 rounded-full ${i < phase ? "bg-teal-500" : i === phase ? "bg-teal-300" : "bg-slate-200"}`}
              style={{ flex: p.min }}
            />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-6 pb-28">
        {cur.key === "intro" && (
          <>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STAGE_COLORS[plan.stage]}`}>{plan.stage} mərhələsi</span>
              <h1 className="mt-3 text-2xl font-bold text-slate-900">
                Seans {plan.n}: {plan.title}
              </h1>
              <p className="mt-2 text-slate-600">{plan.goal}</p>
              {ageGroup === "child" && plan.kid && (
                <p className="mt-3 rounded-2xl bg-yellow-50 p-3 text-base text-yellow-900">🧒 {plan.kid}</p>
              )}
              <div className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
                <TaskPill n="1" t={`Sabitləşmə: ${stabTech.title}`} />
                <TaskPill n="2" t={`BLS emal: ${plan.target}`} />
                <TaskPill n="3" t={`Şüuraltı: ${subTech.title}`} />
                <TaskPill n="4" t="İnanc quraşdırma + bədən skanı" />
              </div>
              <div className="mt-5 rounded-2xl bg-indigo-50 p-4 text-sm text-indigo-900">
                🎧 <b>Qulaqcıq tövsiyə olunur.</b> Səs sol və sağ qulağa növbə ilə gəlir. Sakit, yarımqaranlıq və maneəsiz bir yerdə
                oturun. Seans 50 dəqiqədir.
              </div>
              <div className="mt-3 rounded-2xl bg-rose-50 p-4 text-sm text-rose-900">
                Çox ağır hiss etsəniz, istənilən vaxt ekrandakı <b>“🆘 Çox ağırdır”</b> düyməsini basın. Ağırlaşma keçməsə, seansı dayandırın və
                mütəxəssislə / 112 ilə əlaqə saxlayın.
              </div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-4 text-xl font-bold text-slate-900">Giriş ölçməsi</h2>
              <Measure
                track={track}
                suds={sudsBefore}
                answers={answersBefore}
                onSuds={setSudsBefore}
                onAnswer={(i, v) => setAnswersBefore((a) => a.map((x, k) => (k === i ? v : x)))}
              />
            </div>
            <button
              disabled={!isMeasureComplete(sudsBefore, answersBefore)}
              onClick={() => {
                // giriş mərhələsi (5 dəq) ümumi 50 dəqiqəyə daxildir
                setElapsed(5 * 60);
                setPhase(1);
                setPhaseStart(5 * 60);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="w-full rounded-full bg-teal-600 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Ölçməni təsdiqlə və seansı başlat →
            </button>
          </>
        )}

        {cur.key === "stab" && (
          <GuidedPhase
            key="stab"
            title={`${stabTech.emoji} ${stabTech.title}`}
            subtitle={stabTech.purpose}
            steps={steps.stab}
            seconds={cur.min * 60}
            running={!paused && !sos}
            big={big}
          >
            {stabTech.breathing && <BreathingCircle />}
            {stabTech.bls && <BilateralPanel ageGroup={ageGroup} />}
          </GuidedPhase>
        )}

        {cur.key === "process" && (
          <GuidedPhase
            key="process"
            title={`🌀 Əsas emal: ${plan.target}`}
            subtitle="Hədəfi tut, BLS-i başlat və yalnız izlə. Hər dəstdən sonra qısa fasilə verin."
            steps={steps.process}
            seconds={cur.min * 60}
            running={!paused && !sos}
            big={big}
          >
            <BilateralPanel ageGroup={ageGroup} title="BLS: gözlərlə izləyin, qulaqcıqla dinləyin" />
          </GuidedPhase>
        )}

        {cur.key === "sub" && (
          <GuidedPhase
            key="sub"
            title={`${subTech.emoji} ${subTech.title}`}
            subtitle={`Şüuraltına nüfuz edən tapşırıq. ${subTech.purpose}`}
            steps={steps.sub}
            seconds={cur.min * 60}
            running={!paused && !sos}
            big={big}
          >
            {subTech.breathing && <BreathingCircle />}
            {subTech.bls && <BilateralPanel ageGroup={ageGroup} title="Yavaş BLS (istəyə bağlı)" />}
          </GuidedPhase>
        )}

        {cur.key === "install" && (
          <GuidedPhase
            key="install"
            title="💎 İnanc quraşdırma və bədən skanı"
            subtitle={`Quraşdırılan inanc: “${belief}”`}
            steps={steps.install}
            seconds={cur.min * 60}
            running={!paused && !sos}
            big={big}
          >
            <BilateralPanel ageGroup={ageGroup} title="Yavaş BLS ilə inancı möhkəmləndir" />
          </GuidedPhase>
        )}

        {cur.key === "close" && (
          <GuidedPhase
            key="close"
            title="🧰 Bağlanış"
            subtitle="Seansı təhlükəsiz bağlayırıq: heç nə “açıq” qalmasın."
            steps={steps.close}
            seconds={cur.min * 60}
            running={!paused && !sos}
            big={big}
          >
            <BreathingCircle />
          </GuidedPhase>
        )}

        {cur.key === "final" && (
          <>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-1 text-xl font-bold text-slate-900">Yekun ölçmə</h2>
              <p className="mb-5 text-sm text-slate-600">Eyni suallar — indi, seansın sonunda. Nəticəniz faizlə və qrafiklə göstəriləcək.</p>
              <Measure
                track={track}
                suds={sudsAfter}
                answers={answersAfter}
                onSuds={setSudsAfter}
                onAnswer={(i, v) => setAnswersAfter((a) => a.map((x, k) => (k === i ? v : x)))}
              />
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h3 className="font-semibold text-slate-900">Müsbət inancın nə qədər doğru olduğuna inam (VOC, 1–7)</h3>
              <p className="mt-1 text-sm text-slate-600">“{belief}”</p>
              <div className="mt-3 grid grid-cols-7 gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((v) => (
                  <button
                    key={v}
                    onClick={() => setVoc(v)}
                    className={`h-11 rounded-xl font-semibold ${voc === v ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">1 – tamamilə yalan, 7 – tamamilə doğru</p>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h3 className="font-semibold text-slate-900">Tamamlanan tapşırıqlar</h3>
              <div className="mt-3 space-y-2">
                {Object.entries(TASK_LABELS).map(([k, label]) => (
                  <label key={k} className="flex items-center gap-3 text-slate-700">
                    <input
                      type="checkbox"
                      className="h-5 w-5 accent-teal-600"
                      checked={tasks.includes(k)}
                      onChange={(e) => setTasks((t) => (e.target.checked ? [...t, k] : t.filter((x) => x !== k)))}
                    />
                    {label}
                  </label>
                ))}
              </div>
              <h3 className="mt-5 font-semibold text-slate-900">Qeydlər (istəyə bağlı)</h3>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                placeholder="Bu seansda nə fərq etdiniz? Hansı hisslər, şəkillər və ya düşüncələr gəldi?"
                className="mt-2 w-full rounded-2xl border border-slate-300 p-3 text-slate-800 focus:border-teal-500 focus:outline-none"
              />
            </div>
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button
              disabled={!isMeasureComplete(sudsAfter, answersAfter) || voc === null || saving}
              onClick={save}
              className="w-full rounded-full bg-teal-600 py-4 text-lg font-semibold text-white shadow-lg hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? "Yadda saxlanılır…" : "Nəticəni göstər və seansı bitir"}
            </button>
          </>
        )}

        {cur.key !== "intro" && cur.key !== "final" && (
          <div className="flex items-center justify-between">
            <button
              onClick={() => goTo(phase - 1)}
              disabled={phase <= 1}
              className="rounded-full bg-white px-5 py-3 text-sm font-medium text-slate-700 ring-1 ring-slate-300 disabled:opacity-40"
            >
              ← Əvvəlki mərhələ
            </button>
            <button onClick={() => goTo(phase + 1)} className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700">
              {phase === 5 ? "Yekun ölçməyə keç →" : "Növbəti mərhələ →"}
            </button>
          </div>
        )}
      </div>

      {/* SOS */}
      {phase > 0 && (
        <button
          onClick={() => setSos(true)}
          className="fixed bottom-5 right-5 z-40 rounded-full bg-rose-600 px-5 py-3 text-sm font-bold text-white shadow-2xl hover:bg-rose-700"
        >
          🆘 Çox ağırdır
        </button>
      )}
      {sos && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 p-4 backdrop-blur-sm">
          <div className="mx-auto mt-10 max-w-xl space-y-4 rounded-3xl bg-slate-50 p-5 shadow-2xl">
            <h2 className="text-xl font-bold text-slate-900">Dayanaq. Sən təhlükəsizsən.</h2>
            <p className="text-sm text-slate-600">
              BLS-i dayandırın. Gözlərinizi açın, ətrafa baxın. İndi 5-4-3-2-1 məşqi ilə “burada və indi”yə qayıdaq.
            </p>
            <StepGuide steps={TECH_MAP.grounding54321.steps} totalSeconds={150} />
            <BreathingCircle />
            <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-900">
              Əgər özünüzü təhlükədə hiss edirsinizsə və ya özünə zərər düşüncələri varsa, dərhal 112-yə zəng edin və ya yaxın
              insana/mütəxəssisə müraciət edin.
            </p>
            <button onClick={() => setSos(false)} className="w-full rounded-full bg-teal-600 py-3 font-semibold text-white">
              Daha yaxşıyam — seansa qayıt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function GuidedPhase({
  title,
  subtitle,
  steps,
  seconds,
  running,
  big,
  children,
}: {
  title: string;
  subtitle: string;
  steps: string[];
  seconds: number;
  running: boolean;
  big: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      </div>
      <StepGuide steps={steps} totalSeconds={seconds} running={running} big={big} />
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/15 p-4">
      <p className="text-xs text-teal-100">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}

function TaskPill({ n, t }: { n: string; t: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-600 text-xs font-bold text-white">{n}</span>
      <span className="text-slate-700">{t}</span>
    </div>
  );
}
