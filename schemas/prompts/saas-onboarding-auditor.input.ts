import { z } from "zod";

/**
 * Input schema for SaaS Onboarding Auditor
 */
export const SaaSOnboardingAuditorInputSchema = z.object({
  product_type: z.string().describe("Type of SaaS product (e.g., 'project management', 'CRM')"),
  target_users: z.string().describe("Primary user persona"),
  current_flow: z.string().describe("Description of current onboarding flow"),
  activation_metric: z
    .string()
    .optional()
    .describe("How you define 'activated user' (e.g., 'created first project')"),
  current_metrics: z
    .object({
      signup_to_activation_rate: z.number().optional(),
      time_to_activation: z.string().optional(),
      drop_off_points: z.array(z.string()).optional(),
    })
    .optional(),
});

export type SaaSOnboardingAuditorInput = z.infer<typeof SaaSOnboardingAuditorInputSchema>;
