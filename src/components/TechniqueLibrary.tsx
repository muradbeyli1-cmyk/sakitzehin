"use client";

import { useRef, useState } from "react";
import BilateralPanel from "./BilateralPanel";
import BreathingCircle from "./BreathingCircle";
import StepGuide from "./StepGuide";
import { TECHNIQUES, type TechCategory } from "@/lib/techniques";
import type { AgeGroup } from "@/lib/measure";

const CATS: TechCategory[] = ["Sabitləşmə", "Şüuraltı", "Bədən", "İnanc", "Asılılıq"];
const CAT_DESC: Record<TechCategory, string> = {
  Sabitləşmə: "Sürətli sakitləşmə və yerə bağlanma",
  Şüuraltı: "Daxili dünyaya təhlükəsiz nüfuz edən təsəvvür tapşırıqları",
  Bədən: "Bədəndəki gərginliyi buraxmaq",
  İnanc: "İnanc və resursların quraşdırılması",
  Asılılıq: "İstək, vərdiş və tetikleyicilərlə iş",
};

export default function TechniqueLibrary({ ageGroup }: { ageGroup: AgeGroup }) {
  const [sel, setSel] = useState<string | null>(null);
  const [cat, setCat] = useState<TechCategory | "Hamısı">("Hamısı");
  const top = useRef<HTMLDivElement>(null);
  const tech = TECHNIQUES.find((t) => t.id === sel);
  const list = TECHNIQUES.filter((t) => cat === "Hamısı" || t.category === cat);

  return (
    <div>
      <div ref={top} className="scroll-mt-24" />
      {tech && (
        <div className="mb-8 space-y-4 rounded-3xl bg-slate-100 p-4 ring-1 ring-slate-200 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold">
                {tech.emoji} {tech.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{tech.purpose}</p>
            </div>
            <button onClick={() => setSel(null)} className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-600 ring-1 ring-slate-300">
              Bağla ✕
            </button>
          </div>
          <StepGuide key={tech.id} steps={tech.steps} totalSeconds={tech.minutes * 60} big={ageGroup === "senior"} />
          {tech.breathing && <BreathingCircle />}
          {tech.bls && <BilateralPanel ageGroup={ageGroup} title="İstəyə bağlı BLS" />}
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {(["Hamısı", ...CATS] as const).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-full px-4 py-2 text-sm font-medium ${cat === c ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"}`}
          >
            {c}
          </button>
        ))}
      </div>
      {cat !== "Hamısı" && <p className="mb-4 text-sm text-slate-500">{CAT_DESC[cat]}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setSel(t.id);
              top.current?.scrollIntoView({ behavior: "smooth" });
            }}
            className={`rounded-2xl bg-white p-5 text-left shadow-sm ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${
              sel === t.id ? "ring-2 ring-teal-500" : "ring-slate-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-3xl">{t.emoji}</span>
              <span className="text-xs text-slate-500">{t.minutes} dəq</span>
            </div>
            <h3 className="mt-3 font-semibold text-slate-900">{t.title}</h3>
            <p className="mt-1 text-sm text-slate-600">{t.purpose}</p>
            <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold">
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{t.category}</span>
              {t.bls && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-indigo-700">🎧 BLS</span>}
              {t.breathing && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-700">🫁 nəfəs</span>}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
