import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Habits
  app.get(api.habits.list.path, async (req, res) => {
    const habits = await storage.getHabits();
    res.json(habits);
  });

  app.post(api.habits.create.path, async (req, res) => {
    try {
      const input = api.habits.create.input.parse(req.body);
      const habit = await storage.createHabit(input);
      res.status(201).json(habit);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.habits.get.path, async (req, res) => {
    const habit = await storage.getHabit(Number(req.params.id));
    if (!habit) return res.status(404).json({ message: "Habit not found" });
    res.json(habit);
  });

  app.put(api.habits.update.path, async (req, res) => {
    const habit = await storage.updateHabit(Number(req.params.id), req.body);
    res.json(habit);
  });

  app.delete(api.habits.delete.path, async (req, res) => {
    await storage.deleteHabit(Number(req.params.id));
    res.status(204).send();
  });

  // Logs
  app.get(api.logs.list.path, async (req, res) => {
    const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
    const logs = await storage.getLogs(startDate, endDate);
    res.json(logs);
  });

  app.post(api.logs.create.path, async (req, res) => {
    const log = await storage.createLog(req.body);
    res.status(201).json(log);
  });

  app.post(api.logStatus.path, async (req, res) => {
    const { habitId, date, status } = req.body;
    if (status === 'empty') {
      await storage.deleteLog(habitId, date);
    } else {
      await storage.updateLogStatus(habitId, date, status);
    }
    res.json({ success: true });
  });

  // Reviews
  app.get(api.reviews.list.path, async (req, res) => {
    const reviews = await storage.getReviews();
    res.json(reviews);
  });

  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      const review = await storage.createReview(input);
      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.reviews.list.path, async (req, res) => {
    const reviews = await storage.getReviews();
    res.json(reviews);
  });

  app.post(api.reviews.create.path, async (req, res) => {
    try {
      const input = api.reviews.create.input.parse(req.body);
      const review = await storage.createReview(input);
      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  return httpServer;
}

// Seed function
async function seedDatabase() {
  const habits = await storage.getHabits();
  if (habits.length === 0) {
    await storage.createHabit({ name: "Drink Water", frequency: "daily", days: null });
    await storage.createHabit({ name: "Read 30 mins", frequency: "daily", days: null });
    await storage.createHabit({ name: "Exercise", frequency: "custom", days: [1, 3, 5] }); // Mon, Wed, Fri
  }
}

seedDatabase().catch(console.error);
