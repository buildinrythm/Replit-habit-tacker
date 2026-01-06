import { db } from "./db";
import {
  habits, logs, reviews,
  type Habit, type InsertHabit,
  type Log, type InsertLog,
  type Review, type InsertReview,
  type UpdateHabitRequest
} from "@shared/schema";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // Habits
  getHabits(): Promise<Habit[]>;
  getHabit(id: number): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: number, updates: UpdateHabitRequest): Promise<Habit>;
  deleteHabit(id: number): Promise<void>;

  // Logs
  getLogs(startDate?: string, endDate?: string): Promise<Log[]>;
  createLog(log: InsertLog): Promise<Log>;
  updateLogStatus(habitId: number, date: string, status: string): Promise<void>;
  deleteLog(habitId: number, date: string): Promise<void>;

  // Reviews
  getReviews(): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
}

export class DatabaseStorage implements IStorage {
  async getHabits(): Promise<Habit[]> {
    return await db.select().from(habits).orderBy(desc(habits.createdAt));
  }

  async getHabit(id: number): Promise<Habit | undefined> {
    const [habit] = await db.select().from(habits).where(eq(habits.id, id));
    return habit;
  }

  async createHabit(habit: InsertHabit): Promise<Habit> {
    const [newHabit] = await db.insert(habits).values(habit).returning();
    return newHabit;
  }

  async updateHabit(id: number, updates: UpdateHabitRequest): Promise<Habit> {
    const [updated] = await db.update(habits)
      .set(updates)
      .where(eq(habits.id, id))
      .returning();
    return updated;
  }

  async deleteHabit(id: number): Promise<void> {
    await db.delete(logs).where(eq(logs.habitId, id)); // Cascade delete logs
    await db.delete(habits).where(eq(habits.id, id));
  }

  async getLogs(startDate?: string, endDate?: string): Promise<Log[]> {
    if (startDate && endDate) {
      return await db.select()
        .from(logs)
        .where(and(gte(logs.date, startDate), lte(logs.date, endDate)));
    }
    return await db.select().from(logs);
  }

  async createLog(log: InsertLog): Promise<Log> {
    const [newLog] = await db.insert(logs).values(log).returning();
    return newLog;
  }

  async updateLogStatus(habitId: number, date: string, status: string): Promise<void> {
    // Check if exists
    const existing = await db.select().from(logs).where(and(eq(logs.habitId, habitId), eq(logs.date, date)));
    if (existing.length > 0) {
      await db.update(logs).set({ status }).where(eq(logs.id, existing[0].id));
    } else {
      await db.insert(logs).values({ habitId, date, status });
    }
  }

  async deleteLog(habitId: number, date: string): Promise<void> {
    await db.delete(logs).where(and(eq(logs.habitId, habitId), eq(logs.date, date)));
  }

  async getReviews(): Promise<Review[]> {
    return await db.select().from(reviews).orderBy(desc(reviews.date));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }
}

export const storage = new DatabaseStorage();
