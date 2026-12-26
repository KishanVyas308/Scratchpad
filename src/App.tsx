import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ExperimentPage } from './pages/ExperimentPage';
import { GlitchIntro } from './components/GlitchIntro';
import { GlobalScratchman } from './components/GlobalScratchman';
import { IntroProvider } from './context/IntroContext';
import { ScratchmanProvider } from './context/ScratchmanContext';

const Explorer = React.lazy(() => import('./features/innovation-tree/Explorer'));

export const App: React.FC = () => {
  return (
    <IntroProvider>
      <ScratchmanProvider>
        <HashRouter>
          <GlitchIntro />
          <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#f0eee6]">
            <Navbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route
                  path="/explorer"
                  element={
                    <React.Suspense fallback={<div className="lab-grid min-h-screen" />}>
                      <Explorer />
                    </React.Suspense>
                  }
                />
                <Route path="/experiments/:categoryKey/:slug" element={<ExperimentPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <Footer />
          </div>
          {/* Single persistent site-wide Scratchman instance */}
          <GlobalScratchman />
        </HashRouter>
      </ScratchmanProvider>
    </IntroProvider>
  );
};

export default App;
