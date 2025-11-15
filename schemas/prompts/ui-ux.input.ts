import { z } from "zod";

/**
 * Input schema for UI/UX Designer
 */
export const UIUXInputSchema = z.object({
  task_type: z
    .enum(["new_flow", "audit", "redesign", "optimization"])
    .describe("Type of design task"),
  description: z.string().describe("Description of the feature or flow"),
  user_context: z.string().optional().describe("Who are the users and what's their context?"),
  business_goals: z
    .array(z.string())
    .optional()
    .describe("Business objectives for this design"),
  constraints: z
    .array(z.string())
    .optional()
    .describe("Technical or business constraints"),
  current_design: z.string().optional().describe("Description of existing design (if any)"),
});

export type UIUXInput = z.infer<typeof UIUXInputSchema>;
