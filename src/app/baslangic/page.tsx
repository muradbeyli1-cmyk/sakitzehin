import { redirect } from "next/navigation";
import IntakeForm from "@/components/IntakeForm";
import { getCurrentClient } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function IntakePage() {
  const client = await getCurrentClient();
  if (client) redirect("/proqram/yeni");
  return (
    <main className="px-4 py-10">
      <IntakeForm existing={null} availableTracks={["trauma", "alcohol", "smoking"]} />
    </main>
  );
}
