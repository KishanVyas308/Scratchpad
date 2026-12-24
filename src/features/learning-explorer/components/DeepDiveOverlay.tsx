import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, X } from 'lucide-react';
import { MathTex } from '../../../components/MathTex';
import type { DeepDiveTab, SceneMeta } from '../types';

interface DeepDiveOverlayProps {
  scene: SceneMeta;
  onClose: () => void;
  children?: React.ReactNode;
}

export const DeepDiveOverlay: React.FC<DeepDiveOverlayProps> = ({
  scene,
  onClose,
  children,
}) => {
  const { deepDive } = scene;
  const availableTabs: Array<{ id: DeepDiveTab; label: string }> = [
    { id: 'intuition', label: 'Intuition' },
    ...(deepDive.latex ? [{ id: 'math' as const, label: 'Math' }] : []),
    ...(deepDive.code ? [{ id: 'code' as const, label: 'Code' }] : []),
    ...(deepDive.tests && deepDive.tests.length > 0 ? [{ id: 'tests' as const, label: 'Tests' }] : []),
  ];

  const [tab, setTab] = useState<DeepDiveTab>('intuition');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0a0a]/90 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Deep dive: ${deepDive.title}`}
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden border border-[#363631] bg-[#0e0e0d] shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-[#242421] bg-[#141412] px-4 py-3">
          <div className="min-w-0">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#c8ff00]">
              Go Deeper · {scene.label}
            </span>
            <h2 className="truncate font-display text-lg font-semibold text-[#f0eee6]">
              {deepDive.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-3 inline-flex items-center gap-1.5 border border-[#2c2c28] bg-[#111110] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#e5e2d9] hover:border-[#c8ff00] hover:text-[#c8ff00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return
          </button>
        </div>

        {/* Content split */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-12">
          {/* Left: live contextual snapshot/numbers passed from parent */}
          <div className="border-b border-[#242421] bg-[#0a0a0a] p-5 lg:col-span-7 lg:border-b-0 lg:border-r">
            {children ?? (
              <p className="font-mono text-xs text-[#8e8c84]">{scene.summary}</p>
            )}
          </div>

          {/* Right: tabbed explanation */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex border-b border-[#242421] bg-[#111110]">
              {availableTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex-1 py-2.5 font-mono text-[10.5px] uppercase tracking-wider transition-colors ${
                    tab === t.id
                      ? 'border-b-2 border-[#c8ff00] bg-[#161614] text-[#c8ff00]'
                      : 'text-[#8e8c84] hover:text-[#f0eee6]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 text-xs leading-relaxed text-[#c8c5ba]">
              {tab === 'intuition' && <p className="text-sm leading-relaxed">{deepDive.intuition}</p>}

              {tab === 'math' && deepDive.latex && (
                <div className="space-y-3">
                  <div className="overflow-x-auto border border-[#242421] bg-[#111110] p-4 text-[#f0eee6]">
                    <MathTex tex={deepDive.latex} display />
                  </div>
                  <p className="text-[#9b988e]">{deepDive.intuition}</p>
                </div>
              )}

              {tab === 'code' && deepDive.code && (
                <div className="space-y-2">
                  {deepDive.codeLabel && (
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#6e6c64]">
                      {deepDive.codeLabel}
                    </div>
                  )}
                  <pre className="overflow-x-auto border border-[#242421] bg-[#0a0a0a] p-3.5 font-mono text-[11px] leading-relaxed text-[#e5e2d9]">
                    <code>{deepDive.code}</code>
                  </pre>
                </div>
              )}

              {tab === 'tests' && deepDive.tests && (
                <ul className="space-y-2">
                  {deepDive.tests.map((test, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 border border-[#242421] bg-[#111110] p-3"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c8ff00]" />
                      <span className="font-mono text-[11px] text-[#e5e2d9]">{test}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Click outside hint */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close deep dive"
        className="sr-only"
      >
        <X />
      </button>
    </div>
  );
};
