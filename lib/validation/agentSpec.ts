import { AgentSpecSchema, AgentSpec, ValidationError } from "../core/types";
import { ZodError } from "zod";
import * as yaml from "js-yaml";
import * as fs from "fs";
import * as path from "path";

/**
 * Load and validate an agent specification from a YAML file
 */
export function validateAgentSpec(filePath: string): {
  valid: boolean;
  data?: AgentSpec;
  errors: ValidationError[];
} {
  const errors: ValidationError[] = [];

  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      errors.push({
        file: filePath,
        type: "agent",
        message: `File not found: ${filePath}`,
      });
      return { valid: false, errors };
    }

    // Read and parse YAML
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const data = yaml.load(fileContent);

    // Validate against schema
    const result = AgentSpecSchema.safeParse(data);

    if (!result.success) {
      const zodError = result.error as ZodError;
      zodError.errors.forEach((err) => {
        errors.push({
          file: filePath,
          type: "agent",
          message: `${err.path.join(".")}: ${err.message}`,
          details: err,
        });
      });
      return { valid: false, errors };
    }

    return {
      valid: true,
      data: result.data,
      errors: [],
    };
  } catch (error) {
    errors.push({
      file: filePath,
      type: "agent",
      message: error instanceof Error ? error.message : "Unknown error",
      details: error,
    });
    return { valid: false, errors };
  }
}

/**
 * Validate all agent specs in a directory
 */
export function validateAgentSpecs(dirPath: string): {
  valid: boolean;
  results: Map<string, { valid: boolean; data?: AgentSpec; errors: ValidationError[] }>;
} {
  const results = new Map<
    string,
    { valid: boolean; data?: AgentSpec; errors: ValidationError[] }
  >();

  try {
    // Find all .agent.yml files recursively
    const agentFiles = findAgentFiles(dirPath);

    // Validate each file
    agentFiles.forEach((file) => {
      const result = validateAgentSpec(file);
      results.set(file, result);
    });

    // Check if all valid
    const allValid = Array.from(results.values()).every((r) => r.valid);

    return {
      valid: allValid,
      results,
    };
  } catch (error) {
    return {
      valid: false,
      results,
    };
  }
}

/**
 * Recursively find all .agent.yml files
 */
function findAgentFiles(dirPath: string): string[] {
  const files: string[] = [];

  function walk(dir: string) {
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

  if (fs.existsSync(dirPath)) {
    walk(dirPath);
  }

  return files;
}
