#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { AgentSpec, CompiledAgent } from '../lib/core/types';

/**
 * Recursively collects all files under a given path
 */
function collectFiles(basePath: string): string[] {
  const files: string[] = [];
  const validExtensions = ['.md', '.txt', '.json', '.yaml', '.yml'];

  function traverse(currentPath: string) {
    const stat = fs.statSync(currentPath);

    if (stat.isFile()) {
      const ext = path.extname(currentPath);
      if (validExtensions.includes(ext)) {
        files.push(currentPath);
      }
    } else if (stat.isDirectory()) {
      const entries = fs.readdirSync(currentPath);
      for (const entry of entries) {
        traverse(path.join(currentPath, entry));
      }
    }
  }

  traverse(basePath);
  return files;
}

/**
 * Generates a summary of a knowledge file (placeholder implementation)
 */
function generateSummary(filePath: string, content: string): string {
  const lines = content.split('\n').filter(line => line.trim()).slice(0, 5);
  return `[SUMMARY of ${path.basename(filePath)}]\n${lines.join('\n')}\n[TODO: Implement proper summarization]\n`;
}

/**
 * Compiles knowledge base content based on mode
 */
function compileKnowledgeBase(
  agentSpec: AgentSpec,
  agentDir: string,
  rootDir: string
): { content: string; sources: string[] } {
  if (!agentSpec.knowledge) {
    return { content: '', sources: [] };
  }

  const { include, mode } = agentSpec.knowledge;
  const sources: string[] = [];
  let content = '';

  // Collect all knowledge files
  const allFiles: string[] = [];

  for (const includePath of include) {
    const fullPath = path.resolve(rootDir, includePath);

    if (!fs.existsSync(fullPath)) {
      console.warn(`⚠️  Warning: Knowledge path not found: ${includePath}`);
      continue;
    }

    const files = collectFiles(fullPath);
    allFiles.push(...files);
    sources.push(includePath);
  }

  if (allFiles.length === 0) {
    return { content: '', sources };
  }

  // Process files based on mode
  if (mode === 'full') {
    content = '\n### KNOWLEDGE BASE\n\n';

    for (const file of allFiles) {
      const relativePath = path.relative(rootDir, file);
      const fileContent = fs.readFileSync(file, 'utf8');

      content += `#### ${relativePath}\n\n`;
      content += '```\n';
      content += fileContent;
      content += '\n```\n\n';
    }
  } else if (mode === 'summary') {
    content = '\n### KNOWLEDGE BASE (SUMMARIZED)\n\n';

    for (const file of allFiles) {
      const relativePath = path.relative(rootDir, file);
      const fileContent = fs.readFileSync(file, 'utf8');
      const summary = generateSummary(file, fileContent);

      content += `#### ${relativePath}\n\n`;
      content += summary;
      content += '\n';
    }
  } else if (mode === 'rag') {
    content = '\n### KNOWLEDGE BASE (RAG MODE)\n\n';
    content += 'The following knowledge sources are available for retrieval:\n\n';

    for (const file of allFiles) {
      const relativePath = path.relative(rootDir, file);
      content += `- ${relativePath}\n`;
    }

    content += '\n[Note: Content will be retrieved dynamically based on queries]\n';
  }

  return { content, sources };
}

/**
 * Builds a compiled agent from an agent specification
 */
function buildAgent(agentPath: string, outputDir: string = './dist/agents'): CompiledAgent {
  console.log(`\n🔨 Building agent: ${agentPath}`);

  // Load agent spec
  const content = fs.readFileSync(agentPath, 'utf8');
  const agentSpec = yaml.load(content) as AgentSpec;

  const agentDir = path.dirname(agentPath);
  // Resolve from current working directory (project root)
  const rootDir = process.cwd();

  // Compile knowledge base
  const { content: kbContent, sources } = compileKnowledgeBase(agentSpec, agentDir, rootDir);

  // Build system prompt
  let systemPrompt = agentSpec.systemPrompt || '';

  if (kbContent) {
    systemPrompt += '\n\n' + kbContent;
  }

  // Create compiled agent
  const compiled: CompiledAgent = {
    ...agentSpec,
    compiledSystemPrompt: systemPrompt,
    knowledgeSources: sources,
    compiledAt: new Date().toISOString()
  };

  // Ensure output directory exists
  fs.mkdirSync(outputDir, { recursive: true });

  // Write compiled agent
  const agentName = path.basename(agentPath, path.extname(agentPath));
  const outputPath = path.join(outputDir, `${agentName}.json`);

  fs.writeFileSync(outputPath, JSON.stringify(compiled, null, 2));

  console.log(`  ✅ Compiled to: ${outputPath}`);

  if (sources.length > 0) {
    console.log(`  📚 Knowledge sources: ${sources.length}`);
    sources.forEach(source => console.log(`     - ${source}`));
  }

  return compiled;
}

/**
 * Builds all agents in the agents directory
 */
function buildAllAgents(agentsDir: string = './agents', outputDir: string = './dist/agents'): void {
  console.log('🏗️  Building all agents...');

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

  // Build each agent
  let successCount = 0;
  let errorCount = 0;

  for (const agentFile of agentFiles) {
    try {
      buildAgent(agentFile, outputDir);
      successCount++;
    } catch (error) {
      console.error(`  ❌ Failed to build: ${error}`);
      errorCount++;
    }
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 Build Summary:`);
  console.log(`   Successful: ${successCount}`);
  console.log(`   Failed: ${errorCount}\n`);

  if (errorCount > 0) {
    process.exit(1);
  }
}

// Run build
const agentsDir = process.argv[2] || './agents';
const outputDir = process.argv[3] || './dist/agents';
buildAllAgents(agentsDir, outputDir);
