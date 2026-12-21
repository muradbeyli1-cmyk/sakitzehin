import { redirect } from "next/navigation";
import IntakeForm from "@/components/IntakeForm";
import { getCurrentClient, getPrograms } from "@/lib/data";
import type { Track } from "@/lib/measure";

export const dynamic = "force-dynamic";

export default async function NewProgramPage({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  const client = await getCurrentClient();
  if (!client) redirect("/baslangic");
  const programs = await getPrograms(client.id);
  const activeTracks = programs.filter((p) => p.status === "active").map((p) => p.track);
  const available = (["trauma", "alcohol", "smoking"] as Track[]).filter((t) => !activeTracks.includes(t));
  if (available.length === 0) redirect("/panel");
  const sp = await searchParams;
  const initial = available.find((t) => t === sp.track);
  return (
    <main className="px-4 py-10">
      <IntakeForm existing={{ name: client.name, age: client.age }} availableTracks={available} initialTrack={initial} />
    </main>
  );
}
