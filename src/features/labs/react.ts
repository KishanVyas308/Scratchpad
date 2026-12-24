/**
 * Deterministic simulated ReAct tool-call loop trace.
 * Explicitly separated from live LLM calls: executes real local tools
 * against a scripted decision policy so state transitions are transparent.
 */

export interface ToolDefinition {
  name: string;
  description: string;
  run: (args: Record<string, string | number>) => string;
}

export interface AgentStep {
  step: number;
  kind: 'input' | 'decision' | 'tool_call' | 'tool_result' | 'final';
  label: string;
  summary: string;
  toolName?: string;
  toolArgs?: Record<string, string | number>;
  toolOutput?: string;
  stateSnapshot: Array<{ role: string; content: string }>;
}

export interface AgentScenario {
  id: string;
  title: string;
  prompt: string;
  steps: AgentStep[];
}

export const DEMO_TOOLS: Record<string, ToolDefinition> = {
  lookup_price: {
    name: 'lookup_price',
    description: 'Returns static demo price for a known hardware item.',
    run: (args) => {
      const db: Record<string, number> = {
        'gpu-a100': 10500,
        'gpu-h100': 28500,
        'ram-64gb': 210,
      };
      const item = String(args.item ?? '').toLowerCase();
      return item in db ? `${db[item]}` : 'NOT_FOUND';
    },
  },
  calc: {
    name: 'calc',
    description: 'Safe arithmetic helper for multiply/add.',
    run: (args) => {
      const a = Number(args.a ?? 0);
      const b = Number(args.b ?? 0);
      const op = String(args.op ?? 'add');
      if (op === 'mul') return String(a * b);
      if (op === 'sub') return String(a - b);
      return String(a + b);
    },
  },
};

export function runSimulatedScenario(id: 'hardware-budget' | 'missing-item'): AgentScenario {
  if (id === 'missing-item') {
    const prompt = 'Check price for gpu-rtx9999 and report availability.';
    const p1 = DEMO_TOOLS.lookup_price.run({ item: 'gpu-rtx9999' });
    const h0 = [{ role: 'user', content: prompt }];
    const h1 = [...h0, { role: 'assistant', content: 'tool_call: lookup_price({ item: "gpu-rtx9999" })' }];
    const h2 = [...h1, { role: 'tool', content: p1 }];
    const finalMsg = 'gpu-rtx9999 was not found in the local catalog (returned NOT_FOUND).';
    const h3 = [...h2, { role: 'assistant', content: finalMsg }];

    return {
      id,
      title: 'Graceful tool miss',
      prompt,
      steps: [
        {
          step: 1,
          kind: 'input',
          label: 'User prompt',
          summary: prompt,
          stateSnapshot: h0,
        },
        {
          step: 2,
          kind: 'tool_call',
          label: 'Decision → Tool call',
          summary: 'Need catalog data before answering; dispatch lookup_price.',
          toolName: 'lookup_price',
          toolArgs: { item: 'gpu-rtx9999' },
          stateSnapshot: h1,
        },
        {
          step: 3,
          kind: 'tool_result',
          label: 'Tool result',
          summary: 'Tool returned NOT_FOUND. Agent must NOT hallucinate a price.',
          toolName: 'lookup_price',
          toolOutput: p1,
          stateSnapshot: h2,
        },
        {
          step: 4,
          kind: 'final',
          label: 'Final output',
          summary: finalMsg,
          stateSnapshot: h3,
        },
      ],
    };
  }

  const prompt = 'What do 2× gpu-a100 plus 1× ram-64gb cost?';
  const gpuPrice = DEMO_TOOLS.lookup_price.run({ item: 'gpu-a100' });
  const gpuTotal = DEMO_TOOLS.calc.run({ op: 'mul', a: Number(gpuPrice), b: 2 });
  const ramPrice = DEMO_TOOLS.lookup_price.run({ item: 'ram-64gb' });
  const grandTotal = DEMO_TOOLS.calc.run({ op: 'add', a: Number(gpuTotal), b: Number(ramPrice) });

  const h0 = [{ role: 'user', content: prompt }];
  const h1 = [...h0, { role: 'assistant', content: 'tool_call: lookup_price({ item: "gpu-a100" })' }];
  const h2 = [...h1, { role: 'tool', content: gpuPrice }];
  const h3 = [...h2, { role: 'assistant', content: `tool_call: calc({ op: "mul", a: ${gpuPrice}, b: 2 })` }];
  const h4 = [...h3, { role: 'tool', content: gpuTotal }];
  const h5 = [...h4, { role: 'assistant', content: 'tool_call: lookup_price({ item: "ram-64gb" })' }];
  const h6 = [...h5, { role: 'tool', content: ramPrice }];
  const h7 = [...h6, { role: 'assistant', content: `tool_call: calc({ op: "add", a: ${gpuTotal}, b: ${ramPrice} })` }];
  const h8 = [...h7, { role: 'tool', content: grandTotal }];
  const finalMsg = `2× gpu-a100 ($${gpuTotal}) + 1× ram-64gb ($${ramPrice}) = $${grandTotal}.`;
  const h9 = [...h8, { role: 'assistant', content: finalMsg }];

  return {
    id: 'hardware-budget',
    title: 'Multi-step tool chain',
    prompt,
    steps: [
      { step: 1, kind: 'input', label: 'User prompt', summary: prompt, stateSnapshot: h0 },
      {
        step: 2,
        kind: 'tool_call',
        label: 'Call lookup_price (GPU)',
        summary: 'Look up unit price for gpu-a100.',
        toolName: 'lookup_price',
        toolArgs: { item: 'gpu-a100' },
        stateSnapshot: h1,
      },
      {
        step: 3,
        kind: 'tool_result',
        label: 'Result: gpu-a100',
        summary: `Catalog returned ${gpuPrice}.`,
        toolName: 'lookup_price',
        toolOutput: gpuPrice,
        stateSnapshot: h2,
      },
      {
        step: 4,
        kind: 'tool_call',
        label: 'Call calc (2 × GPU)',
        summary: 'Multiply unit price by quantity 2.',
        toolName: 'calc',
        toolArgs: { op: 'mul', a: Number(gpuPrice), b: 2 },
        stateSnapshot: h3,
      },
      {
        step: 5,
        kind: 'tool_result',
        label: 'Result: GPU subtotal',
        summary: `calc returned ${gpuTotal}.`,
        toolName: 'calc',
        toolOutput: gpuTotal,
        stateSnapshot: h4,
      },
      {
        step: 6,
        kind: 'tool_call',
        label: 'Call lookup_price (RAM)',
        summary: 'Look up unit price for ram-64gb.',
        toolName: 'lookup_price',
        toolArgs: { item: 'ram-64gb' },
        stateSnapshot: h5,
      },
      {
        step: 7,
        kind: 'tool_result',
        label: 'Result: ram-64gb',
        summary: `Catalog returned ${ramPrice}.`,
        toolName: 'lookup_price',
        toolOutput: ramPrice,
        stateSnapshot: h6,
      },
      {
        step: 8,
        kind: 'tool_call',
        label: 'Call calc (Total)',
        summary: 'Add GPU subtotal and RAM price.',
        toolName: 'calc',
        toolArgs: { op: 'add', a: Number(gpuTotal), b: Number(ramPrice) },
        stateSnapshot: h7,
      },
      {
        step: 9,
        kind: 'tool_result',
        label: 'Result: Grand total',
        summary: `calc returned ${grandTotal}.`,
        toolName: 'calc',
        toolOutput: grandTotal,
        stateSnapshot: h8,
      },
      {
        step: 10,
        kind: 'final',
        label: 'Final output',
        summary: finalMsg,
        stateSnapshot: h9,
      },
    ],
  };
}
