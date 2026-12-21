import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SiteNav from "@/components/SiteNav";
import { getCurrentClient } from "@/lib/data";

export const metadata: Metadata = {
  title: "Sakit Zehin — EMDR üslublu travma və asılılıq proqramı",
  description:
    "16–20 seanslıq EMDR üslublu proqram: travma emalı, alkoqol və siqaret asılılığının korreksiyası. Ölçmə, qrafik və psixoloq imzalı hesabat.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: ReactNode }) {
  const client = await getCurrentClient();
  return (
    <html lang="az">
      <body className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-teal-50/40 text-slate-900 antialiased">
        <SiteNav hasClient={!!client} name={client?.name} />
        {children}
      </body>
    </html>
  );
}
