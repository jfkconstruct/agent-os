#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { AgentSpec } from '../lib/core/types';

/**
 * Generates markdown documentation for an agent
 */
function generateAgentDoc(agentPath: string): string {
  const content = fs.readFileSync(agentPath, 'utf8');
  const agentSpec = yaml.load(content) as AgentSpec;

  let doc = `# ${agentSpec.name}\n\n`;

  // Description
  doc += `${agentSpec.description}\n\n`;

  // Metadata
  doc += `## Metadata\n\n`;
  doc += `- **Version:** ${agentSpec.version}\n`;
  if (agentSpec.model) {
    doc += `- **Model:** ${agentSpec.model}\n`;
  }
  if (agentSpec.temperature !== undefined) {
    doc += `- **Temperature:** ${agentSpec.temperature}\n`;
  }
  if (agentSpec.maxTokens !== undefined) {
    doc += `- **Max Tokens:** ${agentSpec.maxTokens}\n`;
  }
  doc += '\n';

  // Knowledge Sources
  if (agentSpec.knowledge) {
    doc += `## Knowledge Sources\n\n`;
    doc += `**Mode:** \`${agentSpec.knowledge.mode}\`\n\n`;

    if (agentSpec.knowledge.mode === 'rag') {
      doc += `*Note: RAG mode lists file paths for retrieval instead of embedding full content.*\n\n`;
    }

    doc += `**Sources:**\n\n`;
    for (const source of agentSpec.knowledge.include) {
      doc += `- \`${source}\`\n`;
    }
    doc += '\n';

    // Describe what each mode does
    doc += `### Knowledge Processing Mode\n\n`;
    if (agentSpec.knowledge.mode === 'full') {
      doc += `The agent has **full access** to all knowledge base content. All files are embedded directly in the system prompt.\n\n`;
    } else if (agentSpec.knowledge.mode === 'summary') {
      doc += `The agent has access to **summarized** knowledge base content. Files are processed to extract key information.\n\n`;
    } else if (agentSpec.knowledge.mode === 'rag') {
      doc += `The agent uses **RAG (Retrieval Augmented Generation)** mode. Knowledge is retrieved dynamically based on queries rather than being embedded in the prompt.\n\n`;
    }
  }

  // Tools
  if (agentSpec.tools && agentSpec.tools.length > 0) {
    doc += `## Available Tools\n\n`;
    for (const tool of agentSpec.tools) {
      doc += `- ${tool}\n`;
    }
    doc += '\n';
  }

  // System Prompt
  if (agentSpec.systemPrompt) {
    doc += `## System Prompt\n\n`;
    doc += '```\n';
    doc += agentSpec.systemPrompt;
    doc += '\n```\n\n';
  }

  return doc;
}

/**
 * Generates documentation for all agents
 */
function generateAllDocs(
  agentsDir: string = './agents',
  outputDir: string = './docs/agents'
): void {
  console.log('📝 Generating agent documentation...\n');

  // Find all .agent.yml files
  const agentFiles: string[] = [];

  function findAgentFiles(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        findAgentFiles(fullPath);
      } else if (entry.name.endsWith('.agent.yml') || entry.name.endsWith('.agent.yaml')) {
        agentFiles.push(fullPath);
      }
    }
  }

  if (fs.existsSync(agentsDir)) {
    findAgentFiles(agentsDir);
  } else {
    console.error(`❌ Agents directory not found: ${agentsDir}`);
    process.exit(1);
  }

  if (agentFiles.length === 0) {
    console.warn('⚠️  No agent files found');
    return;
  }

  // Ensure output directory exists
  fs.mkdirSync(outputDir, { recursive: true });

  // Generate docs for each agent
  let successCount = 0;

  for (const agentFile of agentFiles) {
    try {
      const agentName = path.basename(agentFile, path.extname(agentFile));
      const doc = generateAgentDoc(agentFile);
      const outputPath = path.join(outputDir, `${agentName}.md`);

      fs.writeFileSync(outputPath, doc);

      console.log(`  ✅ ${path.relative(process.cwd(), agentFile)} → ${path.relative(process.cwd(), outputPath)}`);
      successCount++;
    } catch (error) {
      console.error(`  ❌ Failed to generate docs for ${agentFile}: ${error}`);
    }
  }

  // Generate index
  const indexPath = path.join(outputDir, 'index.md');
  let index = `# Agent Documentation Index\n\n`;
  index += `Generated: ${new Date().toISOString()}\n\n`;
  index += `## Available Agents\n\n`;

  for (const agentFile of agentFiles) {
    const agentName = path.basename(agentFile, path.extname(agentFile));
    const content = fs.readFileSync(agentFile, 'utf8');
    const agentSpec = yaml.load(content) as AgentSpec;

    index += `### [${agentSpec.name}](./${agentName}.md)\n\n`;
    index += `${agentSpec.description}\n\n`;
  }

  fs.writeFileSync(indexPath, index);

  console.log(`\n  📚 Generated index: ${path.relative(process.cwd(), indexPath)}`);

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 Documentation Summary:`);
  console.log(`   Generated: ${successCount} agent docs + 1 index\n`);
}

// Run documentation generation
const agentsDir = process.argv[2] || './agents';
const outputDir = process.argv[3] || './docs/agents';
generateAllDocs(agentsDir, outputDir);
