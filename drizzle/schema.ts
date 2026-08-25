import { boolean, float, int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing the Manus OAuth flow. Only authenticated admins can
 * access the reviewer and policymaker workspace.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const citizenRequests = mysqlTable("citizenRequests", {
  id: int("id").autoincrement().primaryKey(),
  referenceId: varchar("referenceId", { length: 32 }).notNull().unique(),
  originalText: text("originalText").notNull(),
  translatedText: text("translatedText"),
  summary: text("summary"),
  extractedNeeds: json("extractedNeeds"),
  preferredLanguage: varchar("preferredLanguage", { length: 32 }).notNull(),
  serviceCategory: varchar("serviceCategory", { length: 64 }).notNull(),
  countryCode: varchar("countryCode", { length: 3 }).notNull().default("IN"),
  planningArea: varchar("planningArea", { length: 120 }).notNull(),
  privateLocationHint: text("privateLocationHint"),
  submissionChannel: varchar("submissionChannel", { length: 32 }).notNull(),
  consentVersion: varchar("consentVersion", { length: 24 }).notNull(),
  consentGiven: boolean("consentGiven").notNull(),
  analysisStatus: mysqlEnum("analysisStatus", ["pending", "analysed", "needs_review"]).default("pending").notNull(),
  classification: varchar("classification", { length: 120 }),
  confidence: float("confidence"),
  sensitiveFlag: boolean("sensitiveFlag").default(false).notNull(),
  sensitivityReasons: text("sensitivityReasons"),
  reviewerNote: text("reviewerNote"),
  audioStorageKey: varchar("audioStorageKey", { length: 512 }),
  audioContentType: varchar("audioContentType", { length: 64 }),
  audioUploadedBy: varchar("audioUploadedBy", { length: 64 }),
  audioExpiresAt: timestamp("audioExpiresAt"),
  audioRevokedAt: timestamp("audioRevokedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const projectRecommendations = mysqlTable("projectRecommendations", {
  id: int("id").autoincrement().primaryKey(),
  planningArea: varchar("planningArea", { length: 120 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  sector: varchar("sector", { length: 64 }).notNull(),
  priorityScore: float("priorityScore").notNull(),
  priorityBand: mysqlEnum("priorityBand", ["High", "Medium", "Monitor"]).notNull(),
  factors: json("factors").notNull(),
  rationale: text("rationale").notNull(),
  status: mysqlEnum("status", ["draft", "under_review", "accepted", "deferred", "rejected"]).default("draft").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const decisionHistory = mysqlTable("decisionHistory", {
  id: int("id").autoincrement().primaryKey(),
  recommendationId: int("recommendationId").notNull(),
  action: varchar("action", { length: 64 }).notNull(),
  reason: text("reason").notNull(),
  actorOpenId: varchar("actorOpenId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const publicInvestmentRecords = mysqlTable("publicInvestmentRecords", {
  id: int("id").autoincrement().primaryKey(),
  countryCode: varchar("countryCode", { length: 3 }).notNull(),
  planningArea: varchar("planningArea", { length: 120 }).notNull(),
  sector: varchar("sector", { length: 64 }).notNull(),
  periodLabel: varchar("periodLabel", { length: 64 }).notNull(),
  amount: float("amount").notNull(),
  currency: varchar("currency", { length: 12 }).notNull(),
  sourceName: varchar("sourceName", { length: 255 }).notNull(),
  sourceUrl: text("sourceUrl"),
  approvedBy: varchar("approvedBy", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const planningAreas = mysqlTable("planningAreas", {
  id: int("id").autoincrement().primaryKey(),
  countryCode: varchar("countryCode", { length: 3 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  administrativeLevel: varchar("administrativeLevel", { length: 80 }).notNull(),
  geometryJson: json("geometryJson"),
  sourceName: varchar("sourceName", { length: 255 }).notNull(),
  sourceUrl: text("sourceUrl"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type CitizenRequest = typeof citizenRequests.$inferSelect;
export type InsertCitizenRequest = typeof citizenRequests.$inferInsert;
export type ProjectRecommendation = typeof projectRecommendations.$inferSelect;
export type DecisionHistory = typeof decisionHistory.$inferSelect;
export type PublicInvestmentRecord = typeof publicInvestmentRecords.$inferSelect;
export type InsertPublicInvestmentRecord = typeof publicInvestmentRecords.$inferInsert;
export type PlanningArea = typeof planningAreas.$inferSelect;
export type InsertPlanningArea = typeof planningAreas.$inferInsert;
