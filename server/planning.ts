export const minimumPublicAggregate = 5;

export type SafeSignalInput = {
  countryCode: string;
  planningArea: string;
  serviceCategory: string;
  sensitiveFlag: boolean;
  confidence: number | null;
};

export type AggregateSignal = {
  countryCode: string;
  planningArea: string;
  serviceCategory: string;
  requestCount: number;
  averageConfidence: number;
};

/**
 * Produces area-level demand evidence only. It never includes text, reference
 * IDs, coordinates, private location hints, or any individual-level record.
 */
export function aggregateSafeSignals(
  requests: SafeSignalInput[],
  threshold = minimumPublicAggregate,
): AggregateSignal[] {
  const grouped = new Map<string, AggregateSignal & { confidenceTotal: number; confidenceCount: number }>();

  for (const request of requests) {
    if (request.sensitiveFlag) continue;
    const key = `${request.countryCode}::${request.planningArea}::${request.serviceCategory}`;
    const existing = grouped.get(key) ?? {
      countryCode: request.countryCode,
      planningArea: request.planningArea,
      serviceCategory: request.serviceCategory,
      requestCount: 0,
      averageConfidence: 0,
      confidenceTotal: 0,
      confidenceCount: 0,
    };
    existing.requestCount += 1;
    if (typeof request.confidence === "number") {
      existing.confidenceTotal += request.confidence;
      existing.confidenceCount += 1;
    }
    grouped.set(key, existing);
  }

  return Array.from(grouped.values())
    .filter((signal) => signal.requestCount >= threshold)
    .map(({ confidenceTotal, confidenceCount, ...signal }) => ({
      ...signal,
      averageConfidence: confidenceCount ? Number((confidenceTotal / confidenceCount).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.requestCount - a.requestCount);
}

export type PriorityFactors = {
  demand: number;
  serviceGap: number;
  equity: number;
  urgency: number;
  feasibility: number;
  strategicFit: number;
  evidenceQuality: number;
};

export type PriorityResult = {
  score: number;
  band: "High" | "Medium" | "Monitor";
  contributions: Array<{ label: string; score: number; weight: number; contribution: number }>;
  rationale: string;
};

const factorDefinitions: Array<{ key: keyof PriorityFactors; label: string; weight: number }> = [
  { key: "demand", label: "Demand", weight: 0.25 },
  { key: "serviceGap", label: "Service gap", weight: 0.2 },
  { key: "equity", label: "Equity", weight: 0.15 },
  { key: "urgency", label: "Urgency", weight: 0.15 },
  { key: "feasibility", label: "Feasibility", weight: 0.1 },
  { key: "strategicFit", label: "Strategic fit", weight: 0.1 },
  { key: "evidenceQuality", label: "Evidence quality", weight: 0.05 },
];

export function calculatePriority(factors: PriorityFactors): PriorityResult {
  const contributions = factorDefinitions.map(({ key, label, weight }) => {
    const score = Math.max(0, Math.min(100, factors[key]));
    return { label, score, weight, contribution: Number((score * weight).toFixed(1)) };
  });
  const score = Number(contributions.reduce((total, item) => total + item.contribution, 0).toFixed(1));
  const band = score >= 75 ? "High" : score >= 50 ? "Medium" : "Monitor";
  const strongest = [...contributions].sort((a, b) => b.contribution - a.contribution).slice(0, 2);
  return {
    score,
    band,
    contributions,
    rationale: `${band} priority because ${strongest.map((item) => `${item.label.toLowerCase()} contributes ${item.contribution} points`).join(" and ")}.`,
  };
}
