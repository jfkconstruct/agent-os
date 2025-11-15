import { z } from "zod";

/**
 * Input schema for Research GPT
 */
export const ResearchInputSchema = z.object({
  topic: z.string().describe("The topic or question to research"),
  scope: z
    .enum(["narrow", "medium", "comprehensive"])
    .default("medium")
    .describe("How deep to go"),
  focus_areas: z
    .array(z.string())
    .optional()
    .describe("Specific aspects to focus on"),
  timeframe: z
    .string()
    .optional()
    .describe("Time period to focus on (e.g., 'last 2 years')"),
});

export type ResearchInput = z.infer<typeof ResearchInputSchema>;
