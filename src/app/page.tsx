import Link from "next/link";
import { getCurrentClient } from "@/lib/data";
import { AGE_GROUPS, TRACKS, type Track } from "@/lib/measure";
import { TECHNIQUES } from "@/lib/techniques";

export const dynamic = "force-dynamic";

const PHASES = [
  ["Qarşılama + giriş ölçməsi", "5 dəq", "SUDS və simptom şkalası"],
  ["Sabitləşmə", "7 dəq", "Seansın öz texnikası: təhlükəsiz məkan, kəpənək, nəfəs…"],
  ["Əsas emal (BLS)", "18 dəq", "Gözlə izləmə + qulaqcıqla sol-sağ səs"],
  ["Şüuraltı tapşırığı", "8 dəq", "Pilləkən, daxili ev, daxili uşaq, kinoteatr…"],
  ["İnanc quraşdırma + bədən skanı", "5 dəq", "Müsbət inancın möhkəmlənməsi"],
  ["Bağlanış", "4 dəq", "Konteyner, nəfəs, evə tapşırıq"],
  ["Yekun ölçmə", "3 dəq", "Faiz və qrafiklə nəticə"],
];

export default async function HomePage() {
  const client = await getCurrentClient();
  const cta = client ? "/panel" : "/baslangic";
  const ctaLabel = client ? "Panelə keç" : "İlkin ölçmə ilə başla";

  return (
    <main>
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-teal-900 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:py-24">
          <p className="inline-block rounded-full bg-white/10 px-4 py-1 text-sm text-teal-200">EMDR üslublu · 6–110 yaş · 50 dəqiqəlik seanslar</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
            Travmanı <span className="text-teal-300">addım-addım</span> sakitləşdirin, nəticəni <span className="text-teal-300">rəqəmlə</span> görün
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-slate-200">
            16–20 seanslıq strukturlaşdırılmış proqram: giriş ölçməsi, hər seansda ikitərəfli stimulyasiya (görüntü + qulaqcıq),
            şüuraltı tapşırıqları, faizlə və qrafiklə nəticə və sonda psixoloqun imzası ilə inkişaf hesabatı.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={cta} className="rounded-full bg-teal-400 px-7 py-3.5 font-semibold text-slate-900 shadow-lg hover:bg-teal-300">
              {ctaLabel} →
            </Link>
            <Link href="/texnikalar" className="rounded-full bg-white/10 px-7 py-3.5 font-semibold text-white ring-1 ring-white/30 hover:bg-white/20">
              Texnikalar kitabxanası
            </Link>
          </div>
          <div className="mt-10 grid max-w-2xl grid-cols-3 gap-4 text-center">
            {[
              ["16–20", "seans paketi"],
              ["50 dəq", "hər seans"],
              ["−80%", "erkən bitmə meyarı"],
            ].map(([a, b]) => (
              <div key={b} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
                <p className="text-2xl font-bold text-teal-300">{a}</p>
                <p className="text-xs text-slate-300">{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">Üç proqram — eyni ölçülə bilən qayda</h2>
        <p className="mt-2 text-slate-600">Hər proqram giriş ölçməsi ilə başlayır, hər seans sonunda ölçülür və yekun hesabatla bitir.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {(Object.keys(TRACKS) as Track[]).map((t) => (
            <div key={t} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <div className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${TRACKS[t].color} text-3xl`}>{TRACKS[t].emoji}</div>
              <h3 className="mt-4 text-lg font-semibold">{TRACKS[t].name}</h3>
              <p className="mt-2 text-sm text-slate-600">{TRACKS[t].desc}</p>
              <p className="mt-3 text-xs text-slate-500">
                {t === "trauma" ? "Yaş: 6+ (uşaqlar üçün oyunvari dil)" : "Yaş: 13+ · AUDIT-C / Fagerström skrininqi"}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 py-14 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold sm:text-3xl">50 dəqiqəlik seans necə keçir?</h2>
          <p className="mt-2 text-slate-300">EMDR-ın 8 mərhələsindən ilhamlanmış, hər seans üçün ayrıca tapşırıqlarla.</p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {PHASES.map(([t, m, d], i) => (
              <div key={t} className="flex items-start gap-4 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-400 font-bold text-slate-900">{i + 1}</span>
                <div>
                  <p className="font-semibold">
                    {t} <span className="ml-1 text-sm font-normal text-teal-300">· {m}</span>
                  </p>
                  <p className="text-sm text-slate-300">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-xl font-bold">📉 Ölçmə və erkən yekunlaşdırma</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>• <b>Narahatlıq indeksi</b> = 60% simptom şkalası + 40% SUDS (0–10).</li>
              <li>• Giriş və hər seansın əvvəlində/sonunda eyni ölçmə.</li>
              <li>• 8-ci seansdan sonra göstərici ardıcıl 2 seansda ilkin səviyyənin ≤20%-nə və SUDS ≤1-ə düşərsə — proqram <b>erkən bitə bilər</b>.</li>
              <li>• 16-cı seansda nəticə möhkəm deyilsə, proqram avtomatik <b>20 seansadək uzanır</b>.</li>
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-7 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-xl font-bold">✍️ Psixoloq imzalı hesabat</h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-700">
              <li>• Seans-seans inkişaf cədvəli və qrafik.</li>
              <li>• İlkin → yekun müqayisə, faizlə azalma.</li>
              <li>• Psixoloqun rəyi, lisenziya nömrəsi və əl ilə çəkilmiş imza.</li>
              <li>• Çap və ya PDF kimi saxlama.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-teal-50/60 py-14">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold sm:text-3xl">Əlavə üsullar ({TECHNIQUES.length} texnika)</h2>
          <p className="mt-2 text-slate-600">
            EMDR-dan başqa, elmi əsaslı dəstəkləyici üsullar: kəpənək qucaqlaşması, konteyner, 5-4-3-2-1, istək dalğası, EFT toxunuşları, mütərəqqi əzələ
            boşalması, daxili uşaq, gələcək şablonu, yuxu texnikası və s.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {TECHNIQUES.map((t) => (
              <span key={t.id} className="rounded-full bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200">
                {t.emoji} {t.title}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-bold sm:text-3xl">Hər yaş üçün uyğunlaşdırma</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(AGE_GROUPS).map(([k, g]) => (
            <div key={k} className="rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-slate-200">
              <div className="text-4xl">{g.emoji}</div>
              <p className="mt-2 font-semibold">{g.label}</p>
              <p className="text-xs text-slate-500">{g.range}</p>
              <p className="mt-2 text-xs text-slate-600">
                {k === "child" && "Ulduz hədəf, sadə izahlar, oyunvari dil, valideyn iştirakı"}
                {k === "teen" && "Qısa dəstlər, valideyn razılığı, texnologiya ilə uyğun"}
                {k === "adult" && "Tam protokol, geniş texnika seçimi"}
                {k === "senior" && "İri şrift, yavaş BLS sürəti, daha uzun fasilələr"}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-amber-50 p-6 text-sm text-amber-900 ring-1 ring-amber-200">
          <b>Vacib qeyd:</b> Bu proqram EMDR prinsiplərindən ilhamlanmış rəqəmsal dəstək alətidir və lisenziyalı psixoloq/psixiatrın klinik
          müalicəsini əvəz etmir. Ağır travma, intihar düşüncələri, psixoz və ya ağır alkoqol asılılığında mütləq mütəxəssis nəzarəti lazımdır.
          Təcili hallarda <b>112</b>.
        </div>
        <div className="mt-8 text-center">
          <Link href={cta} className="inline-block rounded-full bg-teal-600 px-8 py-4 text-lg font-semibold text-white shadow-lg hover:bg-teal-700">
            {ctaLabel} →
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-8 text-center text-xs text-slate-500">Sakit Zehin · EMDR üslublu dəstək proqramı</footer>
    </main>
  );
}
