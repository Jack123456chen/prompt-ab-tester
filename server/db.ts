import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get all test records for a user, ordered by creation time (newest first)
 */
export async function getUserTestRecords(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(testRecords)
    .where(eq(testRecords.userId, userId))
    .orderBy(desc(testRecords.createdAt));
}

/**
 * Get a single test record by ID
 */
export async function getTestRecordById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(testRecords).where(eq(testRecords.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Create a new test record
 */
export async function createTestRecord(record: InsertTestRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(testRecords).values(record);
  return result;
}

/**
 * Delete a test record
 */
export async function deleteTestRecord(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(testRecords).where(eq(testRecords.id, id));
}

/**
 * Get batch test job by ID
 */
export async function getBatchTestJobById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(batchTestJobs).where(eq(batchTestJobs.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Create a new batch test job
 */
export async function createBatchTestJob(job: InsertBatchTestJob) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(batchTestJobs).values(job);
  return result;
}

/**
 * Update batch test job status
 */
export async function updateBatchTestJob(id: number, updates: Partial<InsertBatchTestJob>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(batchTestJobs).set(updates).where(eq(batchTestJobs.id, id));
}

import { testRecords, InsertTestRecord, batchTestJobs, InsertBatchTestJob } from "../drizzle/schema";
