import { describe, expect, it } from "vitest";
import { aggregateSafeSignals, calculatePriority } from "./planning";

describe("aggregateSafeSignals", () => {
  it("suppresses sensitive records and groups below the public threshold", () => {
    const signals = aggregateSafeSignals([
      { countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: false, confidence: 0.7 },
      { countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: false, confidence: 0.8 },
      { countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: false, confidence: 0.9 },
      { countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: false, confidence: 0.8 },
      { countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: false, confidence: 0.8 },
      { countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", sensitiveFlag: true, confidence: 0.9 },
    ]);
    expect(signals).toEqual([{ countryCode: "IN", planningArea: "North Cluster", serviceCategory: "Water & sanitation", requestCount: 5, averageConfidence: 0.8 }]);
  });
});

describe("calculatePriority", () => {
  it("returns a transparent weighted score and high-priority band", () => {
    const result = calculatePriority({ demand: 90, serviceGap: 80, equity: 85, urgency: 90, feasibility: 70, strategicFit: 80, evidenceQuality: 80 });
    expect(result.score).toBe(83.8);
    expect(result.band).toBe("High");
    expect(result.contributions).toHaveLength(7);
    expect(result.rationale).toContain("High priority");
  });
});
