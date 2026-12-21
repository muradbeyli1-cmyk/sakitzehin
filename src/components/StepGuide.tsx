"use client";

import { useEffect, useRef, useState } from "react";

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices();
  const v =
    voices.find((x) => x.lang.toLowerCase().startsWith("az")) ?? voices.find((x) => x.lang.toLowerCase().startsWith("tr"));
  if (v) {
    u.voice = v;
    u.lang = v.lang;
  } else {
    u.lang = "tr-TR";
  }
  u.rate = 0.85;
  synth.speak(u);
}

type Props = {
  steps: string[];
  totalSeconds: number;
  running?: boolean;
  big?: boolean;
};

export default function StepGuide({ steps, totalSeconds, running = true, big = false }: Props) {
  const stepSec = Math.max(8, totalSeconds / steps.length);
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [voice, setVoice] = useState(false);
  const lastSpoken = useRef(-1);

  const index = Math.min(steps.length - 1, Math.floor(elapsed / stepSec));

  useEffect(() => {
    if (!running || paused) return;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [running, paused]);

  useEffect(() => {
    if (!voice) {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
      return;
    }
    if (lastSpoken.current !== index) {
      lastSpoken.current = index;
      speak(steps[index]);
    }
  }, [voice, index, steps]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const go = (i: number) => {
    const clamped = Math.max(0, Math.min(steps.length - 1, i));
    setElapsed(Math.floor(clamped * stepSec));
    lastSpoken.current = -1;
  };

  const within = (elapsed - index * stepSec) / stepSec;
  const progress = index === steps.length - 1 ? Math.min(1, within) : Math.max(0, Math.min(1, within));

  return (
    <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
        <span>
          Addım {index + 1} / {steps.length}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              lastSpoken.current = -1;
              setVoice((v) => !v);
            }}
            className={`rounded-full px-3 py-1 font-medium ${voice ? "bg-teal-600 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            🔊 Səsli rəhbər {voice ? "açıq" : "bağlı"}
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600"
          >
            {paused ? "▶ Davam" : "⏸ Pauza"}
          </button>
        </div>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-teal-500 transition-all"
          style={{ width: `${((index + progress) / steps.length) * 100}%` }}
        />
      </div>
      <p key={index} className={`mt-5 min-h-[5.5rem] leading-relaxed text-slate-800 ${big ? "text-xl" : "text-lg"}`}>
        {steps[index]}
      </p>
      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
        >
          ← Əvvəlki
        </button>
        <div className="flex gap-1.5">
          {steps.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Addım ${i + 1}`}
              onClick={() => go(i)}
              className={`h-2 w-2 rounded-full ${i === index ? "bg-teal-600" : i < index ? "bg-teal-300" : "bg-slate-200"}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === steps.length - 1}
          className="rounded-full bg-teal-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          Növbəti →
        </button>
      </div>
    </div>
  );
}
