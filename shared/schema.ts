import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Habits table
export const habits = pgTable("habits", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  frequency: text("frequency").notNull(), // 'daily' or 'custom'
  days: integer("days").array(), // Array of day indices (0-6) for custom frequency. 0=Sunday
  archived: boolean("archived").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Completions/Logs table
export const logs = pgTable("habit_logs", {
  id: serial("id").primaryKey(),
  habitId: integer("habit_id").references(() => habits.id).notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  status: text("status").notNull(), // 'completed', 'skipped'
});

// Relations
export const habitsRelations = relations(habits, ({ many }) => ({
  logs: many(logs),
}));

export const logsRelations = relations(logs, ({ one }) => ({
  habit: one(habits, {
    fields: [logs.habitId],
    references: [habits.id],
  }),
}));

// Reviews table
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(), // YYYY-MM-DD (typically end of the week)
  answers: jsonb("answers").notNull(), // { 1: "answer", 2: "answer", ... }
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertHabitSchema = createInsertSchema(habits).omit({ 
  id: true, 
  createdAt: true, 
  archived: true 
});

export const insertLogSchema = createInsertSchema(logs).omit({ 
  id: true 
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true
});

// Types
export type Habit = typeof habits.$inferSelect;
export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Log = typeof logs.$inferSelect;
export type InsertLog = z.infer<typeof insertLogSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

// API Types
export type CreateHabitRequest = InsertHabit;
export type UpdateHabitRequest = Partial<InsertHabit>;
export type LogHabitRequest = InsertLog;
export type CreateReviewRequest = InsertReview;

export interface StatsResponse {
  habitId: number;
  completionRate: number;
  currentStreak: number;
  longestStreak: number;
  totalCompleted: number;
}
