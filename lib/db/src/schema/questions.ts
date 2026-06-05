import { pgTable, text, serial, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const questionsTable = pgTable("questions", {
  id: serial("id").primaryKey(),
  orderNum: integer("order_num").notNull(),
  title: text("title").notNull(),
  difficulty: text("difficulty").notNull(), // 'easy' | 'medium' | 'hard'
  topic: text("topic").notNull(),
  description: text("description").notNull(),
  hint: text("hint"),
  tablesJson: jsonb("tables_json").notNull(), // TableSchema[]
  expectedSql: text("expected_sql").notNull(),
  setupSql: text("setup_sql").notNull(), // DDL + INSERT for sandbox schema
  schemaName: text("schema_name").notNull(), // e.g. 'q1_products'
});

export const insertQuestionSchema = createInsertSchema(questionsTable).omit({ id: true });
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questionsTable.$inferSelect;

export const userProgressTable = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  questionId: integer("question_id").notNull().references(() => questionsTable.id),
  solved: boolean("solved").notNull().default(false),
  attempts: integer("attempts").notNull().default(0),
  solvedAt: timestamp("solved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUserProgressSchema = createInsertSchema(userProgressTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type UserProgress = typeof userProgressTable.$inferSelect;
