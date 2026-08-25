import { beforeEach, describe, expect, it, vi } from "vitest";

const dbMocks = vi.hoisted(() => ({
  createCitizenRequest: vi.fn(),
  getCitizenRequestByReference: vi.fn(),
  listReviewerRequests: vi.fn(),
  listSafeSignalInputs: vi.fn(),
  updateRequestAnalysis: vi.fn(),
  updateVoiceRetention: vi.fn(),
  createPublicInvestmentRecord: vi.fn(),
  createPlanningArea: vi.fn(),
  listPublicInvestmentRecords: vi.fn(),
  listPlanningAreas: vi.fn(),
}));

vi.mock("./db", () => dbMocks);
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn(async () => ({
    choices: [{ message: { content: JSON.stringify({
      translatedText: "Water access has been interrupted near the clinic.",
      summary: "Water interruption affecting a clinic area.",
      extractedNeeds: ["Water reliability", "Urgent review"],
      classification: "Water & sanitation",
      confidence: 0.91,
      sensitiveFlag: false,
      sensitivityReasons: null,
      analysisStatus: "analysed",
    }) } }],
  })),
}));
vi.mock("./storage", () => ({ storagePut: vi.fn(async () => ({ key: "jansutra-voice/user/voice.webm", url: "/manus-storage/jansutra-voice/user/voice.webm" })), storageGetSignedUrl: vi.fn(async () => "https://signed.example/voice.webm") }));
vi.mock("./_core/voiceTranscription", () => ({ transcribeAudio: vi.fn(async () => ({ text: "The clinic access road is impassable after flooding." })) }));

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const now = new Date();
const adminContext = {
  user: { id: 1, openId: "admin", name: "Admin", email: "admin@example.org", loginMethod: "manus", role: "admin", createdAt: now, updatedAt: now, lastSignedIn: now },
  req: { protocol: "https", headers: {} },
  res: { clearCookie: vi.fn() },
} as unknown as TrpcContext;

const publicContext = { user: null, req: { protocol: "https", headers: {} }, res: { clearCookie: vi.fn() } } as unknown as TrpcContext;
const residentContext = { user: { id: 2, openId: "resident", name: "Resident", email: "resident@example.org", loginMethod: "manus", role: "user", createdAt: now, updatedAt: now, lastSignedIn: now }, req: { protocol: "https", headers: {} }, res: { clearCookie: vi.fn() } } as unknown as TrpcContext;

describe("JanSutra request and planning procedures", () => {
  beforeEach(() => vi.clearAllMocks());

  it("submits a consented request with structured, reviewable analysis", async () => {
    dbMocks.createCitizenRequest.mockResolvedValue({ analysisStatus: "analysed" });
    const result = await appRouter.createCaller(publicContext).requests.submit({
      text: "The water point near the community clinic has been dry for two weeks.", countryCode: "IN", preferredLanguage: "en", serviceCategory: "Water & sanitation", planningArea: "North Cluster", submissionChannel: "text", consentVersion: "2026-08", consentGiven: true,
    });
    expect(result.referenceId).toMatch(/^JS-\d{4}-[A-Z0-9-]+$/);
    expect(result.status).toBe("analysed");
    expect(dbMocks.createCitizenRequest).toHaveBeenCalledWith(expect.objectContaining({ consentGiven: true, confidence: 0.91, summary: "Water interruption affecting a clinic area." }));
  });

  it("returns only protected tracking fields and no submission text", async () => {
    dbMocks.getCitizenRequestByReference.mockResolvedValue({ referenceId: "JS-2026-TRACK001", planningArea: "North Cluster", serviceCategory: "Water & sanitation", analysisStatus: "analysed", sensitiveFlag: false, createdAt: now, originalText: "private source text", privateLocationHint: "private landmark" });
    const result = await appRouter.createCaller(publicContext).requests.track({ referenceId: "JS-2026-TRACK001" });
    expect(result).toMatchObject({ referenceId: "JS-2026-TRACK001", planningArea: "North Cluster", serviceCategory: "Water & sanitation" });
    expect(result).not.toHaveProperty("originalText");
    expect(result).not.toHaveProperty("privateLocationHint");
  });

  it("returns only thresholded, non-sensitive public-safe signals", async () => {
    dbMocks.listSafeSignalInputs.mockResolvedValue([
      ...Array.from({ length: 5 }, () => ({ countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: false, confidence: 0.8 })),
      { countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: true, confidence: 0.9 },
      ...Array.from({ length: 5 }, () => ({ countryCode: "ZA", planningArea: "Coastal Ward", serviceCategory: "Health access", sensitiveFlag: false, confidence: 0.7 })),
    ]);
    const result = await appRouter.createCaller(publicContext).planner.safeSignals({ countryCode: "IN" });
    expect(result).toEqual([{ countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", requestCount: 5, averageConfidence: 0.8 }]);
  });

  it("gates detailed reviewer records to an administrator and preserves explicit priority factors", async () => {
    dbMocks.listReviewerRequests.mockResolvedValue([{ referenceId: "JS-2026-REVIEW01", analysisStatus: "needs_review" }]);
    const caller = appRouter.createCaller(adminContext);
    await expect(caller.planner.reviewerQueue()).resolves.toHaveLength(1);
    const priority = await caller.planner.priority({ demand: 80, serviceGap: 70, equity: 90, urgency: 60, feasibility: 70, strategicFit: 80, evidenceQuality: 90 });
    expect(priority.contributions).toHaveLength(7);
    expect(priority.rationale).toContain("priority because");
  });

  it("exposes the official BRICS country profiles and protects authenticated voice-file submission", async () => {
    const profiles = await appRouter.createCaller(publicContext).config.countries();
    expect(profiles).toHaveLength(11);
    expect(profiles.find((profile) => profile.code === "IN")?.languages.map((language) => language.code)).toContain("hi");
    dbMocks.createCitizenRequest.mockResolvedValue({ analysisStatus: "analysed" });
    const result = await appRouter.createCaller(residentContext).voice.submitFile({
      audioDataUrl: "data:audio/webm;base64,AAAAAAAAAAAAAAAAAAAAAA==", countryCode: "IN", preferredLanguage: "hi", serviceCategory: "Mobility & roads", planningArea: "North Cluster", consentVersion: "2026-08", consentGiven: true,
    });
    expect(result.referenceId).toMatch(/^JS-\d{4}-[A-Z0-9-]+$/);
    expect(dbMocks.createCitizenRequest).toHaveBeenCalledWith(expect.objectContaining({ audioStorageKey: expect.any(String), audioUploadedBy: "resident", audioExpiresAt: expect.any(Date), countryCode: "IN" }));
  });

  it("allows only administrators to retrieve a non-expired retained audio file", async () => {
    dbMocks.getCitizenRequestByReference.mockResolvedValue({ referenceId: "JS-2026-VOICE001", audioStorageKey: "jansutra-voice/resident/voice.webm", audioContentType: "audio/webm", audioExpiresAt: new Date(Date.now() + 60_000), audioRevokedAt: null });
    const result = await appRouter.createCaller(adminContext).voice.getForReview({ referenceId: "JS-2026-VOICE001" });
    expect(result).toMatchObject({ referenceId: "JS-2026-VOICE001", audioUrl: "https://signed.example/voice.webm", contentType: "audio/webm" });
    await expect(appRouter.createCaller(residentContext).voice.getForReview({ referenceId: "JS-2026-VOICE001" })).rejects.toThrow();
  });
});
