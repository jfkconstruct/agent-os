import { AgentSpec, AOPSpec } from "../../lib/core/types";

/**
 * OpenAI Custom GPT Configuration
 */
export interface OpenAICustomGPT {
  name: string;
  description: string;
  instructions: string;
  conversation_starters?: string[];
  capabilities?: {
    web_browsing?: boolean;
    dalle_image_generation?: boolean;
    code_interpreter?: boolean;
  };
  metadata?: {
    agent_id: string;
    version: number;
    tags: string[];
  };
}

/**
 * Build OpenAI Custom GPT configuration from agent spec
 */
export function buildOpenAIAgent(
  agent: AgentSpec,
  systemPrompt: string,
  aop?: AOPSpec
): OpenAICustomGPT {
  const config: OpenAICustomGPT = {
    name: agent.label,
    description: agent.description,
    instructions: systemPrompt,
    metadata: {
      agent_id: agent.id,
      version: agent.version,
      tags: agent.tags,
    },
  };

  // Add conversation starters if examples exist
  if (agent.examples && agent.examples.length > 0) {
    config.conversation_starters = agent.examples.map((ex) => ex.name);
  }

  // Infer capabilities from agent capabilities
  config.capabilities = {
    web_browsing: agent.capabilities.some((c) =>
      c.toLowerCase().includes("web") || c.toLowerCase().includes("search")
    ),
    dalle_image_generation: agent.capabilities.some((c) =>
      c.toLowerCase().includes("image") || c.toLowerCase().includes("visual")
    ),
    code_interpreter: agent.capabilities.some((c) =>
      c.toLowerCase().includes("code") || c.toLowerCase().includes("analysis")
    ),
  };

  return config;
}

/**
 * Build OpenAI function definitions from agent I/O schemas
 */
export function buildOpenAIFunctions(inputSchema?: any, outputSchema?: any): any[] {
  const functions: any[] = [];

  if (inputSchema && outputSchema) {
    functions.push({
      name: "execute_agent_task",
      description: "Execute the agent's main task with structured input and output",
      parameters: inputSchema,
    });
  }

  return functions;
}

/**
 * Export configuration as JSON
 */
export function exportOpenAIConfig(
  agent: AgentSpec,
  systemPrompt: string,
  aop?: AOPSpec
): string {
  const config = buildOpenAIAgent(agent, systemPrompt, aop);
  return JSON.stringify(config, null, 2);
}
