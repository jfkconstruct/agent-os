# Agent-OS

> **Terraform for AI Agents** — Declarative, validated, and portable agent specifications.

Agent-OS is a single source of truth for defining, validating, and deploying AI agents across multiple platforms (OpenAI, Claude, local models, etc.).

## Why Agent-OS?

- **Declarative**: Define agents in YAML with clear schemas
- **Validated**: Automatic validation using TypeScript + Zod
- **Portable**: Export to any platform via adapters
- **Versioned**: Track agent evolution like infrastructure code
- **Auto-documented**: Generate beautiful docs from specs

## Quick Start

```bash
# Install dependencies
npm install

# Validate all agent specs
npm run validate

# Generate JSON schemas
npm run generate:json-schemas

# Generate documentation
npm run generate:docs

# Build a specific agent's system prompt
npm run build-agent strategist
```

## Repository Structure

```
agent-os/
├── agents/           # Agent specifications
│   ├── core/        # Universal agents
│   ├── domains/     # Domain-specific agents
│   └── presets/     # Pre-bundled stacks
│
├── schemas/         # Schema definitions
│   ├── prompts/     # Input/output schemas (TS/Zod)
│   ├── data-models/ # Core data structures
│   ├── aops/        # Operation pipelines
│   └── json/        # Generated JSON schemas
│
├── prompts/         # Prompt template .md files
│
├── adapters/        # Platform adapters
│   ├── openai/     # OpenAI Custom GPT
│   ├── claude/     # Claude Projects
│   └── local/      # Local models
│
├── lib/            # Core library code
│   ├── core/       # Types & schemas
│   ├── validation/ # Validation logic
│   ├── builder/    # Agent compiler
│   └── docs/       # Doc generation
│
└── docs/           # Generated documentation
```

## Creating a New Agent

### 1. Define the Agent Spec

Create `agents/core/my-agent.agent.yml`:

```yaml
id: my-agent
version: 1
label: "My Agent"
description: "What this agent does"

role:
  identity: "Your agent's role and persona"
  tone: ["direct", "supportive"]
  constraints:
    - "Don't hallucinate"

goals:
  - "Primary goal"
  - "Secondary goal"

io:
  input_schema: "my-agent.input.json"
  output_schema: "my-agent.output.json"

aop: "my-agent.aop.yml"

capabilities:
  - "Capability 1"
  - "Capability 2"

tags:
  - core
  - strategy
```

### 2. Define Input/Output Schemas

Create `schemas/prompts/my-agent.input.ts`:

```typescript
import { z } from "zod";

export const MyAgentInputSchema = z.object({
  context: z.string(),
  goal: z.string(),
});

export type MyAgentInput = z.infer<typeof MyAgentInputSchema>;
```

### 3. Define the Operation Pipeline (AOP)

Create `schemas/aops/my-agent.aop.yml`:

```yaml
id: my-agent.aop.v1
agent_id: my-agent
steps:
  - id: step1
    description: "First step"
    prompt_template: "aops/my-agent/01_step1.md"
    input_from: "user"
    output_to: "context.step1"
```

### 4. Validate & Build

```bash
# Validate your agent spec
npm run validate

# Generate JSON schemas
npm run generate:json-schemas

# Build the final system prompt
npm run build-agent my-agent
```

The final system prompt will be in `dist/my-agent.system.txt`, ready to paste into your Custom GPT or Claude Project!

## The Compiler: How It Works

The **compiler** (`npm run build-agent <agent-id>`) assembles all your modular pieces into one cohesive system prompt:

1. Loads your agent spec YAML
2. Loads the AOP (operation pipeline)
3. Loads input/output JSON schemas
4. Loads prompt templates
5. Combines everything into a structured system prompt

Output includes:
- Role & identity
- Goals & constraints
- Tone rules
- Input/output schemas (formatted)
- Step-by-step procedures
- Examples

Just copy `dist/<agent-id>.system.txt` and paste into your AI platform!

## Documentation

- [Agent Spec Format](docs/AGENT_SPEC.md)
- [Prompt Schemas](docs/PROMPT_SCHEMAS.md)
- [AOP Design](docs/AOP_DESIGN.md)
- [Domain Adapters](docs/DOMAIN_ADAPTERS.md)
- [Agent Catalog](docs/CATALOG.md) _(auto-generated)_

## Examples

See `examples/` for pre-built agents:
- `strategist-gpt/` - Strategic advisor
- `research-gpt/` - Research assistant
- `ui-ux-gpt/` - UI/UX designer

## Contributing

1. Add your agent spec in `agents/`
2. Run `npm run validate`
3. Run `npm run generate:docs`
4. Submit a PR

## License

MIT
