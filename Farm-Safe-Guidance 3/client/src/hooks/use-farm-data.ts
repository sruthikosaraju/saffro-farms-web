import { useQuery, useMutation } from "@tanstack/react-query";
import { api, type AnalyzeInput, type AnalysisResponse, type TtsInput } from "@shared/routes";

// GET /api/options
export function useOptions() {
  return useQuery({
    queryKey: [api.options.list.path],
    queryFn: async () => {
      const res = await fetch(api.options.list.path);
      if (!res.ok) throw new Error("Failed to fetch options");
      // Using direct api response schema matching
      return api.options.list.responses[200].parse(await res.json());
    },
  });
}

// POST /api/analyze
export function useAnalyze() {
  return useMutation({
    mutationFn: async (data: AnalyzeInput) => {
      const validated = api.analyze.submit.input.parse(data);
      const res = await fetch(api.analyze.submit.path, {
        method: api.analyze.submit.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.analyze.submit.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Analysis failed");
      }

      // We return 'any' in the route definition to avoid duplication,
      // but here we cast to the full AnalysisResponse interface for type safety in UI
      return (await res.json()) as AnalysisResponse;
    },
  });
}

// POST /api/voice
export function useVoice() {
  return useMutation({
    mutationFn: async (data: TtsInput) => {
      const validated = api.voice.generate.input.parse(data);
      const res = await fetch(api.voice.generate.path, {
        method: api.voice.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) throw new Error("Voice generation failed");
      return api.voice.generate.responses[200].parse(await res.json());
    },
  });
}