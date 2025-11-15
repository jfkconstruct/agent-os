import { z } from "zod";

/**
 * Output schema for UI/UX Designer
 */
export const UIUXOutputSchema = z.object({
  user_flow: z
    .array(
      z.object({
        step: z.number(),
        screen: z.string(),
        user_action: z.string(),
        system_response: z.string(),
        notes: z.string().optional(),
      })
    )
    .describe("Step-by-step user flow"),
  design_decisions: z
    .array(
      z.object({
        decision: z.string(),
        rationale: z.string(),
        ux_principle: z.string(),
      })
    )
    .describe("Key design decisions with justifications"),
  usability_issues: z
    .array(
      z.object({
        issue: z.string(),
        severity: z.enum(["critical", "major", "minor"]),
        recommendation: z.string(),
      })
    )
    .optional()
    .describe("Identified usability issues (for audits)"),
  ui_elements: z
    .array(
      z.object({
        element: z.string(),
        description: z.string(),
        interaction: z.string(),
      })
    )
    .describe("Key UI elements and interactions"),
  next_steps: z.array(z.string()).describe("Recommended next steps for implementation"),
});

export type UIUXOutput = z.infer<typeof UIUXOutputSchema>;
