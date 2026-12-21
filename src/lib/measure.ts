// Ölçmə, indeks hesablaması və proqram qaydaları (həm server, həm client üçün təhlükəsiz)

export type Track = "trauma" | "alcohol" | "smoking";
export type AgeGroup = "child" | "teen" | "adult" | "senior";

export const TRACKS: Record<
  Track,
  { name: string; short: string; emoji: string; color: string; desc: string; subject: string }
> = {
  trauma: {
    name: "Travma emalı proqramı",
    short: "Travma",
    emoji: "🕊️",
    color: "from-teal-500 to-cyan-600",
    desc: "Ağrılı xatirələrin, qorxu və təhlükə hissinin EMDR üslublu ikitərəfli stimulyasiya ilə emalı.",
    subject: "hadisə",
  },
  alcohol: {
    name: "Alkoqol asılılığının korreksiyası",
    short: "Alkoqol",
    emoji: "🍃",
    color: "from-indigo-500 to-violet-600",
    desc: "İçki istəyinin (craving), tetikleyicilərin və arxasındakı yaralı xatirələrin emalı.",
    subject: "içki",
  },
  smoking: {
    name: "Siqaret asılılığının korreksiyası",
    short: "Siqaret",
    emoji: "🌬️",
    color: "from-sky-500 to-blue-600",
    desc: "Siqaret istəyinin, vərdiş zəncirinin və stress tetikleyicilərinin emalı.",
    subject: "siqaret",
  },
};

export const AGE_GROUPS: Record<AgeGroup, { label: string; range: string; emoji: string }> = {
  child: { label: "Uşaq", range: "6–12 yaş", emoji: "🧒" },
  teen: { label: "Yeniyetmə", range: "13–17 yaş", emoji: "🧑‍🎓" },
  adult: { label: "Yetkin", range: "18–59 yaş", emoji: "🧑" },
  senior: { label: "Yaşlı", range: "60+ yaş", emoji: "🧓" },
};

export function ageGroupOf(age: number): AgeGroup {
  if (age <= 12) return "child";
  if (age <= 17) return "teen";
  if (age <= 59) return "adult";
  return "senior";
}

export const SCALE_LABELS = ["Yoxdur", "Az", "Orta", "Güclü", "Çox güclü"];

export const SCALE_ITEMS: Record<Track, string[]> = {
  trauma: [
    "Xatirə gözümün önündə aydın şəkildə canlanır",
    "Bədənimdə gərginlik, ürək döyüntüsü və ya sıxılma hiss edirəm",
    "Qorxu və ya çarəsizlik hissi keçirirəm",
    "Özümü günahkar və ya utanc içində hiss edirəm",
    "Bu xatirədən qaçmaq, ona baxmamaq istəyirəm",
    "Diqqətimi cəmləmək və ya sakit qalmaq çətinləşir",
    "Özümü təhlükədə, “qarovulda” hiss edirəm",
    "Qəzəb, kədər və ya ağlamaq istəyi hiss edirəm",
  ],
  alcohol: [
    "İndi içki içmək istəyim nə qədər güclüdür",
    "İçki haqqında düşüncələr məni narahat edir",
    "Stress və ya pis əhval olanda içməyə meylim güclənir",
    "İçməsəm özümü gərgin və narahat hiss edirəm",
    "İçkini xatırladan yer, insan və ya səslər məndə istək yaradır",
    "İstəyi idarə edə bilməyəcəyimi hiss edirəm",
    "İçki ilə bağlı utanc və ya günah hissi keçirirəm",
    "Bədənimdə istək əlamətləri var (boğaz qurulması, əl gərginliyi, boşluq hissi)",
  ],
  smoking: [
    "İndi siqaret çəkmək istəyim nə qədər güclüdür",
    "Siqaret haqqında düşüncələr məni narahat edir",
    "Stress və ya pis əhval olanda çəkməyə meylim güclənir",
    "Çəkməsəm özümü əsəbi və narahat hiss edirəm",
    "Qəhvə, yemək, telefon və ya dostlar məndə siqaret istəyi yaradır",
    "İstəyi idarə edə bilməyəcəyimi hiss edirəm",
    "Siqaretlə bağlı utanc və ya günah hissi keçirirəm",
    "Bədənimdə istək əlamətləri var (əllərdə boşluq, ağızda istək, gərginlik)",
  ],
};

export const SCALE_QUESTION: Record<Track, string> = {
  trauma: "Hadisəni indi, bu anda xatırlayanda aşağıdakılar sizdə nə qədər güclüdür?",
  alcohol: "Bu anda aşağıdakılar sizdə nə qədər güclüdür?",
  smoking: "Bu anda aşağıdakılar sizdə nə qədər güclüdür?",
};

export function scalePercent(answers: number[]): number {
  if (!answers.length) return 0;
  const sum = answers.reduce((a, b) => a + b, 0);
  return Math.round((sum / (answers.length * 4)) * 100);
}

/** Əsas “Narahatlıq indeksi”: 60% simptom şkalası + 40% SUDS (0–10) */
export function distressIndex(scalePct: number, suds: number): number {
  return Math.round(0.6 * scalePct + 0.4 * suds * 10);
}

export function reductionPct(baseline: number, current: number): number {
  if (baseline <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(((baseline - current) / baseline) * 100)));
}

export function severityLabel(index: number): { label: string; color: string } {
  if (index < 15) return { label: "Minimal", color: "text-emerald-600" };
  if (index < 35) return { label: "Yüngül", color: "text-lime-600" };
  if (index < 55) return { label: "Orta", color: "text-amber-600" };
  if (index < 75) return { label: "Yüksək", color: "text-orange-600" };
  return { label: "Çox yüksək", color: "text-red-600" };
}

export const SUDS_LABELS: Record<number, string> = {
  0: "Tam sakit",
  2: "Yüngül narahatlıq",
  5: "Orta, dözümlü",
  8: "Çox ağır",
  10: "Dözülməz",
};

// ---------- Skrininq (asılılıq proqramları) ----------
export type ScreenQ = { key: string; text: string; options: { label: string; value: number }[] };

export const SCREENING: Record<Track, { title: string; questions: ScreenQ[] } | null> = {
  trauma: null,
  alcohol: {
    title: "AUDIT-C skrininqi (alkoqol istifadəsi)",
    questions: [
      {
        key: "a1",
        text: "Nə qədər tez-tez alkoqollu içki qəbul edirsiniz?",
        options: [
          { label: "Heç vaxt", value: 0 },
          { label: "Ayda bir dəfə və ya az", value: 1 },
          { label: "Ayda 2–4 dəfə", value: 2 },
          { label: "Həftədə 2–3 dəfə", value: 3 },
          { label: "Həftədə 4 dəfə və ya çox", value: 4 },
        ],
      },
      {
        key: "a2",
        text: "Adətən bir dəfədə neçə porsiya (qədəh/şüşə pivə) içirsiniz?",
        options: [
          { label: "1–2", value: 0 },
          { label: "3–4", value: 1 },
          { label: "5–6", value: 2 },
          { label: "7–9", value: 3 },
          { label: "10 və daha çox", value: 4 },
        ],
      },
      {
        key: "a3",
        text: "Bir dəfədə 6 və daha çox porsiya nə tez-tez içirsiniz?",
        options: [
          { label: "Heç vaxt", value: 0 },
          { label: "Ayda bir dəfədən az", value: 1 },
          { label: "Ayda bir dəfə", value: 2 },
          { label: "Həftədə bir dəfə", value: 3 },
          { label: "Hər gün və ya demək olar hər gün", value: 4 },
        ],
      },
    ],
  },
  smoking: {
    title: "Fagerström qısa testi (nikotin asılılığı)",
    questions: [
      {
        key: "s1",
        text: "Oyandıqdan sonra ilk siqareti nə vaxt çəkirsiniz?",
        options: [
          { label: "60 dəqiqədən sonra", value: 0 },
          { label: "31–60 dəqiqə sonra", value: 1 },
          { label: "6–30 dəqiqə sonra", value: 2 },
          { label: "İlk 5 dəqiqə ərzində", value: 3 },
        ],
      },
      {
        key: "s2",
        text: "Gündə neçə siqaret çəkirsiniz?",
        options: [
          { label: "10 və ya az", value: 0 },
          { label: "11–20", value: 1 },
          { label: "21–30", value: 2 },
          { label: "31 və daha çox", value: 3 },
        ],
      },
    ],
  },
};

export function screeningResult(track: Track, values: Record<string, number>): { score: number; label: string } | null {
  if (track === "trauma") return null;
  const score = Object.values(values).reduce((a, b) => a + b, 0);
  if (track === "alcohol") {
    if (score >= 8) return { score, label: `AUDIT-C: ${score}/12 — yüksək risk` };
    if (score >= 4) return { score, label: `AUDIT-C: ${score}/12 — riskli istifadə` };
    return { score, label: `AUDIT-C: ${score}/12 — aşağı risk` };
  }
  if (score >= 5) return { score, label: `Fagerström: ${score}/6 — yüksək asılılıq` };
  if (score >= 3) return { score, label: `Fagerström: ${score}/6 — orta asılılıq` };
  return { score, label: `Fagerström: ${score}/6 — aşağı asılılıq` };
}

// ---------- Proqramın gedişi və erkən bitmə qaydaları ----------
export const MIN_SESSIONS = 16;
export const MAX_SESSIONS = 20;
export const EARLY_MIN = 8;
export const SESSION_MINUTES = 50;

export type SessionLite = {
  number: number;
  sudsAfter: number;
  indexAfter: number;
  indexBefore: number;
  sudsBefore: number;
};

export type Progress = {
  completed: number;
  currentIndex: number;
  currentSuds: number;
  reduction: number;
  canFinishEarly: boolean;
  canFinishPlanned: boolean;
  mustFinish: boolean;
  extended: boolean;
  totalPlanned: number;
  nextNumber: number | null;
  message: string;
};

export function computeProgress(baselineIndex: number, sessions: SessionLite[]): Progress {
  const sorted = [...sessions].sort((a, b) => a.number - b.number);
  const completed = sorted.length;
  const last = sorted[completed - 1];
  const currentIndex = last ? last.indexAfter : baselineIndex;
  const currentSuds = last ? last.sudsAfter : 10;
  const reduction = reductionPct(baselineIndex, currentIndex);

  const lastTwo = sorted.slice(-2);
  const stableLow =
    lastTwo.length === 2 &&
    lastTwo.every((s) => reductionPct(baselineIndex, s.indexAfter) >= 80 && s.sudsAfter <= 1);

  const canFinishEarly = completed >= EARLY_MIN && completed < MIN_SESSIONS && stableLow;
  const plannedOk = last ? reduction >= 70 && last.sudsAfter <= 2 : false;
  const canFinishPlanned = completed >= MIN_SESSIONS && (plannedOk || completed >= MAX_SESSIONS);
  const mustFinish = completed >= MAX_SESSIONS;
  const extended = completed >= MIN_SESSIONS && !plannedOk;
  const totalPlanned = extended || completed > MIN_SESSIONS ? MAX_SESSIONS : MIN_SESSIONS;
  const nextNumber = mustFinish ? null : completed + 1;

  let message = "";
  if (completed === 0) message = "Proqram başlayır. İlk seansda təhlükəsizlik resursunuzu quracağıq.";
  else if (canFinishEarly)
    message = "Əla nəticə! Göstəriciləriniz ardıcıl iki seansda ilkin səviyyənin 20%-nə düşüb. Proqramı erkən yekunlaşdıra bilərsiniz.";
  else if (mustFinish) message = "20 seanslıq proqram tamamlandı. Yekun hesabatı hazırlaya bilərsiniz.";
  else if (completed >= MIN_SESSIONS && plannedOk)
    message = "16 seans tamamlandı və hədəf nəticəyə çatdınız. Proqramı yekunlaşdıra və ya möhkəmləndirmə üçün davam edə bilərsiniz.";
  else if (completed >= MIN_SESSIONS)
    message = "Nəticə hələ tam möhkəmlənməyib — proqram avtomatik olaraq 20 seansadək uzadılır.";
  else message = `Proqram ${MIN_SESSIONS} seansdır. Əgər göstəricilər tez azalarsa, ${EARLY_MIN}-ci seansdan sonra erkən bitirmək mümkündür.`;

  return {
    completed,
    currentIndex,
    currentSuds,
    reduction,
    canFinishEarly,
    canFinishPlanned,
    mustFinish,
    extended,
    totalPlanned,
    nextNumber,
    message,
  };
}

export function formatDate(d: Date | string | null | undefined): string {
  if (!d) return "—";
  const date = new Date(d);
  return date.toLocaleDateString("az-AZ", { day: "2-digit", month: "long", year: "numeric" });
}
