import { cookies } from "next/headers";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { clients, programs, sessions, type Client, type Program, type SessionRow } from "@/db/schema";

export const COOKIE_NAME = "emdr_token";

export async function getCurrentClient(): Promise<Client | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const rows = await db.select().from(clients).where(eq(clients.token, token)).limit(1);
  return rows[0] ?? null;
}

export async function getPrograms(clientId: number): Promise<Program[]> {
  return db.select().from(programs).where(eq(programs.clientId, clientId)).orderBy(asc(programs.id));
}

export async function getProgramFull(
  clientId: number,
  programId: number,
): Promise<{ program: Program; sessions: SessionRow[] } | null> {
  const rows = await db
    .select()
    .from(programs)
    .where(and(eq(programs.id, programId), eq(programs.clientId, clientId)))
    .limit(1);
  const program = rows[0];
  if (!program) return null;
  const list = await db.select().from(sessions).where(eq(sessions.programId, programId)).orderBy(asc(sessions.number));
  return { program, sessions: list };
}
