/**
 * Core types for agent-os
 */

/**
 * Knowledge base configuration for agents
 */
export interface KnowledgeConfig {
  /** Relative paths to KB folders or files */
  include: string[];
  /** How to process knowledge base content */
  mode: "full" | "summary" | "rag";
}

/**
 * Agent specification defining the agent's configuration
 */
export interface AgentSpec {
  /** Agent name */
  name: string;
  /** Agent description */
  description: string;
  /** Agent version */
  version: string;
  /** System prompt for the agent */
  systemPrompt?: string;
  /** Tools available to the agent */
  tools?: string[];
  /** Model to use */
  model?: string;
  /** Temperature setting */
  temperature?: number;
  /** Maximum tokens */
  maxTokens?: number;
  /** Knowledge base configuration */
  knowledge?: KnowledgeConfig;
}

/**
 * Compiled agent with processed knowledge base
 */
export interface CompiledAgent extends AgentSpec {
  /** Compiled system prompt with knowledge base included */
  compiledSystemPrompt: string;
  /** Knowledge base sources used */
  knowledgeSources?: string[];
  /** Compilation timestamp */
  compiledAt: string;
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
