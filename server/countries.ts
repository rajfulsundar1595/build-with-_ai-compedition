export type CountryProfile = {
  code: string;
  name: string;
  worldBankCode: string;
  planningAreaLabel: string;
  planningAreaExamples: string[];
  languages: Array<{ code: string; label: string }>;
};

/**
 * Initial BRICS deployment catalogue. Individual implementations can extend
 * language choices and upload approved administrative boundary features.
 */
export const bricsCountryProfiles: CountryProfile[] = [
  { code: "BR", name: "Brazil", worldBankCode: "BR", planningAreaLabel: "Municipality / district", planningAreaExamples: ["Municipality", "District", "Neighbourhood"], languages: [{ code: "pt", label: "Português" }, { code: "en", label: "English" }] },
  { code: "CN", name: "China", worldBankCode: "CN", planningAreaLabel: "Province / prefecture / county", planningAreaExamples: ["Province", "Prefecture", "County"], languages: [{ code: "zh", label: "中文" }, { code: "en", label: "English" }] },
  { code: "EG", name: "Egypt", worldBankCode: "EG", planningAreaLabel: "Governorate / district", planningAreaExamples: ["Governorate", "District", "Village"], languages: [{ code: "ar", label: "العربية" }, { code: "en", label: "English" }] },
  { code: "ET", name: "Ethiopia", worldBankCode: "ET", planningAreaLabel: "Region / woreda / kebele", planningAreaExamples: ["Region", "Woreda", "Kebele"], languages: [{ code: "am", label: "አማርኛ" }, { code: "om", label: "Afaan Oromoo" }, { code: "en", label: "English" }] },
  { code: "IN", name: "India", worldBankCode: "IN", planningAreaLabel: "State / district / ward", planningAreaExamples: ["State", "District", "Ward"], languages: [{ code: "hi", label: "हिन्दी" }, { code: "en", label: "English" }, { code: "bn", label: "বাংলা" }, { code: "ta", label: "தமிழ்" }, { code: "te", label: "తెలుగు" }] },
  { code: "ID", name: "Indonesia", worldBankCode: "ID", planningAreaLabel: "Province / regency / village", planningAreaExamples: ["Province", "Regency", "Village"], languages: [{ code: "id", label: "Bahasa Indonesia" }, { code: "en", label: "English" }] },
  { code: "IR", name: "Iran", worldBankCode: "IR", planningAreaLabel: "Province / county / district", planningAreaExamples: ["Province", "County", "District"], languages: [{ code: "fa", label: "فارسی" }, { code: "en", label: "English" }] },
  { code: "RU", name: "Russia", worldBankCode: "RU", planningAreaLabel: "Federal subject / district / settlement", planningAreaExamples: ["Federal subject", "District", "Settlement"], languages: [{ code: "ru", label: "Русский" }, { code: "en", label: "English" }] },
  { code: "SA", name: "Saudi Arabia", worldBankCode: "SA", planningAreaLabel: "Region / governorate / municipality", planningAreaExamples: ["Region", "Governorate", "Municipality"], languages: [{ code: "ar", label: "العربية" }, { code: "en", label: "English" }] },
  { code: "ZA", name: "South Africa", worldBankCode: "ZA", planningAreaLabel: "Province / municipality / ward", planningAreaExamples: ["Province", "Municipality", "Ward"], languages: [{ code: "en", label: "English" }, { code: "zu", label: "isiZulu" }, { code: "xh", label: "isiXhosa" }, { code: "af", label: "Afrikaans" }] },
  { code: "AE", name: "United Arab Emirates", worldBankCode: "AE", planningAreaLabel: "Emirate / municipality / community", planningAreaExamples: ["Emirate", "Municipality", "Community"], languages: [{ code: "ar", label: "العربية" }, { code: "en", label: "English" }] },
];

export function getCountryProfile(code: string) {
  return bricsCountryProfiles.find((country) => country.code === code.toUpperCase());
}
