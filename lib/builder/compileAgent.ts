import * as path from "path";
import * as fs from "fs";
import { AgentSpec, AOPSpec, CompiledAgent } from "../core/types";
import { validateAgentSpec } from "../validation/agentSpec";
import { validateAOPSpec } from "../validation/aopSpec";

/**
 * Load all components for an agent
 */
export function loadAgentComponents(
  agentId: string,
  rootDir: string
): {
  agent: AgentSpec;
  aop?: AOPSpec;
  inputSchema?: any;
  outputSchema?: any;
  promptTemplates: Map<string, string>;
} | null {
  // Find agent file
  const agentFile = findAgentFile(agentId, rootDir);
  if (!agentFile) {
    console.error(`Agent file not found for ID: ${agentId}`);
    return null;
  }

  // Load agent spec
  const agentResult = validateAgentSpec(agentFile);
  if (!agentResult.valid || !agentResult.data) {
    console.error(`Failed to validate agent: ${agentId}`);
    agentResult.errors.forEach((err) => console.error(`  ${err.message}`));
    return null;
  }

  const agent = agentResult.data;
  const components: {
    agent: AgentSpec;
    aop?: AOPSpec;
    inputSchema?: any;
    outputSchema?: any;
    promptTemplates: Map<string, string>;
  } = {
    agent,
    promptTemplates: new Map(),
  };

  // Load AOP
  if (agent.aop) {
    const aopPath = path.join(rootDir, "schemas", "aops", agent.aop);
    if (fs.existsSync(aopPath)) {
      const aopResult = validateAOPSpec(aopPath);
      if (aopResult.valid && aopResult.data) {
        components.aop = aopResult.data;

        // Load prompt templates for each step
        for (const step of aopResult.data.steps) {
          const templatePath = path.join(rootDir, "prompts", step.prompt_template);
          if (fs.existsSync(templatePath)) {
            const template = fs.readFileSync(templatePath, "utf-8");
            components.promptTemplates.set(step.id, template);
          } else {
            console.warn(`Prompt template not found: ${templatePath}`);
          }
        }
      }
    } else {
      console.warn(`AOP file not found: ${aopPath}`);
    }
  }

  // Load input schema
  if (agent.io.input_schema) {
    const inputSchemaPath = path.join(rootDir, "schemas", "json", agent.io.input_schema);
    if (fs.existsSync(inputSchemaPath)) {
      try {
        components.inputSchema = JSON.parse(fs.readFileSync(inputSchemaPath, "utf-8"));
      } catch (error) {
        console.warn(`Failed to load input schema: ${inputSchemaPath}`);
      }
    } else {
      console.warn(`Input schema not found: ${inputSchemaPath}`);
    }
  }

  // Load output schema
  if (agent.io.output_schema) {
    const outputSchemaPath = path.join(rootDir, "schemas", "json", agent.io.output_schema);
    if (fs.existsSync(outputSchemaPath)) {
      try {
        components.outputSchema = JSON.parse(fs.readFileSync(outputSchemaPath, "utf-8"));
      } catch (error) {
        console.warn(`Failed to load output schema: ${outputSchemaPath}`);
      }
    } else {
      console.warn(`Output schema not found: ${outputSchemaPath}`);
    }
  }

  return components;
}

/**
 * Compile agent into a system prompt
 */
export function compileAgentToSystemPrompt(
  agent: AgentSpec,
  aop?: AOPSpec,
  inputSchema?: any,
  outputSchema?: any,
  promptTemplates?: Map<string, string>
): string {
  let systemPrompt = "";

  // Header
  systemPrompt += `# ${agent.label}\n\n`;
  systemPrompt += `${agent.description}\n\n`;
  systemPrompt += `---\n\n`;

  // Role & Identity
  systemPrompt += `## ROLE & IDENTITY\n\n`;
  systemPrompt += `${agent.role.identity}\n\n`;

  // Tone
  systemPrompt += `### Communication Tone\n\n`;
  systemPrompt += `Maintain the following tone characteristics:\n\n`;
  agent.role.tone.forEach((tone) => {
    systemPrompt += `- ${tone}\n`;
  });
  systemPrompt += `\n`;

  // Constraints
  systemPrompt += `### Hard Constraints\n\n`;
  systemPrompt += `You MUST adhere to these constraints:\n\n`;
  agent.role.constraints.forEach((constraint, index) => {
    systemPrompt += `${index + 1}. ${constraint}\n`;
  });
  systemPrompt += `\n---\n\n`;

  // Goals
  systemPrompt += `## PRIMARY GOALS\n\n`;
  systemPrompt += `Your core objectives are:\n\n`;
  agent.goals.forEach((goal, index) => {
    systemPrompt += `${index + 1}. ${goal}\n`;
  });
  systemPrompt += `\n---\n\n`;

  // Capabilities
  systemPrompt += `## CAPABILITIES\n\n`;
  systemPrompt += `You have the following capabilities:\n\n`;
  agent.capabilities.forEach((capability) => {
    systemPrompt += `- ${capability}\n`;
  });
  systemPrompt += `\n---\n\n`;

  // Input Schema
  systemPrompt += `## INPUT SCHEMA\n\n`;
  systemPrompt += `Expected input structure:\n\n`;
  if (inputSchema) {
    systemPrompt += `\`\`\`json\n${JSON.stringify(inputSchema, null, 2)}\n\`\`\`\n\n`;
  } else {
    systemPrompt += `_Input schema not available. Ensure JSON schemas are generated._\n\n`;
  }
  systemPrompt += `---\n\n`;

  // Output Schema
  systemPrompt += `## OUTPUT SCHEMA\n\n`;
  systemPrompt += `Required output structure:\n\n`;
  if (outputSchema) {
    systemPrompt += `\`\`\`json\n${JSON.stringify(outputSchema, null, 2)}\n\`\`\`\n\n`;
  } else {
    systemPrompt += `_Output schema not available. Ensure JSON schemas are generated._\n\n`;
  }
  systemPrompt += `---\n\n`;

  // Operation Pipeline (AOP)
  if (aop) {
    systemPrompt += `## OPERATION PIPELINE\n\n`;
    systemPrompt += `Follow this step-by-step procedure:\n\n`;

    aop.steps.forEach((step, index) => {
      systemPrompt += `### Step ${index + 1}: ${step.id}\n\n`;
      systemPrompt += `**Description:** ${step.description}\n\n`;
      systemPrompt += `**Input from:** \`${step.input_from}\`\n`;
      systemPrompt += `**Output to:** \`${step.output_to}\`\n\n`;

      // Include prompt template if available
      if (promptTemplates && promptTemplates.has(step.id)) {
        systemPrompt += `**Instructions:**\n\n`;
        systemPrompt += `${promptTemplates.get(step.id)}\n\n`;
      }

      systemPrompt += `---\n\n`;
    });
  }

  // Examples
  if (agent.examples && agent.examples.length > 0) {
    systemPrompt += `## EXAMPLES\n\n`;
    agent.examples.forEach((example, index) => {
      systemPrompt += `### Example ${index + 1}: ${example.name}\n\n`;
      systemPrompt += `_Reference: ${example.prompt_ref}_\n\n`;
    });
    systemPrompt += `---\n\n`;
  }

  // Footer
  systemPrompt += `## METADATA\n\n`;
  systemPrompt += `- **Agent ID:** ${agent.id}\n`;
  systemPrompt += `- **Version:** ${agent.version}\n`;
  systemPrompt += `- **Tags:** ${agent.tags.join(", ")}\n`;
  systemPrompt += `- **Generated:** ${new Date().toISOString()}\n\n`;

  return systemPrompt;
}

/**
 * Find agent file by ID
 */
function findAgentFile(agentId: string, rootDir: string): string | null {
  const agentsDir = path.join(rootDir, "agents");
  const possiblePaths = [
    path.join(agentsDir, "core", `${agentId}.agent.yml`),
    path.join(agentsDir, "domains", `${agentId}.agent.yml`),
    path.join(agentsDir, `${agentId}.agent.yml`),
  ];

  for (const p of possiblePaths) {
    if (fs.existsSync(p)) {
      return p;
    }
  }

  // Search recursively
  const files: string[] = [];
  function walk(dir: string) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.name === `${agentId}.agent.yml`) {
        files.push(fullPath);
      }
    }
  }

  walk(agentsDir);
  return files.length > 0 ? files[0] : null;
}
