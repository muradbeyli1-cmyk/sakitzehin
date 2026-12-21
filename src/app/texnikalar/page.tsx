import TechniqueLibrary from "@/components/TechniqueLibrary";
import { getCurrentClient } from "@/lib/data";
import type { AgeGroup } from "@/lib/measure";

export const dynamic = "force-dynamic";

export default async function TechniquesPage() {
  const client = await getCurrentClient();
  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-bold">Texnikalar kitabxanası</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Seanslardan kənarda da istifadə edə biləcəyiniz sakitləşdirici və şüuraltı ilə işləyən üsullar. Qulaqcıq taxın, rahat oturun və addım-addım
        gedin. Səsli rəhbəri açıb gözlərinizi yuma bilərsiniz.
      </p>
      <div className="mt-8">
        <TechniqueLibrary ageGroup={(client?.ageGroup as AgeGroup) ?? "adult"} />
      </div>
    </main>
  );
}
