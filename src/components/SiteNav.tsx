"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function SiteNav({ hasClient, name }: { hasClient: boolean; name?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname.startsWith("/seans/")) return null; // seans zamanı diqqəti dağıtmayaq

  const link = (href: string, label: string) => (
    <Link
      href={href}
      className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
        pathname.startsWith(href) ? "bg-teal-600 text-white" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-indigo-500 text-white">◐</span>
          <span className="hidden sm:inline">Sakit Zehin · EMDR</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-1">
          {hasClient && link("/panel", "Panel")}
          {link("/texnikalar", "Texnikalar")}
          {hasClient && (
            <button
              onClick={async () => {
                if (!confirm(`${name ?? "Profil"} çıxış etsin? Məlumatlar yadda qalır, lakin bu cihazdan giriş üçün yeni profil lazım olacaq.`)) return;
                await fetch("/api/logout", { method: "POST" });
                router.push("/");
                router.refresh();
              }}
              className="rounded-full px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100"
            >
              Çıxış
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
