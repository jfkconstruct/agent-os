import { AOPSpecSchema, AOPSpec, ValidationError } from "../core/types";
import { ZodError } from "zod";
import * as yaml from "js-yaml";
import * as fs from "fs";
import * as path from "path";

/**
 * Load and validate an AOP specification from a YAML file
 */
export function validateAOPSpec(filePath: string): {
  valid: boolean;
  data?: AOPSpec;
  errors: ValidationError[];
} {
  const errors: ValidationError[] = [];

  try {
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      errors.push({
        file: filePath,
        type: "aop",
        message: `File not found: ${filePath}`,
      });
      return { valid: false, errors };
    }

    // Read and parse YAML
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const data = yaml.load(fileContent);

    // Validate against schema
    const result = AOPSpecSchema.safeParse(data);

    if (!result.success) {
      const zodError = result.error as ZodError;
      zodError.errors.forEach((err) => {
        errors.push({
          file: filePath,
          type: "aop",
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
      type: "aop",
      message: error instanceof Error ? error.message : "Unknown error",
      details: error,
    });
    return { valid: false, errors };
  }
}

/**
 * Validate all AOP specs in a directory
 */
export function validateAOPSpecs(dirPath: string): {
  valid: boolean;
  results: Map<string, { valid: boolean; data?: AOPSpec; errors: ValidationError[] }>;
} {
  const results = new Map<
    string,
    { valid: boolean; data?: AOPSpec; errors: ValidationError[] }
  >();

  try {
    // Find all .aop.yml files recursively
    const aopFiles = findAOPFiles(dirPath);

    // Validate each file
    aopFiles.forEach((file) => {
      const result = validateAOPSpec(file);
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
 * Recursively find all .aop.yml files
 */
function findAOPFiles(dirPath: string): string[] {
  const files: string[] = [];

  function walk(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.endsWith(".aop.yml")) {
        files.push(fullPath);
      }
    }
  }

  if (fs.existsSync(dirPath)) {
    walk(dirPath);
  }

  return files;
}
