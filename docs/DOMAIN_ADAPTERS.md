# Domain Adapters

This document describes how adapters transform agent specifications into platform-specific configurations.

## Overview

**Adapters** take your universal agent specs and convert them into platform-specific formats:

- **OpenAI**: Custom GPT configurations
- **Claude**: Project prompts and tool definitions
- **Local**: Configuration for local LLM frameworks

This allows you to define an agent once and deploy it anywhere.

## Architecture

```
AgentSpec + AOP + Schemas
          ↓
    [Adapter Layer]
          ↓
Platform-Specific Config
```

## Available Adapters

### OpenAI Adapter

**Location**: `adapters/openai/`

Converts agent specs into OpenAI Custom GPT format:

```typescript
{
  name: "Strategist GPT",
  description: "...",
  instructions: "...",  // Generated system prompt
  tools: [...],         // Function definitions
  metadata: {...}
}
```

**Usage**:

```typescript
import { buildOpenAIAgent } from './adapters/openai';
const config = buildOpenAIAgent(agentSpec);
```

### Claude Adapter

**Location**: `adapters/claude/`

Converts agent specs into Claude Project format:

```typescript
{
  system: "...",        // System prompt
  tools: [...],         // Tool schemas
  aop: {...}           // Execution pipeline
}
```

### Local Adapter

**Location**: `adapters/local/`

Generates configuration for local LLM frameworks (LangChain, LlamaIndex, etc.).

## Creating a New Adapter

1. Create `adapters/<platform>/index.ts`
2. Implement `build<Platform>Agent(spec: AgentSpec)` function
3. Export configuration in platform-specific format
4. Add examples in `examples/<agent>/<platform>.config.json`

## Example: Building for OpenAI

```bash
npm run build-agent strategist
# Output: dist/strategist.system.txt
# Copy and paste into OpenAI Custom GPT
```

## See Also

- [Agent Spec Format](AGENT_SPEC.md)
- [AOP Design](AOP_DESIGN.md)
