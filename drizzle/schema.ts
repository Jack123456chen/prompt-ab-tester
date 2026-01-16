import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Test record table for storing A/B test information
 * Each record contains two prompts and their respective outputs
 */
export const testRecords = mysqlTable("testRecords", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  promptA: text("promptA").notNull(),
  promptB: text("promptB").notNull(),
  resultA: text("resultA").notNull(),
  resultB: text("resultB").notNull(),
  /** Optional: user's notes or comparison notes */
  notes: text("notes"),
  /** Test case name or title */
  testName: varchar("testName", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TestRecord = typeof testRecords.$inferSelect;
export type InsertTestRecord = typeof testRecords.$inferInsert;

/**
 * Batch test job tracking
 * Stores information about batch test uploads and their processing status
 */
export const batchTestJobs = mysqlTable("batchTestJobs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobName: varchar("jobName", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  totalTests: int("totalTests").notNull(),
  completedTests: int("completedTests").default(0).notNull(),
  failedTests: int("failedTests").default(0).notNull(),
  /** JSON array of test record IDs created from this batch */
  testRecordIds: text("testRecordIds"),
  /** Error message if job failed */
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BatchTestJob = typeof batchTestJobs.$inferSelect;
export type InsertBatchTestJob = typeof batchTestJobs.$inferInsert;