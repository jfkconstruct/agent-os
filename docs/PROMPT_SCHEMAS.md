# Prompt Schemas

This document describes how to define input and output schemas for agents.

## Overview

Prompt schemas define the structure of data flowing into and out of agents. They are:

1. Written in TypeScript using Zod
2. Auto-converted to JSON Schema
3. Used for validation and documentation

## Location

- **TypeScript definitions**: `schemas/prompts/<agent>.input.ts` and `<agent>.output.ts`
- **Generated JSON Schema**: `schemas/json/<agent>.input.json` and `<agent>.output.json`

## Example Input Schema

```typescript
import { z } from "zod";

export const StrategistInputSchema = z.object({
  context: z.string().describe("Current situation or problem"),
  goal: z.string().describe("What you want to achieve"),
  constraints: z.array(z.string()).default([]).describe("Limitations or requirements"),
  resources: z.array(z.string()).default([]).describe("Available resources"),
  timeframe: z.string().optional().describe("Time constraint"),
});

export type StrategistInput = z.infer<typeof StrategistInputSchema>;
```

## Example Output Schema

```typescript
import { z } from "zod";

export const StrategistOutputSchema = z.object({
  clarified_goal: z.string(),
  assumptions: z.array(z.string()),
  options: z.array(z.object({
    name: z.string(),
    description: z.string(),
    pros: z.array(z.string()),
    cons: z.array(z.string()),
    effort: z.enum(["low", "medium", "high"]),
  })),
  recommendation: z.object({
    option: z.string(),
    reasoning: z.string(),
    next_steps: z.array(z.string()),
  }),
});

export type StrategistOutput = z.infer<typeof StrategistOutputSchema>;
```

## Generating JSON Schemas

After creating or modifying TypeScript schemas, run:

```bash
npm run generate:json-schemas
```

This will create corresponding JSON Schema files in `schemas/json/`.

## Best Practices

1. **Use descriptive field names**: Make it clear what each field represents
2. **Add descriptions**: Use `.describe()` for all fields
3. **Set sensible defaults**: Use `.default()` where appropriate
4. **Use enums for fixed values**: Prefer `z.enum()` over `z.string()` when values are limited
5. **Keep it focused**: Each schema should serve one clear purpose

## See Also

- [Agent Spec Format](AGENT_SPEC.md)
- [AOP Design](AOP_DESIGN.md)
