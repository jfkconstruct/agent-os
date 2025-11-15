import { AgentSpec, AOPSpec } from "../../lib/core/types";

/**
 * Claude Project Configuration
 */
export interface ClaudeProjectConfig {
  name: string;
  description: string;
  system_prompt: string;
  tools?: ClaudeTool[];
  metadata?: {
    agent_id: string;
    version: number;
    tags: string[];
    aop?: {
      id: string;
      steps: number;
    };
  };
}

/**
 * Claude Tool Definition
 */
export interface ClaudeTool {
  name: string;
  description: string;
  input_schema: any;
  output_schema?: any;
}

/**
 * Build Claude Project configuration from agent spec
 */
export function buildClaudeAgent(
  agent: AgentSpec,
  systemPrompt: string,
  aop?: AOPSpec,
  inputSchema?: any,
  outputSchema?: any
): ClaudeProjectConfig {
  const config: ClaudeProjectConfig = {
    name: agent.label,
    description: agent.description,
    system_prompt: systemPrompt,
    metadata: {
      agent_id: agent.id,
      version: agent.version,
      tags: agent.tags,
    },
  };

  // Add AOP metadata if available
  if (aop) {
    config.metadata!.aop = {
      id: aop.id,
      steps: aop.steps.length,
    };
  }

  // Build tools from schemas
  if (inputSchema && outputSchema) {
    config.tools = buildClaudeTools(agent, inputSchema, outputSchema);
  }

  return config;
}

/**
 * Build Claude tool definitions from schemas
 */
export function buildClaudeTools(
  agent: AgentSpec,
  inputSchema: any,
  outputSchema: any
): ClaudeTool[] {
  return [
    {
      name: `${agent.id}_execute`,
      description: `Execute ${agent.label} with structured input`,
      input_schema: inputSchema,
      output_schema: outputSchema,
    },
  ];
}

/**
 * Export configuration as JSON
 */
export function exportClaudeConfig(
  agent: AgentSpec,
  systemPrompt: string,
  aop?: AOPSpec,
  inputSchema?: any,
  outputSchema?: any
): string {
  const config = buildClaudeAgent(agent, systemPrompt, aop, inputSchema, outputSchema);
  return JSON.stringify(config, null, 2);
}
