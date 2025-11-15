#!/usr/bin/env ts-node

import * as path from "path";
import * as fs from "fs";
import { glob } from "glob";
import { zodToJsonSchema } from "zod-to-json-schema";

const ROOT_DIR = path.join(__dirname, "..");
const SCHEMAS_DIR = path.join(ROOT_DIR, "schemas");
const OUTPUT_DIR = path.join(SCHEMAS_DIR, "json");

interface SchemaInfo {
  id: string;
  type: "input" | "output" | "data-model";
  sourcePath: string;
  outputPath: string;
  schemaName: string;
}

/**
 * Main JSON schema generation script
 */
async function main() {
  console.log("🔄 Generating JSON schemas from Zod definitions...\n");

  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const generatedSchemas: SchemaInfo[] = [];

  // Find all schema TypeScript files
  const promptSchemas = await glob("schemas/prompts/**/*.ts", { cwd: ROOT_DIR });
  const dataModelSchemas = await glob("schemas/data-models/**/*.ts", { cwd: ROOT_DIR });

  const allSchemas = [...promptSchemas, ...dataModelSchemas];

  if (allSchemas.length === 0) {
    console.log("  ⚠️  No schema files found");
    return;
  }

  console.log(`📋 Found ${allSchemas.length} schema file(s)\n`);

  // Process each schema file
  for (const schemaPath of allSchemas) {
    const fullPath = path.join(ROOT_DIR, schemaPath);
    const relativePath = path.relative(ROOT_DIR, fullPath);

    try {
      // Determine schema type and name
      const fileName = path.basename(schemaPath, ".ts");
      const schemaType = schemaPath.includes("prompts")
        ? fileName.includes(".input")
          ? "input"
          : "output"
        : "data-model";

      // Import the module dynamically
      const module = await import(fullPath);

      // Find exported Zod schemas
      let schemasFound = 0;
      for (const [exportName, exportValue] of Object.entries(module)) {
        // Check if it's a Zod schema (has _def property)
        if (exportValue && typeof exportValue === "object" && "_def" in exportValue) {
          const jsonSchema = zodToJsonSchema(exportValue as any, {
            name: exportName,
            $refStrategy: "none",
          });

          // Generate output path
          const outputFileName = `${fileName}.json`;
          const outputPath = path.join(OUTPUT_DIR, outputFileName);

          // Write JSON schema
          fs.writeFileSync(outputPath, JSON.stringify(jsonSchema, null, 2), "utf-8");

          generatedSchemas.push({
            id: fileName,
            type: schemaType as any,
            sourcePath: relativePath,
            outputPath: path.relative(ROOT_DIR, outputPath),
            schemaName: exportName,
          });

          console.log(`  ✅ Generated ${outputFileName} from ${exportName}`);
          schemasFound++;
        }
      }

      if (schemasFound === 0) {
        console.log(`  ⚠️  No Zod schemas found in ${relativePath}`);
      }
    } catch (error) {
      console.log(`  ❌ Error processing ${relativePath}:`);
      console.log(`     ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  }

  // Generate index file
  if (generatedSchemas.length > 0) {
    const indexPath = path.join(OUTPUT_DIR, "index.json");
    const index = {
      generated: new Date().toISOString(),
      schemas: generatedSchemas,
    };

    fs.writeFileSync(indexPath, JSON.stringify(index, null, 2), "utf-8");
    console.log(`\n📄 Created schema index at ${path.relative(ROOT_DIR, indexPath)}`);
  }

  console.log(`\n✅ Generated ${generatedSchemas.length} JSON schema(s)`);
}

// Run if executed directly
if (require.main === module) {
  main().catch((error) => {
    console.error("❌ Fatal error:", error);
    process.exit(1);
  });
}

export { main };
