export interface PlantFormData {
  name: string;
  species: string;
  location: string;
  wateringFrequency: number;
  description: string;
  image: string;
  careLevel: "easy" | "medium" | "hard";
  lightNeeds: "low" | "medium" | "high";
  waterNeeds: "low" | "medium" | "high";
  temperatureMin: number;
  temperatureMax: number;
  humidity: number;
  careTips: string[];
  status: "healthy" | "needs_care" | "sick";
}

export const DEFAULT_CARE_TIPS = [
  "保持土壤适度湿润",
  "提供适当的光照",
  "定期检查植物状态",
];
