import { AgentSpec, AOPSpec } from "../../lib/core/types";

/**
 * Local LLM Configuration (for LangChain, LlamaIndex, etc.)
 */
export interface LocalLLMConfig {
  agent_id: string;
  version: number;
  name: string;
  description: string;
  system_prompt: string;
  input_schema?: any;
  output_schema?: any;
  pipeline?: {
    id: string;
    steps: Array<{
      id: string;
      description: string;
      prompt_template?: string;
      input_from: string;
      output_to: string;
    }>;
  };
  metadata: {
    tags: string[];
    capabilities: string[];
    goals: string[];
  };
}

/**
 * Build local LLM configuration from agent spec
 */
export function buildLocalAgent(
  agent: AgentSpec,
  systemPrompt: string,
  aop?: AOPSpec,
  inputSchema?: any,
  outputSchema?: any
): LocalLLMConfig {
  const config: LocalLLMConfig = {
    agent_id: agent.id,
    version: agent.version,
    name: agent.label,
    description: agent.description,
    system_prompt: systemPrompt,
    input_schema: inputSchema,
    output_schema: outputSchema,
    metadata: {
      tags: agent.tags,
      capabilities: agent.capabilities,
      goals: agent.goals,
    },
  };

  // Add pipeline if AOP exists
  if (aop) {
    config.pipeline = {
      id: aop.id,
      steps: aop.steps.map((step) => ({
        id: step.id,
        description: step.description,
        prompt_template: step.prompt_template,
        input_from: step.input_from,
        output_to: step.output_to,
      })),
    };
  }

  return config;
}

/**
 * Export configuration as JSON
 */
export function exportLocalConfig(
  agent: AgentSpec,
  systemPrompt: string,
  aop?: AOPSpec,
  inputSchema?: any,
  outputSchema?: any
): string {
  const config = buildLocalAgent(agent, systemPrompt, aop, inputSchema, outputSchema);
  return JSON.stringify(config, null, 2);
}
