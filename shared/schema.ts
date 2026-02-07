import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const prophecies = pgTable("prophecies", {
  id: serial("id").primaryKey(),
  originalIdea: text("original_idea").notNull(),
  aiResponses: jsonb("ai_responses").notNull().$type<Array<{
    persona: string;
    color: string;
    suggestion: string;
    confidence?: string;
    sources?: string[];
  }>>(),
  consensus: text("consensus").notNull(),
  nanoPrompt: text("nano_prompt").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertProphecySchema = createInsertSchema(prophecies).omit({
  id: true,
  createdAt: true,
});

export type InsertProphecy = z.infer<typeof insertProphecySchema>;
export type Prophecy = typeof prophecies.$inferSelect;
