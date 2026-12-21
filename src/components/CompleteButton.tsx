"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CompleteButton({ programId, label }: { programId: number; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <button
        disabled={busy}
        onClick={async () => {
          if (!confirm("Proqramı yekunlaşdırmaq istəyirsiniz? Bundan sonra yekun hesabat hazırlanacaq.")) return;
          setBusy(true);
          const res = await fetch(`/api/programs/${programId}/complete`, { method: "POST" });
          if (res.ok) {
            router.push(`/hesabat/${programId}`);
            router.refresh();
          } else {
            const d = await res.json().catch(() => ({}));
            setErr(d.error ?? "Xəta");
            setBusy(false);
          }
        }}
        className="rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white shadow hover:bg-emerald-700 disabled:opacity-50"
      >
        {busy ? "…" : label}
      </button>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
    </div>
  );
}
