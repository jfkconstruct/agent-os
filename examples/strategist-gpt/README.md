# Strategist GPT Example

This directory contains example configurations for deploying the Strategist agent to different platforms.

## Quick Start

1. **Build the agent:**
   ```bash
   npm run build-agent strategist
   ```

2. **Output location:**
   - System prompt: `dist/strategist.system.txt`
   - OpenAI config: `examples/strategist-gpt/openai.config.json` (generate manually if needed)
   - Claude config: `examples/strategist-gpt/claude.config.json` (generate manually if needed)

## Deployment

### OpenAI Custom GPT

1. Copy the contents of `dist/strategist.system.txt`
2. Go to https://chat.openai.com/gpts/editor
3. Paste into the "Instructions" field
4. Configure capabilities as needed
5. Save your Custom GPT

### Claude Projects

1. Copy the contents of `dist/strategist.system.txt`
2. Create a new Claude Project
3. Paste into the "Custom Instructions" field
4. Add any relevant knowledge files
5. Start chatting!

### Local LLM

Use the local adapter to generate a configuration file:

```typescript
import { buildLocalAgent } from '../../adapters/local';
import { loadAgentComponents, compileAgentToSystemPrompt } from '../../lib/builder/compileAgent';

const components = loadAgentComponents('strategist', process.cwd());
const systemPrompt = compileAgentToSystemPrompt(
  components.agent,
  components.aop,
  components.inputSchema,
  components.outputSchema,
  components.promptTemplates
);

const config = buildLocalAgent(
  components.agent,
  systemPrompt,
  components.aop,
  components.inputSchema,
  components.outputSchema
);

console.log(JSON.stringify(config, null, 2));
```

## Usage Examples

### Example 1: Validate a SaaS Idea

**Input:**
```
Context: I have an idea for a SaaS tool that helps freelancers track their time and invoice clients.

Goal: Validate if this is worth building.

Constraints:
- Solo founder, limited budget
- Need to launch in 3 months
- No existing audience

Resources:
- Can code (full-stack)
- $5k budget
- 20 hours/week
```

**Expected Output:**
The agent will clarify your real goal, surface assumptions (market size, competition, your unique angle), generate options (MVP approach, niche focus, etc.), and recommend a strategic path forward.

### Example 2: Product Launch Strategy

See `examples/strategist/product-launch.md` for a detailed example.
