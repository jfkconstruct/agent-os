import { AgentSpec, AOPSpec } from "../core/types";

/**
 * Generate the main catalog page
 */
export function generateCatalog(agents: AgentSpec[]): string {
  const sections = groupAgentsByCategory(agents);

  let markdown = `# Agent Catalog

> Auto-generated documentation for all agents in Agent-OS

**Last updated:** ${new Date().toISOString()}

**Total agents:** ${agents.length}

---

## Table of Contents

`;

  // Add TOC
  for (const [category, categoryAgents] of Object.entries(sections)) {
    markdown += `- [${category}](#${category.toLowerCase().replace(/\s+/g, "-")}) (${categoryAgents.length})\n`;
  }

  markdown += "\n---\n\n";

  // Add sections
  for (const [category, categoryAgents] of Object.entries(sections)) {
    markdown += `## ${category}\n\n`;

    for (const agent of categoryAgents) {
      markdown += `### ${agent.label}\n\n`;
      markdown += `**ID:** \`${agent.id}\` | **Version:** ${agent.version}\n\n`;
      markdown += `${agent.description}\n\n`;
      markdown += `**Tags:** ${agent.tags.map((t) => `\`${t}\``).join(", ")}\n\n`;
      markdown += `**Capabilities:**\n${agent.capabilities.map((c) => `- ${c}`).join("\n")}\n\n`;
      markdown += `[View full documentation](agents/${agent.id}.md)\n\n`;
      markdown += "---\n\n";
    }
  }

  return markdown;
}

/**
 * Generate individual agent documentation
 */
export function generateAgentDoc(
  agent: AgentSpec,
  aop?: AOPSpec,
  inputSchema?: any,
  outputSchema?: any
): string {
  let markdown = `# ${agent.label}

> ${agent.description}

**ID:** \`${agent.id}\`
**Version:** ${agent.version}
**Tags:** ${agent.tags.map((t) => `\`${t}\``).join(", ")}

---

## Role & Identity

${agent.role.identity}

### Tone

${agent.role.tone.map((t) => `- ${t}`).join("\n")}

### Constraints

${agent.role.constraints.map((c) => `- ${c}`).join("\n")}

---

## Goals

${agent.goals.map((g, i) => `${i + 1}. ${g}`).join("\n")}

---

## Capabilities

${agent.capabilities.map((c) => `- ${c}`).join("\n")}

---

## Input Schema

**Reference:** \`${agent.io.input_schema}\`

`;

  if (inputSchema) {
    markdown += "```json\n" + JSON.stringify(inputSchema, null, 2) + "\n```\n\n";
  } else {
    markdown += "_Schema not yet generated. Run `npm run generate:json-schemas`._\n\n";
  }

  markdown += `---

## Output Schema

**Reference:** \`${agent.io.output_schema}\`

`;

  if (outputSchema) {
    markdown += "```json\n" + JSON.stringify(outputSchema, null, 2) + "\n```\n\n";
  } else {
    markdown += "_Schema not yet generated. Run `npm run generate:json-schemas`._\n\n";
  }

  markdown += `---

## Operation Pipeline (AOP)

**Reference:** \`${agent.aop}\`

`;

  if (aop) {
    markdown += `**AOP ID:** \`${aop.id}\`\n\n`;
    markdown += `### Pipeline Steps\n\n`;

    aop.steps.forEach((step, index) => {
      markdown += `#### ${index + 1}. ${step.id}\n\n`;
      markdown += `${step.description}\n\n`;
      markdown += `- **Prompt Template:** \`${step.prompt_template}\`\n`;
      markdown += `- **Input From:** \`${step.input_from}\`\n`;
      markdown += `- **Output To:** \`${step.output_to}\`\n\n`;
    });
  } else {
    markdown += "_AOP not yet defined._\n\n";
  }

  markdown += `---

`;

  if (agent.examples && agent.examples.length > 0) {
    markdown += `## Examples

`;
    agent.examples.forEach((example, index) => {
      markdown += `### ${index + 1}. ${example.name}\n\n`;
      markdown += `**Reference:** \`${example.prompt_ref}\`\n\n`;
    });

    markdown += `---

`;
  }

  markdown += `## Usage

\`\`\`bash
# Validate this agent
npm run validate

# Build system prompt
npm run build-agent ${agent.id}

# Output will be in dist/${agent.id}.system.txt
\`\`\`

---

**[← Back to Catalog](../CATALOG.md)**
`;

  return markdown;
}

/**
 * Group agents by their primary tag
 */
function groupAgentsByCategory(agents: AgentSpec[]): Record<string, AgentSpec[]> {
  const sections: Record<string, AgentSpec[]> = {
    Core: [],
    Domain: [],
    Other: [],
  };

  for (const agent of agents) {
    if (agent.tags.includes("core")) {
      sections.Core.push(agent);
    } else if (agent.tags.some((t) => ["saas", "education", "trading", "community"].includes(t))) {
      sections.Domain.push(agent);
    } else {
      sections.Other.push(agent);
    }
  }

  // Remove empty sections
  Object.keys(sections).forEach((key) => {
    if (sections[key].length === 0) {
      delete sections[key];
    }
  });

  return sections;
}
