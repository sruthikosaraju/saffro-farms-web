
import { z } from 'zod';
import { analyzeInputSchema, ttsInputSchema, crops, districts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  options: {
    list: {
      method: 'GET' as const,
      path: '/api/options',
      responses: {
        200: z.object({
          crops: z.array(z.string()),
          districts: z.array(z.string()),
          soilTypes: z.array(z.string()),
          languages: z.array(z.string()),
        }),
      },
    },
  },
  analyze: {
    submit: {
      method: 'POST' as const,
      path: '/api/analyze',
      input: analyzeInputSchema,
      responses: {
        200: z.custom<any>(), // Typed as AnalysisResponse in implementation, using 'any' here to avoid duplicating complex interface in Zod
        400: errorSchemas.validation,
      },
    },
  },
  voice: {
    generate: {
      method: 'POST' as const,
      path: '/api/voice',
      input: ttsInputSchema,
      responses: {
        200: z.object({
          audioUrl: z.string(),
        }),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
