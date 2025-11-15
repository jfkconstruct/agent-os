# Agent Specification Format

This document describes the format for defining agents in Agent-OS.

## Overview

Agent specifications are defined in YAML files with the `.agent.yml` extension. Each agent spec describes:

- **Identity & Role**: Who the agent is and how it behaves
- **Goals**: What the agent aims to accomplish
- **I/O Schemas**: Structured input and output formats
- **Operation Pipeline (AOP)**: Step-by-step execution flow
- **Capabilities**: What the agent can do

## Spec Structure

```yaml
id: string              # Unique identifier (e.g., "strategist")
version: number         # Spec version (e.g., 1)
label: string          # Human-readable name
description: string    # Multi-line description

role:
  identity: string     # Agent's persona and role
  tone: string[]       # Communication style (e.g., ["direct", "supportive"])
  constraints: string[] # Hard rules and limitations

goals: string[]        # Primary objectives

io:
  input_schema: string  # Reference to JSON schema file
  output_schema: string # Reference to JSON schema file

aop: string            # Reference to AOP YAML file

capabilities: string[] # List of agent capabilities

examples:              # Optional examples
  - name: string
    prompt_ref: string # Reference to example file

tags: string[]         # Categorization tags
```

## Example

See `agents/core/strategist.agent.yml` for a complete example.

## Validation

All agent specs are validated against Zod schemas. Run:

```bash
npm run validate
```

## See Also

- [AOP Design](AOP_DESIGN.md)
- [Prompt Schemas](PROMPT_SCHEMAS.md)
