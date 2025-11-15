# Agent OS - Knowledge Base System

An intelligent agent operating system with integrated knowledge base support for building specialized AI agents.

## Features

- **Knowledge Base System** - Organize and integrate domain knowledge into agents
- **Multiple Knowledge Modes** - Support for full, summary, and RAG modes
- **Type-Safe Agent Specs** - TypeScript-based agent configuration
- **Validation & Compilation** - Automated validation and build process
- **Documentation Generation** - Auto-generated agent documentation

## Project Structure

```
agent-os/
├── agents/              # Agent specification files
│   └── core/           # Core agents
│       ├── strategist.agent.yml
│       ├── ui-ux.agent.yml
│       └── research.agent.yml
├── knowledge/          # Knowledge base files
│   ├── core/          # Core knowledge (shared across agents)
│   ├── domain/        # Domain-specific knowledge
│   └── agents/        # Agent-specific knowledge
├── lib/               # Core library code
│   └── core/
│       └── types.ts   # TypeScript type definitions
├── scripts/           # Build and utility scripts
│   ├── validate.ts    # Agent validation
│   ├── buildAgent.ts  # Agent compilation
│   └── generateDocs.ts # Documentation generation
├── docs/              # Generated documentation
└── dist/              # Compiled agents

```

## Quick Start

### Installation

```bash
npm install
```

### Validate Agents

```bash
npm run validate
```

Validates all agent specifications, checking for:
- Required fields
- Knowledge path existence
- Valid knowledge modes
- Proper file types

### Build Agents

```bash
npm run build
```

Compiles agents with integrated knowledge bases:
- Resolves knowledge paths
- Loads knowledge content
- Processes based on mode (full/summary/rag)
- Generates compiled agent JSON files

### Generate Documentation

```bash
npm run docs
```

Creates markdown documentation for all agents:
- Agent metadata
- Knowledge sources
- Available tools
- System prompts

### Build Everything

```bash
npm run build:all
```

Runs validation, build, and documentation generation.

## Knowledge Base System

### Knowledge Modes

The system supports three knowledge processing modes:

#### 1. Full Mode (`mode: "full"`)

Embeds complete knowledge base content directly into the agent's system prompt.

**Best for:**
- Critical reference material
- Small to medium knowledge bases
- Information that needs to be immediately accessible

**Example:**
```yaml
knowledge:
  include:
    - "knowledge/core/ui-ux"
  mode: "full"
```

#### 2. Summary Mode (`mode: "summary"`)

Processes knowledge files to extract key information and summaries.

**Best for:**
- Large knowledge bases
- Background/contextual information
- Reducing token usage

**Example:**
```yaml
knowledge:
  include:
    - "knowledge/core/strategy"
  mode: "summary"
```

**Note:** Summary mode currently uses a placeholder implementation. Enhance with your preferred summarization method.

#### 3. RAG Mode (`mode: "rag"`)

Lists knowledge sources for retrieval without embedding content. Knowledge is retrieved dynamically based on queries.

**Best for:**
- Very large knowledge bases
- Dynamic information retrieval
- Minimizing prompt size

**Example:**
```yaml
knowledge:
  include:
    - "knowledge/domain/legal"
  mode: "rag"
```

**Note:** RAG mode creates a retrieval config. Integration with a vector database or retrieval system is required.

### Knowledge Organization

#### `knowledge/core/`
Shared knowledge available to multiple agents:
- Design principles
- Strategic frameworks
- Best practices
- Common methodologies

#### `knowledge/domain/`
Domain-specific expertise:
- Industry knowledge
- Technical specifications
- Compliance requirements
- Domain terminology

#### `knowledge/agents/`
Agent-specific cheatsheets and guidelines:
- Operational procedures
- Quick reference guides
- Agent-specific templates

### Supported File Types

- `.md` - Markdown (recommended)
- `.txt` - Plain text
- `.json` - JSON data
- `.yaml` / `.yml` - YAML data

## Creating an Agent

### 1. Create Agent Specification

Create a YAML file in `agents/` (e.g., `agents/core/myagent.agent.yml`):

```yaml
name: "My Agent"
description: "Agent description here"
version: "1.0.0"
model: "claude-sonnet-4"
temperature: 0.7
maxTokens: 4096

systemPrompt: |
  You are a specialized AI agent...

tools:
  - "web_search"
  - "document_analysis"

knowledge:
  include:
    - "knowledge/core/strategy"
    - "knowledge/agents/myagent"
  mode: "full"
```

### 2. Add Knowledge Base Content

Create knowledge files in the `knowledge/` directory:

```bash
mkdir -p knowledge/agents/myagent
echo "# My Agent Knowledge" > knowledge/agents/myagent/guide.md
```

### 3. Validate

```bash
npm run validate
```

### 4. Build

```bash
npm run build
```

Your compiled agent will be in `dist/agents/myagent.agent.json`.

## Agent Specification Reference

### Required Fields

- `name` (string) - Agent name
- `description` (string) - Agent description
- `version` (string) - Version number (semver recommended)

### Optional Fields

- `model` (string) - AI model to use
- `temperature` (number) - Temperature setting (0.0-1.0)
- `maxTokens` (number) - Maximum tokens
- `systemPrompt` (string) - Base system prompt
- `tools` (array) - Available tools
- `knowledge` (object) - Knowledge base configuration

### Knowledge Configuration

```typescript
knowledge: {
  include: string[];  // Paths relative to project root
  mode: "full" | "summary" | "rag";
}
```

## Examples

See the example agents in `agents/core/`:

- **strategist.agent.yml** - Strategic thinking with full knowledge mode
- **ui-ux.agent.yml** - UI/UX design with full knowledge mode
- **research.agent.yml** - Research assistant with summary mode

## Development

### Project Scripts

- `npm run validate` - Validate all agents
- `npm run build` - Build all agents
- `npm run docs` - Generate documentation
- `npm run build:all` - Run all build steps

### TypeScript Types

All types are defined in `lib/core/types.ts`:

- `AgentSpec` - Agent specification
- `KnowledgeConfig` - Knowledge base configuration
- `CompiledAgent` - Compiled agent with processed knowledge
- `ValidationResult` - Validation results

## Extending the System

### Custom Knowledge Processing

Modify `scripts/buildAgent.ts` to implement custom knowledge processing:

```typescript
function generateSummary(filePath: string, content: string): string {
  // Your custom summarization logic
  // Could integrate with LLM APIs, extractive summarization, etc.
}
```

### RAG Integration

To integrate RAG mode with a vector database:

1. Modify `compileKnowledgeBase()` in `buildAgent.ts`
2. Add vector embedding generation
3. Store embeddings in your vector database
4. Generate retrieval configuration

### Additional Validation Rules

Extend `validateAgentSpec()` in `scripts/validate.ts`:

```typescript
// Add custom validation rules
if (customCondition) {
  result.errors.push('Custom validation error');
}
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run build:all` to validate
5. Submit a pull request

## License

MIT

## Support

For issues, questions, or contributions, please open an issue on GitHub.
