import { z } from "zod";

/**
 * Input schema for Strategist GPT
 */
export const StrategistInputSchema = z.object({
  context: z.string().describe("Short description of the current situation or problem"),
  goal: z.string().describe("What you want to achieve"),
  constraints: z
    .array(z.string())
    .default([])
    .describe("Limitations, requirements, or non-negotiables"),
  resources: z
    .array(z.string())
    .default([])
    .describe("Available resources (time, money, people, skills, etc.)"),
  timeframe: z.string().optional().describe("Time constraint or deadline"),
});

export type StrategistInput = z.infer<typeof StrategistInputSchema>;
