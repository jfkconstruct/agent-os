import { z } from "zod";

/**
 * Role definition for an agent
 */
export const RoleSchema = z.object({
  identity: z.string().describe("The agent's persona and role description"),
  tone: z.array(z.string()).describe("Communication style characteristics"),
  constraints: z.array(z.string()).describe("Hard rules and limitations"),
});

export type Role = z.infer<typeof RoleSchema>;

/**
 * Example usage for an agent
 */
export const ExampleSchema = z.object({
  name: z.string().describe("Example name"),
  prompt_ref: z.string().describe("Reference to example file"),
});

export type Example = z.infer<typeof ExampleSchema>;

/**
 * Input/Output schema references
 */
export const IOSchemaSchema = z.object({
  input_schema: z.string().describe("Reference to input JSON schema file"),
  output_schema: z.string().describe("Reference to output JSON schema file"),
});

export type IOSchema = z.infer<typeof IOSchemaSchema>;

/**
 * Complete agent specification
 */
export const AgentSpecSchema = z.object({
  id: z.string().describe("Unique identifier for the agent"),
  version: z.number().int().positive().describe("Specification version"),
  label: z.string().describe("Human-readable agent name"),
  description: z.string().describe("Detailed description of agent purpose"),
  role: RoleSchema,
  goals: z.array(z.string()).describe("Primary objectives of the agent"),
  io: IOSchemaSchema,
  aop: z.string().describe("Reference to AOP (Agent Operation Pipeline) file"),
  capabilities: z.array(z.string()).describe("List of agent capabilities"),
  examples: z.array(ExampleSchema).optional().describe("Usage examples"),
  tags: z.array(z.string()).describe("Categorization tags"),
});

export type AgentSpec = z.infer<typeof AgentSpecSchema>;

/**
 * Single step in an Agent Operation Pipeline
 */
export const AOPStepSchema = z.object({
  id: z.string().describe("Unique step identifier"),
  description: z.string().describe("What this step accomplishes"),
  prompt_template: z.string().describe("Path to the prompt template markdown file"),
  input_from: z.string().describe("Source of input data (e.g., 'user', 'context.foo')"),
  output_to: z.string().describe("Destination for output (e.g., 'context.bar', 'final')"),
});

export type AOPStep = z.infer<typeof AOPStepSchema>;

/**
 * Agent Operation Pipeline specification
 */
export const AOPSpecSchema = z.object({
  id: z.string().describe("Unique AOP identifier"),
  agent_id: z.string().describe("Associated agent ID"),
  steps: z.array(AOPStepSchema).min(1).describe("Sequential pipeline steps"),
});

export type AOPSpec = z.infer<typeof AOPSpecSchema>;

/**
 * Metadata for a prompt schema
 */
export const PromptSchemaMetaSchema = z.object({
  id: z.string().describe("Schema identifier"),
  type: z.enum(["input", "output"]).describe("Schema type"),
  agent_id: z.string().describe("Associated agent ID"),
  file_path: z.string().describe("Path to TypeScript schema file"),
  json_schema_path: z.string().describe("Path to generated JSON schema"),
});

export type PromptSchemaMeta = z.infer<typeof PromptSchemaMetaSchema>;

/**
 * Validation result for specs
 */
export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationError {
  file: string;
  type: "agent" | "aop" | "schema";
  message: string;
  details?: unknown;
}

/**
 * Compiled agent output
 */
export interface CompiledAgent {
  spec: AgentSpec;
  aop: AOPSpec;
  inputSchema: unknown;
  outputSchema: unknown;
  systemPrompt: string;
}
