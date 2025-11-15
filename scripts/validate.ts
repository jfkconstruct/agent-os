#!/usr/bin/env ts-node

import * as path from "path";
import { validateAgentSpecs } from "../lib/validation/agentSpec";
import { validateAOPSpecs } from "../lib/validation/aopSpec";

const ROOT_DIR = path.join(__dirname, "..");
const AGENTS_DIR = path.join(ROOT_DIR, "agents");
const AOPS_DIR = path.join(ROOT_DIR, "schemas", "aops");

/**
 * Main validation script
 */
function main() {
  console.log("🔍 Validating Agent-OS specifications...\n");

  let hasErrors = false;

  // Validate agent specs
  console.log("📋 Validating agent specifications...");
  const agentResults = validateAgentSpecs(AGENTS_DIR);

  if (agentResults.results.size === 0) {
    console.log("  ⚠️  No agent specs found in", AGENTS_DIR);
  } else {
    agentResults.results.forEach((result, file) => {
      const relativePath = path.relative(ROOT_DIR, file);
      if (result.valid) {
        console.log(`  ✅ ${relativePath}`);
      } else {
        console.log(`  ❌ ${relativePath}`);
        result.errors.forEach((err) => {
          console.log(`     ${err.message}`);
        });
        hasErrors = true;
      }
    });
  }

  console.log();

  // Validate AOP specs
  console.log("🔄 Validating AOP specifications...");
  const aopResults = validateAOPSpecs(AOPS_DIR);

  if (aopResults.results.size === 0) {
    console.log("  ⚠️  No AOP specs found in", AOPS_DIR);
  } else {
    aopResults.results.forEach((result, file) => {
      const relativePath = path.relative(ROOT_DIR, file);
      if (result.valid) {
        console.log(`  ✅ ${relativePath}`);
      } else {
        console.log(`  ❌ ${relativePath}`);
        result.errors.forEach((err) => {
          console.log(`     ${err.message}`);
        });
        hasErrors = true;
      }
    });
  }

  console.log();

  // Summary
  const totalAgents = agentResults.results.size;
  const validAgents = Array.from(agentResults.results.values()).filter((r) => r.valid).length;
  const totalAOPs = aopResults.results.size;
  const validAOPs = Array.from(aopResults.results.values()).filter((r) => r.valid).length;

  console.log("📊 Summary:");
  console.log(`  Agents: ${validAgents}/${totalAgents} valid`);
  console.log(`  AOPs: ${validAOPs}/${totalAOPs} valid`);

  if (hasErrors) {
    console.log("\n❌ Validation failed with errors");
    process.exit(1);
  } else {
    console.log("\n✅ All validations passed!");
    process.exit(0);
  }
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { main };
