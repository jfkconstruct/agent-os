# Agent Operation Pipeline (AOP) Design

This document describes the AOP format for defining how agents execute tasks.

## Overview

An **Agent Operation Pipeline (AOP)** is a declarative state machine that defines:

- The sequence of steps an agent follows
- What each step does
- How data flows between steps

Think of it as a "workflow definition" for your agent.

## Format

AOPs are defined in YAML files located in `schemas/aops/<agent>.aop.yml`.

```yaml
id: string           # Unique AOP identifier
agent_id: string     # Associated agent ID
steps:
  - id: string       # Step identifier
    description: string  # What this step does
    prompt_template: string  # Path to .md template
    input_from: string      # Where input comes from
    output_to: string       # Where output goes
```

## Example

```yaml
id: strategist.aop.v1
agent_id: strategist
steps:
  - id: clarify
    description: "Clarify goal, constraints, and hidden assumptions"
    prompt_template: "aops/strategist/01_clarify.md"
    input_from: "user"
    output_to: "context.clarified"

  - id: map_options
    description: "Generate 3-5 strategic options"
    prompt_template: "aops/strategist/02_map_options.md"
    input_from: "context.clarified"
    output_to: "context.options"

  - id: prioritize
    description: "Rank options based on constraints"
    prompt_template: "aops/strategist/03_prioritize.md"
    input_from: "context.options"
    output_to: "context.plan"

  - id: deliver
    description: "Format final output for user"
    prompt_template: "aops/_shared/deliver_plan.md"
    input_from: "context.plan"
    output_to: "final"
```

## Data Flow

- **`input_from`**: Can be `"user"`, `"context.<name>"`, or a previous step's output
- **`output_to`**: Can be `"context.<name>"`, `"final"`, or stored for later steps

## Prompt Templates

Each step references a Markdown template in `prompts/aops/<agent>/`.

Example template (`prompts/aops/strategist/01_clarify.md`):

```markdown
# Step 1: Clarify

Review the user's input and clarify:

1. **The real goal** - What do they actually want to achieve?
2. **Hidden assumptions** - What are they assuming but not stating?
3. **Constraints** - What limitations exist?

Output a structured clarification.
```

## Best Practices

1. **Keep steps focused**: Each step should do one thing well
2. **Name steps clearly**: Use descriptive IDs like `clarify`, `analyze`, `synthesize`
3. **Document data flow**: Make it clear how data moves through the pipeline
4. **Reuse templates**: Share common templates across agents (use `_shared/`)

## See Also

- [Agent Spec Format](AGENT_SPEC.md)
- [Prompt Schemas](PROMPT_SCHEMAS.md)
