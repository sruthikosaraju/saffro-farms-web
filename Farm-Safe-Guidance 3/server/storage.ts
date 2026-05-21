// server/storage.ts
type AnalysisLog = {
  district: string;
  soilType: string;
  crop: string;
  language: string;
  resultAqi: number;
  resultRisk: string;
};

const crops = ["Wheat", "Rice", "Millets", "Pulses"];
const districts = [
  "Delhi",
  "Hyderabad",
  "Amritsar",
  "Ludhiana",
  "Patiala",
];

const analysisLogs: AnalysisLog[] = [];

export const storage = {
  async seedDefaults() {
    // no-op (nothing to seed)
    return;
  },

  async getCrops() {
    return crops;
  },

  async getDistricts() {
    return districts;
  },

  async logAnalysis(log: AnalysisLog) {
    analysisLogs.push({
      ...log,
      resultAqi: Math.round(log.resultAqi),
    });
    return;
  },

  async getLogs() {
    return analysisLogs;
  },
};
