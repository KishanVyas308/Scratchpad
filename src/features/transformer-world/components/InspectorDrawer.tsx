import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { MathTex } from '../../../components/MathTex';
import type { SceneNodeMeta } from '../sceneGraph';

interface InspectorDrawerProps {
  meta: SceneNodeMeta;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({ meta }) => {
  const [open, setOpen] = useState(false);

  const hasExtras = Boolean(meta.latex || meta.code || (meta.tests && meta.tests.length > 0));

  return (
    <div className="border-t border-[#242421] bg-[#0e0e0d]">
      {/* Always-compact Input -> Operation -> Output bar */}
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="border border-[#242421] bg-[#141412] px-2 py-1 text-[#c8c5ba]">
            <span className="mr-1.5 text-[#6e6c64]">IN</span>
            {meta.inputLabel}
          </span>
          <span className="text-[#c8ff00]">→</span>
          <span className="border border-[#c8ff00]/35 bg-[#c8ff00]/10 px-2 py-1 text-[#c8ff00]">
            {meta.operationLabel}
          </span>
          <span className="text-[#c8ff00]">→</span>
          <span className="border border-[#242421] bg-[#141412] px-2 py-1 text-[#f0eee6]">
            <span className="mr-1.5 text-[#6e6c64]">OUT</span>
            {meta.outputLabel}
          </span>
        </div>

        {hasExtras && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="inline-flex items-center gap-1.5 border border-[#2c2c28] bg-[#111110] px-3 py-1 font-mono text-[10.5px] uppercase tracking-wider text-[#9b988e] hover:border-[#c8ff00] hover:text-[#c8ff00]"
          >
            <span>Math & Code</span>
            {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {/* Expandable context drawer */}
      {open && hasExtras && (
        <div className="border-t border-[#1e1e1b] bg-[#0a0a0a]">
          <div className="mx-auto grid max-w-[1440px] gap-4 px-4 py-4 sm:px-6 md:grid-cols-3 lg:px-8">
            <div className="space-y-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#6e6c64]">
                Why it matters
              </div>
              <p className="text-xs leading-relaxed text-[#c8c5ba]">{meta.why}</p>
              {meta.latex && (
                <div className="overflow-x-auto border border-[#242421] bg-[#111110] p-3 text-[#f0eee6]">
                  <MathTex tex={meta.latex} display />
                </div>
              )}
            </div>

            {meta.code && (
              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#6e6c64]">
                  {meta.codePath ?? 'Reference implementation'}
                </div>
                <pre className="overflow-x-auto border border-[#242421] bg-[#111110] p-3 font-mono text-[10.5px] leading-relaxed text-[#e5e2d9]">
                  <code>{meta.code}</code>
                </pre>
              </div>
            )}

            {meta.tests && meta.tests.length > 0 && (
              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#6e6c64]">
                  Verified invariants
                </div>
                <ul className="space-y-1.5">
                  {meta.tests.map((t, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 border border-[#242421] bg-[#111110] p-2.5 font-mono text-[10.5px] text-[#d6d3c8]"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c8ff00]" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
