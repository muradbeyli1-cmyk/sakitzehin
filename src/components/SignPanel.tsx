"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-full bg-slate-900 px-6 py-3 font-semibold text-white shadow hover:bg-slate-700 print:hidden"
    >
      🖨 Çap et / PDF saxla
    </button>
  );
}

export default function SignPanel({ programId, signed }: { programId: number; signed: boolean }) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [name, setName] = useState("");
  const [license, setLicense] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ratio = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    c.width = rect.width * ratio;
    c.height = rect.height * ratio;
    const ctx = c.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0f172a";
  }, [signed]);

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const ctx = e.currentTarget.getContext("2d")!;
    const { x, y } = pos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
    setHasInk(true);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = e.currentTarget.getContext("2d")!;
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };
  const up = () => {
    drawing.current = false;
  };
  const clear = () => {
    const c = canvasRef.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/programs/${programId}/sign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, license, comment, signature: canvasRef.current!.toDataURL("image/png") }),
    });
    if (res.ok) router.refresh();
    else {
      const d = await res.json().catch(() => ({}));
      setError(d.error ?? "Xəta baş verdi");
    }
    setBusy(false);
  };

  if (signed) {
    return (
      <button
        onClick={async () => {
          if (!confirm("İmza silinsin və hesabat yenidən imzalansın?")) return;
          await fetch(`/api/programs/${programId}/sign`, { method: "DELETE" });
          router.refresh();
        }}
        className="rounded-full bg-white px-5 py-2.5 text-sm font-medium text-slate-600 ring-1 ring-slate-300 print:hidden"
      >
        İmzanı yenilə
      </button>
    );
  }

  return (
    <div className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-200 print:hidden">
      <h3 className="text-lg font-bold text-slate-900">✍️ Psixoloq üçün: rəy və imza</h3>
      <p className="mt-1 text-sm text-slate-600">Hesabatı yoxladıqdan sonra rəyinizi yazın və barmaq / siçan / qələmlə imzalayın.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Psixoloqun adı, soyadı"
          className="rounded-xl border border-slate-300 px-4 py-3"
        />
        <input
          value={license}
          onChange={(e) => setLicense(e.target.value)}
          placeholder="Lisenziya / sertifikat №"
          className="rounded-xl border border-slate-300 px-4 py-3"
        />
      </div>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={4}
        placeholder="Psixoloqun klinik rəyi və tövsiyələri…"
        className="mt-4 w-full rounded-xl border border-slate-300 px-4 py-3"
      />
      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
          <span>İmza sahəsi</span>
          <button onClick={clear} className="text-teal-700 hover:underline">
            Təmizlə
          </button>
        </div>
        <canvas
          ref={canvasRef}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          className="h-40 w-full touch-none rounded-xl border-2 border-dashed border-slate-300 bg-white"
        />
      </div>
      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      <button
        disabled={busy || !hasInk || name.trim().length < 3}
        onClick={submit}
        className="mt-4 rounded-full bg-teal-600 px-7 py-3 font-semibold text-white shadow hover:bg-teal-700 disabled:opacity-40"
      >
        {busy ? "Yadda saxlanılır…" : "Hesabatı imzala"}
      </button>
    </div>
  );
}
