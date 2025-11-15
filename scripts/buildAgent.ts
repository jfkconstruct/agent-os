#!/usr/bin/env ts-node

import * as path from "path";
import * as fs from "fs";
import { loadAgentComponents, compileAgentToSystemPrompt } from "../lib/builder/compileAgent";

const ROOT_DIR = path.join(__dirname, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");

/**
 * Main build script
 */
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.error("❌ Error: Agent ID required");
    console.error("\nUsage: npm run build-agent <agent-id>");
    console.error("\nExample: npm run build-agent strategist");
    process.exit(1);
  }

  const agentId = args[0];

  console.log(`🔨 Building agent: ${agentId}\n`);

  // Load all components
  console.log("📦 Loading agent components...");
  const components = loadAgentComponents(agentId, ROOT_DIR);

  if (!components) {
    console.error("\n❌ Failed to load agent components");
    process.exit(1);
  }

  console.log(`  ✅ Loaded agent spec: ${components.agent.label}`);

  if (components.aop) {
    console.log(`  ✅ Loaded AOP: ${components.aop.id} (${components.aop.steps.length} steps)`);
  } else {
    console.log(`  ⚠️  No AOP found`);
  }

  if (components.inputSchema) {
    console.log(`  ✅ Loaded input schema`);
  } else {
    console.log(`  ⚠️  Input schema not found`);
  }

  if (components.outputSchema) {
    console.log(`  ✅ Loaded output schema`);
  } else {
    console.log(`  ⚠️  Output schema not found`);
  }

  if (components.promptTemplates.size > 0) {
    console.log(`  ✅ Loaded ${components.promptTemplates.size} prompt template(s)`);
  } else {
    console.log(`  ⚠️  No prompt templates found`);
  }

  // Compile to system prompt
  console.log("\n⚙️  Compiling system prompt...");
  const systemPrompt = compileAgentToSystemPrompt(
    components.agent,
    components.aop,
    components.inputSchema,
    components.outputSchema,
    components.promptTemplates
  );

  // Ensure dist directory exists
  if (!fs.existsSync(DIST_DIR)) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
  }

  // Write to file
  const outputPath = path.join(DIST_DIR, `${agentId}.system.txt`);
  fs.writeFileSync(outputPath, systemPrompt, "utf-8");

  const relativePath = path.relative(ROOT_DIR, outputPath);
  console.log(`  ✅ System prompt compiled!`);

  // Stats
  const lines = systemPrompt.split("\n").length;
  const chars = systemPrompt.length;
  const words = systemPrompt.split(/\s+/).length;

  console.log(`\n📊 Stats:`);
  console.log(`  Lines: ${lines}`);
  console.log(`  Words: ${words}`);
  console.log(`  Characters: ${chars}`);

  console.log(`\n💾 Output saved to: ${relativePath}`);
  console.log(`\n✅ Done! Copy ${relativePath} and paste into your Custom GPT or Claude Project.`);
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { main };
