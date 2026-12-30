/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import appDataRaw from './data/appData.json';
import { AppData } from './types';
import { SplashScreen } from './components/SplashScreen';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SearchModal } from './components/SearchModal';
import { SynthesisView } from './views/SynthesisView';
import { DecisionTreeView } from './views/DecisionTreeView';
import { PromptsView } from './views/PromptsView';
import { PracticalCasesView } from './views/PracticalCasesView';
import { ModelsView } from './views/ModelsView';
import { ChecklistView } from './views/ChecklistView';
import { GuideView } from './views/GuideView';
import { GlossaryView } from './views/GlossaryView';
import { QuizView } from './views/QuizView';
import { SavedView } from './views/SavedView';
import { SourceView } from './views/SourceView';
import { BrandLogo, IngegneriaWordmark } from './components/BrandLogo';
import { Sparkles, ShieldCheck, Heart } from 'lucide-react';

const appData = appDataRaw as unknown as AppData;

const VALID_ROUTES = new Set([
  'guida',
  'sintesi',
  'prompt',
  'pratica',
  'modelli',
  'checklist',
  'glossario',
  'quiz',
  'albero',
  'salvati',
  'fonte',
]);

export default function App() {
  // Splash Screen: shown initially once, or on manual request
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem('cni_splash_seen');
    } catch {
      return true;
    }
  });

  // Mobile sidebar drawer & desktop breakpoint (matches Tailwind lg: 1024px)
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const mainContentRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      if (e.matches) {
        setSidebarOpen(false);
      }
    };
    setIsDesktop(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const handleCloseSidebarWithFocus = useCallback(() => {
    setSidebarOpen(false);
    window.requestAnimationFrame(() => {
      menuButtonRef.current?.focus();
    });
  }, []);

  const handleFocusMainContent = useCallback(() => {
    mainContentRef.current?.focus({ preventScroll: true });
  }, []);

  // Routing
  const [currentRoute, setCurrentRoute] = useState<string>('fonte');
  const [routeArg, setRouteArg] = useState<string | undefined>(undefined);

  // Modals
  const [searchOpen, setSearchOpen] = useState(false);

  // Bookmarks / Saved
  const [savedKeys, setSavedKeys] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('cni_saved_keys');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Sync hash routing
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) {
        setCurrentRoute('fonte');
        setRouteArg(undefined);
        return;
      }

      if (hash.startsWith('tree-')) {
        setCurrentRoute('albero');
        setRouteArg(decodeURIComponent(hash.slice('tree-'.length)) || undefined);
        return;
      }

      const [rawRoute, ...rest] = hash.split('/');
      const normalizedRoute = VALID_ROUTES.has(rawRoute) ? rawRoute : 'fonte';
      setCurrentRoute(normalizedRoute);
      setRouteArg(
        VALID_ROUTES.has(rawRoute) && rest.length
          ? decodeURIComponent(rest.join('/'))
          : undefined
      );
    };

    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Keyboard shortcut: Cmd/Ctrl + K to open search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navigateTo = (route: string, arg?: string) => {
    const targetRoute = VALID_ROUTES.has(route) ? route : 'fonte';
    if (arg) {
      window.location.hash = `${targetRoute}/${encodeURIComponent(arg)}`;
    } else {
      window.location.hash = targetRoute;
    }
    setCurrentRoute(targetRoute);
    setRouteArg(arg);
    if (!(targetRoute === 'albero' && arg)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleSave = (key: string) => {
    setSavedKeys((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      try {
        localStorage.setItem('cni_saved_keys', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleSplashFinish = () => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('cni_splash_seen', '1');
    } catch {}
  };

  // If splash is active, show the splash screen
  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  const isMobileDrawerOpen = !isDesktop && sidebarOpen;

  return (
    <div className="min-h-screen bg-[#0b1f3a] text-slate-100 flex flex-col bg-tech-grid selection:bg-sky-500 selection:text-white">
      {/* Sidebar navigation */}
      <Sidebar
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        savedCount={savedKeys.length}
        isOpen={sidebarOpen}
        isDesktop={isDesktop}
        onClose={() => setSidebarOpen(false)}
        onCloseWithFocusReturn={handleCloseSidebarWithFocus}
        onAfterMobileNavigate={handleFocusMainContent}
      />

      {/* Main Container */}
      <div
        inert={isMobileDrawerOpen}
        aria-hidden={isMobileDrawerOpen ? true : undefined}
        className="flex-1 lg:ml-72 flex flex-col min-w-0"
      >
        <Header
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          isSidebarOpen={isMobileDrawerOpen}
          menuButtonRef={menuButtonRef}
          onOpenSearch={() => setSearchOpen(true)}
          onReopenSplash={() => setShowSplash(true)}
          savedCount={savedKeys.length}
          onOpenSaved={() => navigateTo('salvati')}
        />

        {/* View Content */}
        <main
          ref={mainContentRef}
          id="main-content"
          tabIndex={-1}
          className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto focus:outline-none"
        >
          {currentRoute === 'sintesi' && (
            <SynthesisView
              summaries={appData.summaries}
              activeSummaryId={routeArg}
              onSelectSummary={(id) => navigateTo('sintesi', id)}
              onNavigate={navigateTo}
              isSaved={(k) => savedKeys.includes(k)}
              onToggleSave={toggleSave}
            />
          )}

          {currentRoute === 'albero' && (
            <DecisionTreeView
              onNavigate={navigateTo}
              targetNodeId={routeArg}
            />
          )}

          {currentRoute === 'prompt' && (
            <PromptsView
              prompts={appData.prompts}
              activePromptId={
                routeArg && !Number.isNaN(parseInt(routeArg, 10))
                  ? parseInt(routeArg, 10)
                  : undefined
              }
              onSelectPrompt={(id) => navigateTo('prompt', id ? String(id) : undefined)}
              isSaved={(k) => savedKeys.includes(k)}
              onToggleSave={toggleSave}
            />
          )}

          {currentRoute === 'pratica' && (
            <PracticalCasesView
              cases={appData.practical}
              initialTopic={routeArg}
              isSaved={(k) => savedKeys.includes(k)}
              onToggleSave={toggleSave}
            />
          )}

          {currentRoute === 'modelli' && (
            <ModelsView
              models={appData.models}
              activeModelId={routeArg}
              isSaved={(k) => savedKeys.includes(k)}
              onToggleSave={toggleSave}
            />
          )}

          {currentRoute === 'checklist' && (
            <ChecklistView checkGroups={appData.checks} />
          )}

          {currentRoute === 'guida' && (
            <GuideView
              chapters={appData.chapters}
              onNavigate={navigateTo}
            />
          )}

          {currentRoute === 'glossario' && (
            <GlossaryView terms={appData.glossary} />
          )}

          {currentRoute === 'quiz' && (
            <QuizView
              questions={appData.quizzes}
              onNavigate={navigateTo}
            />
          )}

          {currentRoute === 'salvati' && (
            <SavedView
              data={appData}
              savedKeys={savedKeys}
              onRemoveSave={toggleSave}
              onNavigate={navigateTo}
            />
          )}

          {currentRoute === 'fonte' && <SourceView />}
        </main>

        {/* Global Footer */}
        <footer className="mt-auto border-t border-sky-500/15 bg-[#0f274a]/60 py-6 px-4 sm:px-8 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <IngegneriaWordmark className="h-4 sm:h-4.5 w-auto" />
                <span className="font-semibold text-slate-300">· Guida pratica all&rsquo;IA per l&rsquo;Ingegnere</span>
              </div>
              <p className="text-[11px] text-slate-400">
                A cura del <strong className="text-slate-300">C3i</strong> (Comitato Italiano Ingegneria dell&rsquo;Informazione) ed edita dal <strong className="text-slate-300">CNI</strong> (Consiglio Nazionale degli Ingegneri).
              </p>
            </div>

            <div className="flex items-center gap-4 text-[11px]">
              <button
                onClick={() => setShowSplash(true)}
                className="text-sky-400 hover:underline"
              >
                Rivedi splash screen
              </button>
              <span>·</span>
              <a
                href="https://www.cni.it/images/News/2026/CNI_-_Guida_pratica_AI_per_ingegnere_Aggiornamento15ott_1.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:underline"
              >
                PDF Guida pratica
              </a>
              <span>·</span>
              <button
                onClick={() => navigateTo('fonte')}
                className="text-slate-400 hover:text-white"
              >
                Crediti e note
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Global Search Modal */}
      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        data={appData}
        onNavigate={navigateTo}
      />
    </div>
  );
}
