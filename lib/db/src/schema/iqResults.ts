import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const iqResultsTable = pgTable("iq_results", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  score: integer("score").notNull(),
  iqScore: integer("iq_score").notNull(),
  correctAnswers: integer("correct_answers").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  timeTakenSeconds: integer("time_taken_seconds").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertIqResultSchema = createInsertSchema(iqResultsTable).omit({ id: true, createdAt: true });
export type InsertIqResult = z.infer<typeof insertIqResultSchema>;
export type IqResult = typeof iqResultsTable.$inferSelect;
