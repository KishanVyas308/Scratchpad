import React from 'react';
import { Link } from 'react-router-dom';
import { ScratchpadLogo } from './ScratchpadLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#242421] bg-[#0a0a0a]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
            aria-label="Scratchpad home"
          >
            <ScratchpadLogo className="h-5 w-5" />
            <span className="font-display text-xs font-semibold tracking-[0.08em] text-[#e5e2d9]">
              SCRATCHPAD
            </span>
          </Link>
          <span className="h-3 w-px bg-[#242421]" aria-hidden="true" />
          <span className="font-mono text-xs text-[#6e6c64]">
            Built out of curiosity.
          </span>
        </div>

        <nav className="flex items-center gap-6 font-mono text-xs text-[#8e8c84]" aria-label="Footer navigation">
          <Link
            to="/"
            className="transition-colors hover:text-[#f0eee6] focus-visible:outline-none focus-visible:text-[#c8ff00]"
          >
            Experiments
          </Link>
          <Link
            to="/explorer"
            className="transition-colors hover:text-[#f0eee6] focus-visible:outline-none focus-visible:text-[#c8ff00]"
          >
            AI Innovation Tree
          </Link>
        </nav>
      </div>
    </footer>
  );
};
