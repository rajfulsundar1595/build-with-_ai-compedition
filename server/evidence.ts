import { getCountryProfile } from "./countries";

const indicators = [
  { code: "SP.POP.TOTL", label: "Population", unit: "people" },
  { code: "SP.URB.TOTL.IN.ZS", label: "Urban population", unit: "% of population" },
  { code: "SP.POP.0014.TO.ZS", label: "Population ages 0–14", unit: "% of population" },
] as const;

type WorldBankRecord = { date: string; value: number | null };

async function latestIndicator(countryCode: string, indicator: typeof indicators[number]) {
  const response = await fetch(`https://api.worldbank.org/v2/country/${countryCode}/indicator/${indicator.code}?format=json&per_page=60`);
  if (!response.ok) throw new Error(`World Bank indicator request failed (${response.status})`);
  const data = await response.json() as [unknown, WorldBankRecord[] | null];
  const latest = (data[1] ?? []).find((record) => typeof record.value === "number");
  return { ...indicator, value: latest?.value ?? null, year: latest?.date ?? null, source: "World Bank World Development Indicators" };
}

export async function getCountryDemographicSnapshot(countryCode: string) {
  const profile = getCountryProfile(countryCode);
  if (!profile) throw new Error("Unsupported BRICS country profile");
  const results = await Promise.allSettled(indicators.map((indicator) => latestIndicator(profile.worldBankCode, indicator)));
  return {
    country: { code: profile.code, name: profile.name },
    indicators: results.map((result, index) => result.status === "fulfilled" ? result.value : { ...indicators[index], value: null, year: null, source: "World Bank World Development Indicators", unavailable: true }),
  };
}
