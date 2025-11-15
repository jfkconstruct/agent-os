import * as path from "path";
import * as fs from "fs";
import { AgentSpec, AOPSpec } from "../core/types";
import { validateAgentSpec } from "../validation/agentSpec";
import { validateAOPSpec } from "../validation/aopSpec";
import { generateCatalog, generateAgentDoc } from "./markdownTemplates";

/**
 * Load agent spec and related files
 */
export function loadAgentWithDeps(agentFilePath: string, rootDir: string): {
  agent: AgentSpec;
  aop?: AOPSpec;
  inputSchema?: any;
  outputSchema?: any;
} | null {
  // Load agent spec
  const agentResult = validateAgentSpec(agentFilePath);
  if (!agentResult.valid || !agentResult.data) {
    console.error(`Failed to load agent: ${agentFilePath}`);
    return null;
  }

  const agent = agentResult.data;
  const result: {
    agent: AgentSpec;
    aop?: AOPSpec;
    inputSchema?: any;
    outputSchema?: any;
  } = { agent };

  // Load AOP if referenced
  if (agent.aop) {
    const aopPath = path.join(rootDir, "schemas", "aops", agent.aop);
    if (fs.existsSync(aopPath)) {
      const aopResult = validateAOPSpec(aopPath);
      if (aopResult.valid && aopResult.data) {
        result.aop = aopResult.data;
      }
    }
  }

  // Load input schema if exists
  if (agent.io.input_schema) {
    const inputSchemaPath = path.join(rootDir, "schemas", "json", agent.io.input_schema);
    if (fs.existsSync(inputSchemaPath)) {
      try {
        result.inputSchema = JSON.parse(fs.readFileSync(inputSchemaPath, "utf-8"));
      } catch (error) {
        // Schema file might not be generated yet
      }
    }
  }

  // Load output schema if exists
  if (agent.io.output_schema) {
    const outputSchemaPath = path.join(rootDir, "schemas", "json", agent.io.output_schema);
    if (fs.existsSync(outputSchemaPath)) {
      try {
        result.outputSchema = JSON.parse(fs.readFileSync(outputSchemaPath, "utf-8"));
      } catch (error) {
        // Schema file might not be generated yet
      }
    }
  }

  return result;
}

/**
 * Generate all documentation
 */
export function generateAllDocs(
  agentsDir: string,
  outputDir: string,
  rootDir: string
): {
  success: boolean;
  agentsProcessed: number;
  errors: string[];
} {
  const errors: string[] = [];
  const agents: AgentSpec[] = [];
  const agentDocs: Map<string, string> = new Map();

  // Find all agent files
  const agentFiles = findAgentFiles(agentsDir);

  if (agentFiles.length === 0) {
    return {
      success: true,
      agentsProcessed: 0,
      errors: ["No agent files found"],
    };
  }

  // Process each agent
  for (const agentFile of agentFiles) {
    const agentData = loadAgentWithDeps(agentFile, rootDir);

    if (!agentData) {
      errors.push(`Failed to load ${agentFile}`);
      continue;
    }

    agents.push(agentData.agent);

    // Generate individual agent doc
    const doc = generateAgentDoc(
      agentData.agent,
      agentData.aop,
      agentData.inputSchema,
      agentData.outputSchema
    );
    agentDocs.set(agentData.agent.id, doc);
  }

  // Generate catalog
  const catalog = generateCatalog(agents);

  // Write catalog
  const catalogPath = path.join(outputDir, "CATALOG.md");
  fs.writeFileSync(catalogPath, catalog, "utf-8");

  // Write individual agent docs
  const agentsDocsDir = path.join(outputDir, "agents");
  if (!fs.existsSync(agentsDocsDir)) {
    fs.mkdirSync(agentsDocsDir, { recursive: true });
  }

  agentDocs.forEach((doc, agentId) => {
    const docPath = path.join(agentsDocsDir, `${agentId}.md`);
    fs.writeFileSync(docPath, doc, "utf-8");
  });

  return {
    success: errors.length === 0,
    agentsProcessed: agents.length,
    errors,
  };
}

/**
 * Find all agent files recursively
 */
function findAgentFiles(dirPath: string): string[] {
  const files: string[] = [];

  function walk(dir: string) {
    if (!fs.existsSync(dir)) {
      return;
    }

    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".agent.yml")) {
        files.push(fullPath);
      }
    }
  }

  walk(dirPath);
  return files;
}
