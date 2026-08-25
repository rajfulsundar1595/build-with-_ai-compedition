import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { citizenRequests, InsertCitizenRequest, InsertPlanningArea, InsertPublicInvestmentRecord, InsertUser, planningAreas, publicInvestmentRecords, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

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
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  const values: InsertUser = { openId: user.openId, lastSignedIn: user.lastSignedIn ?? new Date() };
  const updateSet: Record<string, unknown> = { lastSignedIn: values.lastSignedIn };
  for (const field of ["name", "email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  values.role = user.role ?? (user.openId === ENV.ownerOpenId ? "admin" : "user");
  updateSet.role = values.role;
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function createCitizenRequest(request: InsertCitizenRequest) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(citizenRequests).values(request);
  return getCitizenRequestByReference(request.referenceId);
}

export async function getCitizenRequestByReference(referenceId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(citizenRequests).where(eq(citizenRequests.referenceId, referenceId)).limit(1);
  return result[0];
}

export async function listReviewerRequests() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(citizenRequests).orderBy(desc(citizenRequests.createdAt)).limit(100);
}

export async function listSafeSignalInputs() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      countryCode: citizenRequests.countryCode,
      planningArea: citizenRequests.planningArea,
      serviceCategory: citizenRequests.serviceCategory,
      sensitiveFlag: citizenRequests.sensitiveFlag,
      confidence: citizenRequests.confidence,
    })
    .from(citizenRequests);
}

export async function updateRequestAnalysis(
  referenceId: string,
  values: Pick<InsertCitizenRequest, "translatedText" | "summary" | "extractedNeeds" | "classification" | "confidence" | "sensitiveFlag" | "sensitivityReasons" | "analysisStatus">,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(citizenRequests).set(values).where(eq(citizenRequests.referenceId, referenceId));
  return getCitizenRequestByReference(referenceId);
}

export async function updateVoiceRetention(referenceId: string, values: Pick<InsertCitizenRequest, "audioStorageKey" | "audioContentType" | "audioUploadedBy" | "audioExpiresAt" | "audioRevokedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(citizenRequests).set(values).where(eq(citizenRequests.referenceId, referenceId));
  return getCitizenRequestByReference(referenceId);
}

export async function createPublicInvestmentRecord(record: InsertPublicInvestmentRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(publicInvestmentRecords).values(record);
  return listPublicInvestmentRecords(record.countryCode);
}

export async function listPublicInvestmentRecords(countryCode: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(publicInvestmentRecords).where(eq(publicInvestmentRecords.countryCode, countryCode)).orderBy(desc(publicInvestmentRecords.createdAt));
}

export async function createPlanningArea(area: InsertPlanningArea) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(planningAreas).values(area);
  return listPlanningAreas(area.countryCode);
}

export async function listPlanningAreas(countryCode: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(planningAreas).where(eq(planningAreas.countryCode, countryCode)).orderBy(desc(planningAreas.createdAt));
}
