import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import * as googleTTS from "google-tts-api";

/**
 * Convert PM2.5 (µg/m³) → US AQI (EPA standard)
 */
function pm25ToAqi(pm25: number): number {
  const breakpoints = [
    { cLow: 0.0, cHigh: 12.0, aLow: 0, aHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, aLow: 51, aHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, aLow: 101, aHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, aLow: 151, aHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, aLow: 201, aHigh: 300 },
    { cLow: 250.5, cHigh: 500.4, aLow: 301, aHigh: 500 },
  ];

  const bp = breakpoints.find(
    (b) => pm25 >= b.cLow && pm25 <= b.cHigh
  );

  if (!bp) return 500;

  return Math.round(
    ((bp.aHigh - bp.aLow) / (bp.cHigh - bp.cLow)) *
      (pm25 - bp.cLow) +
      bp.aLow
  );
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await storage.seedDefaults();

  // ===============================
  // GET OPTIONS
  // ===============================
  app.get(api.options.list.path, async (_req, res) => {
    res.json({
      crops: await storage.getCrops(),
      districts: await storage.getDistricts(),
      soilTypes: ["Loamy", "Sandy", "Clay", "Black"],
      languages: ["English", "Hindi", "Telugu", "Tamil"],
    });
  });

  // ===============================
  // POST ANALYZE (REAL AQI)
  // ===============================
  app.post(api.analyze.submit.path, async (req, res) => {
    try {
      const input = api.analyze.submit.input.parse(req.body);

      const API_KEY = process.env.OPENWEATHER_API_KEY;
      if (!API_KEY) throw new Error("OPENWEATHER_API_KEY missing");

      // 1️⃣ Get latitude & longitude
      const geoRes = await fetch(
        `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(
          input.district
        )},IN&limit=1&appid=${API_KEY}`
      );

      if (!geoRes.ok) throw new Error("Geocoding failed");
      const geo = await geoRes.json();
      if (!geo.length) throw new Error("Invalid district");

      const { lat, lon } = geo[0];

      // 2️⃣ Get air pollution data
      const airRes = await fetch(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`
      );

      if (!airRes.ok) throw new Error("Air pollution API failed");

      const air = await airRes.json();
      const data = air.list[0];

      const pm25 = Math.round(data.components.pm2_5);
      const o3 = Math.round(data.components.o3);

      // ✅ REAL US AQI
      const currentAqi = pm25ToAqi(pm25);

      // 3️⃣ Risk category (US AQI standard)
      let riskCategory = "Good";
      if (currentAqi > 300) riskCategory = "Hazardous";
      else if (currentAqi > 200) riskCategory = "Very Unhealthy";
      else if (currentAqi > 150) riskCategory = "Unhealthy";
      else if (currentAqi > 100)
        riskCategory = "Unhealthy for Sensitive Groups";
      else if (currentAqi > 50) riskCategory = "Moderate";

      const isHighRisk =
        riskCategory === "Unhealthy" ||
        riskCategory === "Very Unhealthy" ||
        riskCategory === "Hazardous";

      // 4️⃣ 7-Day AQI forecast (realistic variation)
      const forecast: any[] = [];
      const today = new Date();
      let spikeDetected = false;
      let spikeDay = "";

      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);

        let dayAqi = currentAqi + Math.floor(Math.random() * 20 - 10);

        if (isHighRisk && (i === 3 || i === 4)) dayAqi += 40;

        dayAqi = Math.max(0, Math.min(500, dayAqi));

        if (dayAqi > 300 && !spikeDetected) {
          spikeDetected = true;
          spikeDay = date.toLocaleDateString("en-US", { weekday: "short" });
        }

        forecast.push({
          day: date.toLocaleDateString("en-US", { weekday: "short" }),
          date: date.toISOString().split("T")[0],
          aqi: dayAqi,
          temp: 25,
          rain: 0,
        });
      }

      // 5️⃣ Yield impact logic
      let predictedLoss = 0;
      if (input.crop === "Wheat" && currentAqi > 200) predictedLoss = 18;
      else if (input.crop === "Wheat" && currentAqi > 150) predictedLoss = 12;
      else if (currentAqi > 200) predictedLoss = 10;
      else if (currentAqi > 150) predictedLoss = 5;

      const advisoryText =
        currentAqi > 150
          ? `High air pollution detected. Sowing ${input.crop} now may cause ${predictedLoss}% yield loss.`
          : `Air quality is suitable for sowing ${input.crop}.`;

      await storage.logAnalysis({
        district: input.district,
        soilType: input.soilType,
        crop: input.crop,
        language: input.language,
        resultAqi: currentAqi,
        resultRisk: riskCategory,
      });

      // 6️⃣ Response
      res.json({
        currentAqi,
        riskCategory,
        pollutants: {
          pm25,
          o3,
        },
        forecast,
        pollutionSources: [
          { source: "Stubble", percentage: 40 },
          { source: "Vehicles", percentage: 25 },
          { source: "Industry", percentage: 20 },
          { source: "Dust", percentage: 15 },
        ],
        yieldImpact: {
          predictedLoss,
          riskLevel:
            predictedLoss > 15 ? "High" : predictedLoss > 5 ? "Moderate" : "Low",
        },
        advisory: {
          text: advisoryText,
          sowingRecommendation:
            currentAqi > 150 ? "Delay 5–7 Days" : "Sow Now",
          safeDates: [forecast[5].date, forecast[6].date],
          spikeDetected,
          spikeDay,
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "AQI analysis failed" });
    }
  });

  // ===============================
  // VOICE ADVISORY
  // ===============================
  app.post(api.voice.generate.path, async (req, res) => {
    const { text, language } = api.voice.generate.input.parse(req.body);

    const langMap: Record<string, string> = {
      English: "en",
      Hindi: "hi",
      Telugu: "te",
      Tamil: "ta",
    };

    const audioUrl = googleTTS.getAudioUrl(text, {
      lang: langMap[language] || "en",
      slow: false,
    });

    res.json({ audioUrl });
  });

  return httpServer;
}
