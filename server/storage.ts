import { users, prophecies, type User, type InsertUser, type Prophecy, type InsertProphecy } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createProphecy(prophecy: InsertProphecy): Promise<Prophecy>;
  getProphecy(id: number): Promise<Prophecy | undefined>;
  getRecentProphecies(limit?: number): Promise<Prophecy[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createProphecy(prophecy: InsertProphecy): Promise<Prophecy> {
    const [result] = await db
      .insert(prophecies)
      .values(prophecy as any)
      .returning();
    return result;
  }

  async getProphecy(id: number): Promise<Prophecy | undefined> {
    const [prophecy] = await db.select().from(prophecies).where(eq(prophecies.id, id));
    return prophecy || undefined;
  }

  async getRecentProphecies(limit: number = 10): Promise<Prophecy[]> {
    return await db
      .select()
      .from(prophecies)
      .orderBy(desc(prophecies.createdAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
