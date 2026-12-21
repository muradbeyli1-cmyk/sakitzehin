"use client";

import { SCALE_ITEMS, SCALE_LABELS, SCALE_QUESTION, SUDS_LABELS, type Track } from "@/lib/measure";

type Props = {
  track: Track;
  suds: number | null;
  answers: number[];
  onSuds: (v: number) => void;
  onAnswer: (i: number, v: number) => void;
  sudsTitle?: string;
};

const sudsColor = (v: number) => {
  if (v <= 2) return "bg-emerald-500";
  if (v <= 4) return "bg-lime-500";
  if (v <= 6) return "bg-amber-500";
  if (v <= 8) return "bg-orange-500";
  return "bg-red-500";
};

export function isMeasureComplete(suds: number | null, answers: number[]) {
  return suds !== null && answers.every((a) => a >= 0);
}

export default function Measure({ track, suds, answers, onSuds, onAnswer, sudsTitle }: Props) {
  const items = SCALE_ITEMS[track];
  return (
    <div className="space-y-8">
      <section>
        <h3 className="text-lg font-semibold text-slate-900">
          {sudsTitle ??
            (track === "trauma"
              ? "SUDS: Hadisəni indi xatırlayanda narahatlıq səviyyəniz (0–10)"
              : "SUDS: İndi narahatlıq və istək səviyyəniz (0–10)")}
        </h3>
        <p className="mt-1 text-sm text-slate-600">0 – tam sakit, 10 – təsəvvür edilə bilən ən ağır narahatlıq.</p>
        <div className="mt-4 grid grid-cols-11 gap-1.5 sm:gap-2">
          {Array.from({ length: 11 }, (_, v) => (
            <button
              key={v}
              type="button"
              onClick={() => onSuds(v)}
              aria-label={`SUDS ${v}`}
              className={`h-12 rounded-xl text-base font-semibold transition sm:h-14 ${
                suds === v ? `${sudsColor(v)} scale-105 text-white shadow-lg` : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>{SUDS_LABELS[0]}</span>
          <span>{SUDS_LABELS[5]}</span>
          <span>{SUDS_LABELS[10]}</span>
        </div>
      </section>

      <section>
        <h3 className="text-lg font-semibold text-slate-900">Simptom şkalası</h3>
        <p className="mt-1 text-sm text-slate-600">{SCALE_QUESTION[track]}</p>
        <div className="mt-4 space-y-4">
          {items.map((text, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-sm font-medium text-slate-800 sm:text-base">
                <span className="mr-2 text-slate-400">{i + 1}.</span>
                {text}
              </p>
              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {SCALE_LABELS.map((label, v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => onAnswer(i, v)}
                    className={`rounded-lg px-1 py-2 text-[11px] font-medium leading-tight transition sm:text-sm ${
                      answers[i] === v ? "bg-teal-600 text-white shadow" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
