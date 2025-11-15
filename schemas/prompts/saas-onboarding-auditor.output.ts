import { z } from "zod";

/**
 * Output schema for SaaS Onboarding Auditor
 */
export const SaaSOnboardingAuditorOutputSchema = z.object({
  audit_summary: z.string(),
  friction_points: z.array(
    z.object({
      location: z.string(),
      issue: z.string(),
      severity: z.enum(["critical", "major", "minor"]),
      user_impact: z.string(),
    })
  ),
  time_to_value_analysis: z.object({
    current_steps: z.number(),
    estimated_time: z.string(),
    benchmark: z.string(),
    assessment: z.string(),
  }),
  recommendations: z.array(
    z.object({
      priority: z.enum(["high", "medium", "low"]),
      recommendation: z.string(),
      expected_impact: z.string(),
      implementation_effort: z.enum(["low", "medium", "high"]),
    })
  ),
  ab_test_ideas: z.array(
    z.object({
      test_name: z.string(),
      hypothesis: z.string(),
      variants: z.array(z.string()),
    })
  ),
});

export type SaaSOnboardingAuditorOutput = z.infer<typeof SaaSOnboardingAuditorOutputSchema>;
