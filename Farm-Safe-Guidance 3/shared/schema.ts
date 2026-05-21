
import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

// Store available options for dropdowns (could be seeded)
export const crops = pgTable("crops", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'cereal', 'pulse', 'millet'
  toleranceLevel: text("tolerance_level").notNull(), // 'low', 'moderate', 'high'
});

export const districts = pgTable("districts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  state: text("state").notNull(),
});

// Log analysis requests for analytics
export const analysisLogs = pgTable("analysis_logs", {
  id: serial("id").primaryKey(),
  district: text("district").notNull(),
  soilType: text("soil_type").notNull(),
  crop: text("crop").notNull(),
  language: text("language").notNull(),
  resultAqi: integer("result_aqi"),
  resultRisk: text("result_risk"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===
export const insertCropSchema = createInsertSchema(crops).omit({ id: true });
export const insertDistrictSchema = createInsertSchema(districts).omit({ id: true });
export const insertAnalysisLogSchema = createInsertSchema(analysisLogs).omit({ id: true, createdAt: true });

// === EXPLICIT API TYPES ===

export type Crop = typeof crops.$inferSelect;
export type District = typeof districts.$inferSelect;

// Input for Analysis
export const analyzeInputSchema = z.object({
  district: z.string(),
  soilType: z.enum(["Loamy", "Sandy", "Clay", "Black"]),
  crop: z.string(),
  language: z.enum(["English", "Hindi", "Telugu", "Tamil"]),
});
export type AnalyzeInput = z.infer<typeof analyzeInputSchema>;

// Response for Analysis
export interface DailyForecast {
  day: string;
  aqi: number;
  temp: number; // Celsius
  rain: number; // mm
  date: string;
}

export interface AnalysisResponse {
  currentAqi: number;
  riskCategory: "Low" | "Moderate" | "High" | "Severe";
  pollutants: {
    pm25: number;
    o3: number;
  };
  forecast: DailyForecast[]; // 7 days
  pollutionSources: {
    source: string;
    percentage: number;
  }[];
  yieldImpact: {
    predictedLoss: number; // percentage
    riskLevel: "Low" | "Moderate" | "High";
  };
  advisory: {
    text: string; // The text to be spoken/shown
    sowingRecommendation: "Sow Now" | "Delay 5-7 Days" | "Avoid Crop";
    safeDates: string[];
    spikeDetected: boolean;
    spikeDay?: string;
  };
}

// Input for TTS
export const ttsInputSchema = z.object({
  text: z.string(),
  language: z.string(), // 'en', 'hi', 'te', 'ta'
});
export type TtsInput = z.infer<typeof ttsInputSchema>;

export interface TtsResponse {
  audioUrl: string; // Base64 data URL or link to file
}
