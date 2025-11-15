#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { AgentSpec, ValidationResult } from '../lib/core/types';

/**
 * Validates an agent specification file
 */
function validateAgentSpec(agentPath: string): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: []
  };

  // Check if file exists
  if (!fs.existsSync(agentPath)) {
    result.valid = false;
    result.errors.push(`Agent file not found: ${agentPath}`);
    return result;
  }

  // Parse YAML
  let agentSpec: AgentSpec;
  try {
    const content = fs.readFileSync(agentPath, 'utf8');
    agentSpec = yaml.load(content) as AgentSpec;
  } catch (error) {
    result.valid = false;
    result.errors.push(`Failed to parse YAML: ${error}`);
    return result;
  }

  // Validate required fields
  if (!agentSpec.name) {
    result.valid = false;
    result.errors.push('Missing required field: name');
  }

  if (!agentSpec.description) {
    result.valid = false;
    result.errors.push('Missing required field: description');
  }

  if (!agentSpec.version) {
    result.valid = false;
    result.errors.push('Missing required field: version');
  }

  // Validate knowledge configuration if present
  if (agentSpec.knowledge) {
    const kb = agentSpec.knowledge;

    // Validate mode
    const validModes = ['full', 'summary', 'rag'];
    if (!validModes.includes(kb.mode)) {
      result.valid = false;
      result.errors.push(
        `Invalid knowledge mode: ${kb.mode}. Must be one of: ${validModes.join(', ')}`
      );
    }

    // Validate include paths
    if (!kb.include || !Array.isArray(kb.include)) {
      result.valid = false;
      result.errors.push('knowledge.include must be an array of paths');
    } else {
      // Resolve from current working directory (project root)
      const rootDir = process.cwd();

      for (const includePath of kb.include) {
        const fullPath = path.resolve(rootDir, includePath);

        if (!fs.existsSync(fullPath)) {
          result.valid = false;
          result.errors.push(
            `Knowledge path does not exist: ${includePath} (resolved to: ${fullPath})`
          );
        } else {
          // Check if it's a valid file type
          const stat = fs.statSync(fullPath);
          if (stat.isFile()) {
            const ext = path.extname(fullPath);
            const validExtensions = ['.md', '.txt', '.json', '.yaml', '.yml'];
            if (!validExtensions.includes(ext)) {
              result.warnings.push(
                `Knowledge file has unexpected extension: ${includePath} (expected: ${validExtensions.join(', ')})`
              );
            }
          }
        }
      }
    }

    // Warn about summary mode
    if (kb.mode === 'summary') {
      result.warnings.push(
        'Summary mode is not fully implemented yet. Will use placeholder markers.'
      );
    }

    // Warn about RAG mode
    if (kb.mode === 'rag') {
      result.warnings.push(
        'RAG mode will only list file paths in the retrieval config section, not embed content.'
      );
    }
  }

  return result;
}

/**
 * Validates all agent files in the agents directory
 */
function validateAllAgents(agentsDir: string = './agents'): void {
  console.log('🔍 Validating agent specifications...\n');

  let totalAgents = 0;
  let validAgents = 0;
  let invalidAgents = 0;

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

  // Validate each agent
  for (const agentFile of agentFiles) {
    totalAgents++;
    const relativePath = path.relative(process.cwd(), agentFile);

    console.log(`\n📄 ${relativePath}`);

    const result = validateAgentSpec(agentFile);

    if (result.valid) {
      validAgents++;
      console.log('  ✅ Valid');
    } else {
      invalidAgents++;
      console.log('  ❌ Invalid');
    }

    if (result.errors.length > 0) {
      console.log('\n  Errors:');
      result.errors.forEach(error => console.log(`    - ${error}`));
    }

    if (result.warnings.length > 0) {
      console.log('\n  Warnings:');
      result.warnings.forEach(warning => console.log(`    - ${warning}`));
    }
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`\n📊 Validation Summary:`);
  console.log(`   Total agents: ${totalAgents}`);
  console.log(`   Valid: ${validAgents}`);
  console.log(`   Invalid: ${invalidAgents}\n`);

  if (invalidAgents > 0) {
    process.exit(1);
  }
}

// Run validation
const agentsDir = process.argv[2] || './agents';
validateAllAgents(agentsDir);
