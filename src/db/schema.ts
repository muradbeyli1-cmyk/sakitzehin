import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  ageGroup: text("age_group").notNull(), // child | teen | adult | senior
  guardianName: text("guardian_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const programs = pgTable("programs", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  track: text("track").notNull(), // trauma | alcohol | smoking
  status: text("status").notNull().default("active"), // active | completed
  completionType: text("completion_type"), // early | planned | extended
  focus: text("focus"), // müştərinin qısa təsviri (hadisə / istifadə forması)
  negativeBelief: text("negative_belief"),
  positiveBelief: text("positive_belief"),
  baselineScale: integer("baseline_scale").notNull(),
  baselineSuds: integer("baseline_suds").notNull(),
  baselineIndex: integer("baseline_index").notNull(),
  baselineAnswers: jsonb("baseline_answers").$type<number[]>().notNull(),
  screening: jsonb("screening").$type<Record<string, number>>(),
  screeningLabel: text("screening_label"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  psychologistName: text("psychologist_name"),
  psychologistLicense: text("psychologist_license"),
  psychologistComment: text("psychologist_comment"),
  signatureData: text("signature_data"),
  signedAt: timestamp("signed_at"),
});

export const sessions = pgTable(
  "sessions",
  {
    id: serial("id").primaryKey(),
    programId: integer("program_id")
      .notNull()
      .references(() => programs.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    sudsBefore: integer("suds_before").notNull(),
    sudsAfter: integer("suds_after").notNull(),
    scaleBefore: integer("scale_before").notNull(),
    scaleAfter: integer("scale_after").notNull(),
    indexBefore: integer("index_before").notNull(),
    indexAfter: integer("index_after").notNull(),
    vocAfter: integer("voc_after"),
    tasksDone: jsonb("tasks_done").$type<string[]>().notNull(),
    note: text("note"),
    durationSec: integer("duration_sec").notNull(),
    completedAt: timestamp("completed_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("sessions_program_number_idx").on(t.programId, t.number)],
);

export type Client = typeof clients.$inferSelect;
export type Program = typeof programs.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
