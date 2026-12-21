"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AgeGroup } from "@/lib/measure";

type SoundMode = "ton" | "klik" | "zəng" | "səssiz";
type Ambient = "yoxdur" | "yağış" | "dəniz";

const SHAPES: Record<AgeGroup, string> = { child: "⭐", teen: "●", adult: "●", senior: "●" };

function makeNoise(ctx: AudioContext, brown: boolean) {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    } else {
      data[i] = white;
    }
  }
  return buf;
}

export default function BilateralPanel({ ageGroup = "adult", title }: { ageGroup?: AgeGroup; title?: string }) {
  const [playing, setPlaying] = useState(false);
  const [period, setPeriod] = useState(ageGroup === "senior" ? 1.6 : ageGroup === "child" ? 1.2 : 1.0);
  const [sound, setSound] = useState<SoundMode>("ton");
  const [ambient, setAmbient] = useState<Ambient>("yoxdur");
  const [volume, setVolume] = useState(0.5);
  const [vibrate, setVibrate] = useState(false);
  const [side, setSide] = useState<0 | 1>(0);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const sideRef = useRef<0 | 1>(0);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
    }
    if (ctxRef.current.state === "suspended") void ctxRef.current.resume();
    return ctxRef.current;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (masterRef.current) masterRef.current.gain.value = volume;
  }, [volume]);

  // Növbəli sol-sağ impuls
  useEffect(() => {
    if (!playing) return;
    const tick = () => {
      const s = sideRef.current;
      setSide(s);
      if (sound !== "səssiz") {
        const ctx = getCtx();
        const master = masterRef.current!;
        const t = ctx.currentTime;
        const cfg =
          sound === "ton"
            ? { f: 392, type: "sine" as OscillatorType, a: 0.03, d: 0.4 }
            : sound === "klik"
              ? { f: 1400, type: "triangle" as OscillatorType, a: 0.002, d: 0.07 }
              : { f: 880, type: "sine" as OscillatorType, a: 0.005, d: 0.9 };
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const p = ctx.createStereoPanner();
        p.pan.value = s === 0 ? -1 : 1;
        osc.type = cfg.type;
        osc.frequency.value = cfg.f;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.7, t + cfg.a);
        g.gain.exponentialRampToValueAtTime(0.0001, t + cfg.a + cfg.d);
        osc.connect(g).connect(p).connect(master);
        osc.start(t);
        osc.stop(t + cfg.a + cfg.d + 0.05);
      }
      if (vibrate && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(60);
      sideRef.current = s === 0 ? 1 : 0;
    };
    tick();
    const id = setInterval(tick, period * 1000);
    return () => clearInterval(id);
  }, [playing, period, sound, vibrate, getCtx]);

  // Fon səsi
  useEffect(() => {
    if (!playing || ambient === "yoxdur") return;
    const ctx = getCtx();
    const master = masterRef.current!;
    const src = ctx.createBufferSource();
    src.buffer = makeNoise(ctx, ambient === "dəniz");
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const nodes: AudioNode[] = [src, filter, gain];
    let lfo: OscillatorNode | null = null;
    if (ambient === "yağış") {
      filter.type = "bandpass";
      filter.frequency.value = 3500;
      filter.Q.value = 0.4;
      gain.gain.value = 0.28;
    } else {
      filter.type = "lowpass";
      filter.frequency.value = 700;
      gain.gain.value = 0.45;
      lfo = ctx.createOscillator();
      lfo.frequency.value = 0.11;
      const amt = ctx.createGain();
      amt.gain.value = 0.3;
      lfo.connect(amt).connect(gain.gain);
      lfo.start();
      nodes.push(lfo, amt);
    }
    src.connect(filter).connect(gain).connect(master);
    src.start();
    return () => {
      try {
        src.stop();
        lfo?.stop();
      } catch {}
      nodes.forEach((n) => n.disconnect());
    };
  }, [playing, ambient, getCtx]);

  useEffect(() => {
    return () => {
      void ctxRef.current?.close();
    };
  }, []);

  const size = ageGroup === "child" ? 64 : ageGroup === "senior" ? 72 : 52;

  return (
    <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-950 to-slate-900 p-4 text-white shadow-xl sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="font-semibold">🎧 {title ?? "İkitərəfli stimulyasiya (BLS)"}</h4>
          <p className="text-xs text-indigo-200">Nöqtəni gözlərinlə izlə, başını tərpətmə. Qulaqcıq: səs sol–sağ növbələşir.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!playing) getCtx();
            setPlaying((p) => !p);
          }}
          className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold shadow transition ${
            playing ? "bg-rose-500 hover:bg-rose-400" : "bg-teal-400 text-slate-900 hover:bg-teal-300"
          }`}
        >
          {playing ? "⏸ Dayandır" : "▶ Başlat"}
        </button>
      </div>

      <div className="relative mt-4 h-24 overflow-hidden rounded-2xl bg-slate-950/60 ring-1 ring-white/10">
        <div className="absolute inset-x-6 top-1/2 h-px bg-white/10" />
        <div
          className="absolute top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full text-center text-3xl text-teal-300"
          style={{
            width: size,
            height: size,
            left: playing && side === 1 ? `calc(100% - ${size + 8}px)` : "8px",
            transition: `left ${period}s ease-in-out`,
            background: ageGroup === "child" ? "transparent" : "radial-gradient(circle at 35% 30%, #99f6e4, #14b8a6 60%, #0f766e)",
            boxShadow: ageGroup === "child" ? "none" : "0 0 28px 6px rgba(45,212,191,0.45)",
            fontSize: ageGroup === "child" ? size * 0.85 : 0,
          }}
        >
          {SHAPES[ageGroup] === "●" ? "" : SHAPES[ageGroup]}
        </div>
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer select-none text-indigo-200">⚙ Parametrlər</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs text-indigo-200">Sürət: {period.toFixed(1)} san / tərəf</span>
            <input
              type="range"
              min={0.4}
              max={2.5}
              step={0.1}
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
              className="w-full accent-teal-400"
            />
          </label>
          <label className="block">
            <span className="text-xs text-indigo-200">Səs: {Math.round(volume * 100)}%</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-teal-400"
            />
          </label>
          <label className="block">
            <span className="text-xs text-indigo-200">Siqnal səsi</span>
            <select
              value={sound}
              onChange={(e) => setSound(e.target.value as SoundMode)}
              className="mt-1 w-full rounded-lg bg-slate-800 px-3 py-2 text-white"
            >
              <option value="ton">Yumşaq ton</option>
              <option value="klik">Klik</option>
              <option value="zəng">Zəng</option>
              <option value="səssiz">Yalnız görüntü</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-indigo-200">Fon səsi</span>
            <select
              value={ambient}
              onChange={(e) => setAmbient(e.target.value as Ambient)}
              className="mt-1 w-full rounded-lg bg-slate-800 px-3 py-2 text-white"
            >
              <option value="yoxdur">Yoxdur</option>
              <option value="yağış">Yağış</option>
              <option value="dəniz">Dəniz dalğası</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-indigo-200">
            <input type="checkbox" checked={vibrate} onChange={(e) => setVibrate(e.target.checked)} className="accent-teal-400" />
            Telefonda vibrasiya (taktil stimulyasiya)
          </label>
        </div>
      </details>
    </div>
  );
}
