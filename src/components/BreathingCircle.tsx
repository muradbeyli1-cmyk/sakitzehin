"use client";

import { useEffect, useState } from "react";

const PHASES = [
  { label: "Nəfəs al", scale: 1.25 },
  { label: "Saxla", scale: 1.25 },
  { label: "Nəfəs ver", scale: 0.8 },
  { label: "Saxla", scale: 0.8 },
];

export default function BreathingCircle({ seconds = 4 }: { seconds?: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % 4), seconds * 1000);
    return () => clearInterval(id);
  }, [seconds]);
  const ph = PHASES[i];
  return (
    <div className="flex flex-col items-center py-4">
      <div className="grid h-44 w-44 place-items-center">
        <div
          className="grid h-32 w-32 place-items-center rounded-full bg-gradient-to-br from-sky-300 to-teal-400 text-center text-sm font-semibold text-slate-900 shadow-[0_0_40px_rgba(45,212,191,0.5)]"
          style={{ transform: `scale(${ph.scale})`, transition: `transform ${seconds}s ease-in-out` }}
        >
          {ph.label}
        </div>
      </div>
      <p className="mt-1 text-xs text-slate-500">Dairə ilə birlikdə nəfəs al və ver · {seconds} saniyəlik dövr</p>
    </div>
  );
}
