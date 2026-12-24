import React, { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { runSimulatedScenario } from './react';

export const ReActExperimentLab: React.FC = () => {
  const [scenarioId, setScenarioId] = useState<'hardware-budget' | 'missing-item'>('hardware-budget');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const scenario = useMemo(() => runSimulatedScenario(scenarioId), [scenarioId]);
  const safeIdx = Math.min(stepIdx, scenario.steps.length - 1);
  const active = scenario.steps[safeIdx];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStepIdx((s) => {
        if (s >= scenario.steps.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, scenario.steps.length]);

  const switchScenario = (id: 'hardware-budget' | 'missing-item') => {
    setPlaying(false);
    setScenarioId(id);
    setStepIdx(0);
  };

  return (
    <div className="space-y-5">
      {/* Honest simulated badge + controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#242421] bg-[#111110] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
            className="border border-[#2c2c28] bg-[#141412] p-2 text-[#9b988e] hover:border-[#c8ff00]"
            aria-label="Reset trace"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.max(0, s - 1))}
            className="border border-[#2c2c28] bg-[#141412] p-2 text-[#9b988e] hover:border-[#c8ff00]"
            aria-label="Previous step"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (safeIdx >= scenario.steps.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 bg-[#c8ff00] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase text-[#0a0a0a]"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? 'Pause' : 'Step loop'}
          </button>
          <button
            type="button"
            onClick={() => setStepIdx((s) => Math.min(scenario.steps.length - 1, s + 1))}
            className="border border-[#2c2c28] bg-[#141412] p-2 text-[#9b988e] hover:border-[#c8ff00]"
            aria-label="Next step"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
          <span className="ml-2 font-mono text-xs text-[#c8ff00]">
            {safeIdx + 1} / {scenario.steps.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
          <span className="border border-[#c7a455]/50 bg-[#17150f] px-2 py-1 uppercase text-[#c7a455]">
            Simulated trace (local tools)
          </span>
          <button
            type="button"
            onClick={() => switchScenario('hardware-budget')}
            className={`border px-2.5 py-1 uppercase ${
              scenarioId === 'hardware-budget' ? 'border-[#c8ff00] text-[#c8ff00]' : 'border-[#2c2c28] text-[#9b988e]'
            }`}
          >
            Tool chain
          </button>
          <button
            type="button"
            onClick={() => switchScenario('missing-item')}
            className={`border px-2.5 py-1 uppercase ${
              scenarioId === 'missing-item' ? 'border-[#c8ff00] text-[#c8ff00]' : 'border-[#2c2c28] text-[#9b988e]'
            }`}
          >
            Missing item
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Step detail */}
        <div className="space-y-4 border border-[#242421] bg-[#111110] p-5 lg:col-span-6">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
            Active step · {active.kind.replace('_', ' ')}
          </div>
          <h3 className="font-display text-xl font-semibold text-[#f0eee6]">{active.label}</h3>
          <p className="text-sm text-[#c8c5ba]">{active.summary}</p>

          {active.toolName && (
            <div className="border border-[#242421] bg-[#0a0a0a] p-3 font-mono text-xs space-y-2">
              <div>
                <span className="text-[#6e6c64]">tool: </span>
                <span className="text-[#5eb8c4]">{active.toolName}</span>
              </div>
              {active.toolArgs && (
                <div>
                  <span className="text-[#6e6c64]">args: </span>
                  <span className="text-[#f0eee6]">{JSON.stringify(active.toolArgs)}</span>
                </div>
              )}
              {active.toolOutput !== undefined && (
                <div>
                  <span className="text-[#6e6c64]">result: </span>
                  <span className="text-[#c8ff00]">{active.toolOutput}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Message state stack */}
        <div className="border border-[#242421] bg-[#111110] p-5 lg:col-span-6">
          <div className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#9b988e]">
            Conversation state ({active.stateSnapshot.length} messages)
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto font-mono text-[11px]">
            {active.stateSnapshot.map((msg, i) => (
              <div
                key={i}
                className={`border p-2.5 ${
                  i === active.stateSnapshot.length - 1
                    ? 'border-[#c8ff00]/60 bg-[#c8ff00]/10'
                    : 'border-[#1f1f1c] bg-[#0c0c0b]'
                }`}
              >
                <span className="uppercase text-[#6e6c64]">{msg.role}: </span>
                <span className="text-[#e5e2d9]">{msg.content}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
