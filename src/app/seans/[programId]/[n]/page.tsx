import { notFound, redirect } from "next/navigation";
import SessionRunner from "@/components/SessionRunner";
import { getCurrentClient, getProgramFull } from "@/lib/data";
import { computeProgress, type AgeGroup, type Track } from "@/lib/measure";
import { getPlan } from "@/lib/sessions-content";

export const dynamic = "force-dynamic";

export default async function SessionPage({ params }: { params: Promise<{ programId: string; n: string }> }) {
  const client = await getCurrentClient();
  if (!client) redirect("/baslangic");
  const { programId, n } = await params;
  const full = await getProgramFull(client.id, Number(programId));
  if (!full) notFound();
  const { program, sessions } = full;
  if (program.status !== "active") redirect(`/hesabat/${program.id}`);

  const number = Number(n);
  const prog = computeProgress(program.baselineIndex, sessions);
  if (prog.nextNumber !== number) redirect("/panel?p=" + program.id);

  const track = program.track as Track;
  const plan = getPlan(track, number);
  if (!plan) notFound();

  return (
    <main className="px-4 pb-10">
      <SessionRunner
        programId={program.id}
        track={track}
        ageGroup={client.ageGroup as AgeGroup}
        plan={plan}
        baselineIndex={program.baselineIndex}
        previous={sessions.map((s) => ({
          number: s.number,
          indexBefore: s.indexBefore,
          indexAfter: s.indexAfter,
          sudsBefore: s.sudsBefore,
          sudsAfter: s.sudsAfter,
        }))}
        personalBelief={track === "trauma" ? program.positiveBelief : null}
      />
    </main>
  );
}
