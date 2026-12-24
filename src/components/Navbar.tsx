import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight, Compass, FlaskConical, Menu, X } from 'lucide-react';
import { ScratchpadLogo } from './ScratchpadLogo';
import { useIntro } from '../context/IntroContext';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const { phase, animateEntrance } = useIntro();
  const [open, setOpen] = React.useState(false);

  const navHidden = animateEntrance && phase === 'intro';

  const navItems = [
    {
      to: '/',
      label: 'Experiments',
      icon: FlaskConical,
      match: (p: string) => p === '/' || p.startsWith('/experiments'),
    },
    {
      to: '/explorer',
      label: 'Learning Explorer',
      icon: Compass,
      match: (p: string) => p.startsWith('/explorer'),
    },
  ];

  const isExplorer = location.pathname.startsWith('/explorer');

  return (
    <header
      className="sticky top-0 z-50 border-b border-[#242421] bg-[#0a0a0a]/95 backdrop-blur-sm transition-[opacity,transform] duration-250 ease-out"
      style={
        animateEntrance
          ? {
              opacity: navHidden ? 0 : 1,
              transform: navHidden ? 'translateY(10px)' : 'translateY(0)',
            }
          : undefined
      }
    >
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-2 items-center px-4 sm:px-6 md:grid-cols-3 lg:px-8">
        {/* Left: Logo & wordmark */}
        <div className="flex items-center">
          <Link
            to="/"
            className="group inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00]"
            aria-label="Scratchpad home"
          >
            <ScratchpadLogo
              className="h-7 w-7 transition-transform duration-200 group-hover:scale-105"
              showWordmark
            />
          </Link>
        </div>

        {/* Center: Primary navigation */}
        <nav
          className="hidden items-center justify-center gap-6 md:flex"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const active = item.match(location.pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative inline-flex h-16 items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:text-[#c8ff00] ${
                  active ? 'text-[#f0eee6]' : 'text-[#8e8c84] hover:text-[#f0eee6]'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#c8ff00]' : 'text-[#66645d]'}`} />
                <span>{item.label}</span>
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#c8ff00]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Single clear CTA / Mobile toggle */}
        <div className="flex items-center justify-end gap-2">
          {!isExplorer && (
            <Link
              to="/explorer"
              className="hidden h-9 items-center gap-1.5 bg-[#c8ff00] px-3.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0a0a0a] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#f0eee6] md:inline-flex"
            >
              <span>Open Explorer</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center border border-[#2c2c28] text-[#f0eee6] transition-colors hover:border-[#c8ff00]/60 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ff00] md:hidden"
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t border-[#242421] bg-[#0a0a0a] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = item.match(location.pathname);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-2.5 border-l-2 px-3 py-2.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                    active
                      ? 'border-[#c8ff00] bg-[#141412] text-[#f0eee6]'
                      : 'border-transparent text-[#8e8c84] hover:bg-[#111110] hover:text-[#f0eee6]'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-[#c8ff00]' : 'text-[#66645d]'}`} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
