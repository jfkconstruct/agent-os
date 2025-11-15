import { z } from "zod";

/**
 * Output schema for Research GPT
 */
export const ResearchOutputSchema = z.object({
  executive_summary: z.string().describe("High-level summary of findings"),
  key_findings: z
    .array(
      z.object({
        finding: z.string(),
        confidence: z.enum(["high", "medium", "low"]),
        sources: z.array(z.string()),
      })
    )
    .describe("Main findings with confidence levels"),
  insights: z.array(z.string()).describe("Synthesized insights and patterns"),
  recommendations: z
    .array(z.string())
    .describe("Actionable recommendations based on research"),
  gaps: z.array(z.string()).describe("Information gaps or areas needing more research"),
  sources: z
    .array(
      z.object({
        title: z.string(),
        url: z.string().optional(),
        credibility: z.enum(["high", "medium", "low"]),
        notes: z.string().optional(),
      })
    )
    .describe("All sources used"),
});

export type ResearchOutput = z.infer<typeof ResearchOutputSchema>;
