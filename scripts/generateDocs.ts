#!/usr/bin/env ts-node

import * as path from "path";
import { generateAllDocs } from "../lib/docs/generateCatalog";

const ROOT_DIR = path.join(__dirname, "..");
const AGENTS_DIR = path.join(ROOT_DIR, "agents");
const DOCS_DIR = path.join(ROOT_DIR, "docs");

/**
 * Main documentation generation script
 */
function main() {
  console.log("📚 Generating documentation...\n");

  const result = generateAllDocs(AGENTS_DIR, DOCS_DIR, ROOT_DIR);

  if (result.agentsProcessed === 0) {
    console.log("  ⚠️  No agents found to document");
    console.log("  💡 Add agent specs to the 'agents/' directory");
    return;
  }

  console.log(`  ✅ Processed ${result.agentsProcessed} agent(s)`);
  console.log(`  📄 Generated CATALOG.md`);
  console.log(`  📄 Generated ${result.agentsProcessed} individual agent doc(s)`);

  if (result.errors.length > 0) {
    console.log(`\n  ⚠️  ${result.errors.length} warning(s):`);
    result.errors.forEach((err) => {
      console.log(`     ${err}`);
    });
  }

  console.log("\n✅ Documentation generation complete!");
}

// Run if executed directly
if (require.main === module) {
  main();
}

export { main };
