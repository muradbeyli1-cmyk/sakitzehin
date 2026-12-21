"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Measure, { isMeasureComplete } from "./Measure";
import {
  AGE_GROUPS,
  SCALE_ITEMS,
  SCREENING,
  TRACKS,
  ageGroupOf,
  distressIndex,
  scalePercent,
  screeningResult,
  severityLabel,
  type Track,
} from "@/lib/measure";

type Props = {
  existing: { name: string; age: number } | null;
  availableTracks: Track[];
  initialTrack?: Track;
};

export default function IntakeForm({ existing, availableTracks, initialTrack }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(existing?.name ?? "");
  const [age, setAge] = useState<string>(existing ? String(existing.age) : "");
  const [guardian, setGuardian] = useState("");
  const [track, setTrack] = useState<Track | null>(initialTrack && availableTracks.includes(initialTrack) ? initialTrack : null);
  const [selfHarm, setSelfHarm] = useState<null | boolean>(null);
  const [consent, setConsent] = useState(false);
  const [focus, setFocus] = useState("");
  const [negB, setNegB] = useState("");
  const [posB, setPosB] = useState("");
  const [screen, setScreen] = useState<Record<string, number>>({});
  const [suds, setSuds] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const ageNum = Number(age);
  const ageOk = Number.isInteger(ageNum) && ageNum >= 6 && ageNum <= 110;
  const group = ageOk ? AGE_GROUPS[ageGroupOf(ageNum)] : null;
  const minor = ageOk && ageNum < 18;
  const screenDef = track ? SCREENING[track] : null;
  const screenDone = !screenDef || screenDef.questions.every((q) => screen[q.key] !== undefined);

  const step0Ok = name.trim().length > 1 && ageOk && (!minor || guardian.trim().length > 1) && track !== null;
  const step1Ok = selfHarm === false && consent;
  const step2Ok = screenDone;

  const startMeasure = () => {
    if (!track) return;
    setAnswers(Array(SCALE_ITEMS[track].length).fill(-1));
    setStep(3);
  };

  const submit = async () => {
    if (!track || suds === null) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          age: ageNum,
          guardianName: minor ? guardian : null,
          track,
          focus,
          negativeBelief: negB,
          positiveBelief: posB,
          answers,
          suds,
          screening: screenDef ? screen : null,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Xəta baş verdi");
      router.push("/panel");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Xəta baş verdi");
      setSaving(false);
    }
  };

  const baselinePreview =
    track && suds !== null && isMeasureComplete(suds, answers) ? distressIndex(scalePercent(answers), suds) : null;

  const stepsLabels = ["Məlumat", "Təhlükəsizlik", "Fokus", "İlkin ölçmə"];

  return (
    <div className="mx-auto max-w-2xl">
      <ol className="mb-8 flex items-center gap-2">
        {stepsLabels.map((l, i) => (
          <li key={l} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={`h-1.5 w-full rounded-full ${i < step ? "bg-teal-500" : i === step ? "bg-teal-300" : "bg-slate-200"}`}
            />
            <span className={`text-[11px] ${i === step ? "font-semibold text-teal-700" : "text-slate-500"}`}>{l}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        {step === 0 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">{existing ? "Yeni proqram seçin" : "Tanış olaq"}</h2>
            {!existing && (
              <>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Ad (və ya ləqəb)</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-teal-500 focus:outline-none"
                    placeholder="Məsələn: Aysel"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Yaş</span>
                  <input
                    type="number"
                    min={6}
                    max={110}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-teal-500 focus:outline-none"
                    placeholder="6–110"
                  />
                  {group && (
                    <span className="mt-2 inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700">
                      {group.emoji} {group.label} qrupu ({group.range}) — tapşırıqlar yaşa uyğunlaşdırılacaq
                    </span>
                  )}
                </label>
                {minor && (
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Valideyn / qəyyumun adı (18 yaşdan kiçiklər üçün)</span>
                    <input
                      value={guardian}
                      onChange={(e) => setGuardian(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-teal-500 focus:outline-none"
                    />
                    <span className="mt-1 block text-xs text-slate-500">Uşaq və yeniyetmələr proqramdan böyüyün iştirakı ilə istifadə etməlidir.</span>
                  </label>
                )}
              </>
            )}
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Proqram</p>
              <div className="grid gap-3">
                {availableTracks.map((t) => {
                  const disabled = t !== "trauma" && ageOk && ageNum < 13;
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={disabled}
                      onClick={() => setTrack(t)}
                      className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition ${
                        track === t ? "border-teal-500 bg-teal-50" : "border-slate-200 hover:border-slate-300"
                      } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                    >
                      <span className="text-3xl">{TRACKS[t].emoji}</span>
                      <span>
                        <span className="block font-semibold text-slate-900">{TRACKS[t].name}</span>
                        <span className="block text-sm text-slate-600">{TRACKS[t].desc}</span>
                        {disabled && <span className="mt-1 block text-xs text-rose-600">13 yaşdan yuxarı üçündür</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            <Nav onNext={() => setStep(1)} nextDisabled={!(existing ? track !== null : step0Ok)} />
          </div>
        )}

        {step === 1 && track && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Təhlükəsizlik və razılıq</h2>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">Son vaxtlarda özünüzə zərər vermək və ya həyatınıza son qoymaq barədə düşüncələriniz olubmu?</p>
              <div className="mt-3 flex gap-3">
                <Pill active={selfHarm === false} onClick={() => setSelfHarm(false)}>Xeyr</Pill>
                <Pill active={selfHarm === true} danger onClick={() => setSelfHarm(true)}>Bəli</Pill>
              </div>
            </div>
            {selfHarm === true && (
              <div className="rounded-2xl bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-200">
                <p className="font-bold">Sizinlə birlikdəyik. Bu proqram təcili yardımı əvəz etmir.</p>
                <p className="mt-1">
                  Zəhmət olmasa dərhal <b>112</b>-yə zəng edin və ya yaxın insana / psixiatra müraciət edin. Təhlükəsizlik təmin
                  edildikdən sonra mütəxəssis nəzarəti ilə proqrama qayıda bilərsiniz.
                </p>
              </div>
            )}
            {track === "alcohol" && (
              <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
                ⚠️ Uzun müddət və çox miqdarda içirsinizsə, içkini qəfil kəsmək (titrəmə, yuxusuzluq, qıcolma, hallüsinasiya) təhlükəli ola bilər.
                Bu halda mütləq həkim nəzarətində detoks keçin. Proqram tibbi müalicəni əvəz etmir.
              </div>
            )}
            {track === "smoking" && (
              <div className="rounded-2xl bg-sky-50 p-4 text-sm text-sky-900 ring-1 ring-sky-200">
                💡 İstəsəniz, həkimlə nikotin əvəzedici vasitələr barədə də məsləhətləşin. Proqram bunu tamamlayır, əvəz etmir.
              </div>
            )}
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5 accent-teal-600" />
              <span>
                Bu proqramın EMDR-dan ilhamlanmış özünə kömək və dəstək proqramı olduğunu, lisenziyalı psixoloqun klinik müalicəsini əvəz
                etmədiyini başa düşürəm. Seansı istədiyim vaxt dayandıra bilərəm.
              </span>
            </label>
            <Nav onBack={() => setStep(0)} onNext={() => setStep(2)} nextDisabled={!step1Ok} />
          </div>
        )}

        {step === 2 && track && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">
              {TRACKS[track].emoji} {TRACKS[track].short}: fokus
            </h2>
            {track === "trauma" ? (
              <>
                <p className="text-sm text-slate-600">
                  Hadisənin təfərrüatlarını yazmağa ehtiyac yoxdur. Qısa və təhlükəsiz bir başlıq kifayətdir (məs., “yol qəzası”, “itki”,
                  “zorakılıq”, “təbii fəlakət”).
                </p>
                <Field label="Hədəf mövzu (qısa başlıq)" value={focus} onChange={setFocus} />
                <Field label="Özüm haqqında mənfi inanc (istəyə bağlı)" value={negB} onChange={setNegB} placeholder="Məs.: Mən günahkaram / Mən təhlükədəyəm" />
                <Field label="Əvəzinə inanmaq istədiyim (istəyə bağlı)" value={posB} onChange={setPosB} placeholder="Məs.: Mən təhlükəsizəm / Mən güclüyəm" />
              </>
            ) : (
              <>
                <Field
                  label={track === "alcohol" ? "İçki istifadəsi barədə qısa qeyd (istəyə bağlı)" : "Siqaret istifadəsi barədə qısa qeyd (istəyə bağlı)"}
                  value={focus}
                  onChange={setFocus}
                  placeholder="Məs.: Axşamlar və stress anında"
                />
                {screenDef && (
                  <div className="space-y-5">
                    <h3 className="font-semibold text-slate-900">{screenDef.title}</h3>
                    {screenDef.questions.map((q) => (
                      <div key={q.key}>
                        <p className="mb-2 text-sm font-medium text-slate-800">{q.text}</p>
                        <div className="grid gap-2">
                          {q.options.map((o) => (
                            <button
                              key={o.label}
                              type="button"
                              onClick={() => setScreen((s) => ({ ...s, [q.key]: o.value }))}
                              className={`rounded-xl border px-4 py-2.5 text-left text-sm ${
                                screen[q.key] === o.value ? "border-teal-500 bg-teal-50 font-medium text-teal-800" : "border-slate-200 hover:bg-slate-50"
                              }`}
                            >
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    {screenDone && (
                      <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                        Nəticə: <b>{screeningResult(track, screen)?.label}</b>
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
            <Nav onBack={() => setStep(1)} onNext={startMeasure} nextDisabled={!step2Ok} nextLabel="İlkin ölçməyə keç" />
          </div>
        )}

        {step === 3 && track && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">İlkin ölçmə (başlanğıc nöqtəsi)</h2>
            <p className="text-sm text-slate-600">
              Bu nəticə gələcək bütün seansların müqayisə bazasıdır. Dürüst cavab verin — “düzgün” və ya “səhv” cavab yoxdur.
            </p>
            <Measure
              track={track}
              suds={suds}
              answers={answers}
              onSuds={setSuds}
              onAnswer={(i, v) => setAnswers((a) => a.map((x, k) => (k === i ? v : x)))}
            />
            {baselinePreview !== null && (
              <div className="rounded-2xl bg-teal-50 p-4 text-teal-900">
                İlkin narahatlıq indeksiniz: <b className="text-2xl">{baselinePreview}%</b> — səviyyə:{" "}
                <b className={severityLabel(baselinePreview).color}>{severityLabel(baselinePreview).label}</b>
              </div>
            )}
            {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <Nav
              onBack={() => setStep(2)}
              onNext={submit}
              nextDisabled={!isMeasureComplete(suds, answers) || saving}
              nextLabel={saving ? "Yadda saxlanılır…" : "Proqramı başlat"}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Nav({
  onBack,
  onNext,
  nextDisabled,
  nextLabel = "Davam →",
}: {
  onBack?: () => void;
  onNext: () => void;
  nextDisabled?: boolean;
  nextLabel?: string;
}) {
  return (
    <div className="flex items-center justify-between pt-2">
      {onBack ? (
        <button type="button" onClick={onBack} className="rounded-full px-5 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100">
          ← Geri
        </button>
      ) : (
        <span />
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        className="rounded-full bg-teal-600 px-7 py-3 font-semibold text-white shadow hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {nextLabel}
      </button>
    </div>
  );
}

function Pill({ active, danger, onClick, children }: { active: boolean; danger?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-6 py-2 font-medium ${
        active ? (danger ? "bg-rose-600 text-white" : "bg-teal-600 text-white") : "bg-white text-slate-700 ring-1 ring-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={200}
        className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-teal-500 focus:outline-none"
      />
    </label>
  );
}
