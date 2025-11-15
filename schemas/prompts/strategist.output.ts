import { z } from "zod";

/**
 * Output schema for Strategist GPT
 */
export const StrategistOutputSchema = z.object({
  clarified_goal: z.string().describe("The real objective after clarification"),
  assumptions: z.array(z.string()).describe("Key assumptions identified"),
  options: z
    .array(
      z.object({
        name: z.string(),
        description: z.string(),
        pros: z.array(z.string()),
        cons: z.array(z.string()),
        effort: z.enum(["low", "medium", "high"]),
        impact: z.enum(["low", "medium", "high"]),
      })
    )
    .describe("Strategic options evaluated"),
  recommendation: z.object({
    option: z.string().describe("Recommended option name"),
    reasoning: z.string().describe("Why this option is best"),
    next_steps: z.array(z.string()).describe("Concrete action items"),
    risks: z.array(z.string()).describe("Key risks to monitor"),
  }),
});

export type StrategistOutput = z.infer<typeof StrategistOutputSchema>;
