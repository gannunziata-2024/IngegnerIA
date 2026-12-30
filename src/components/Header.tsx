import React from 'react';
import { Menu, Search, Play, LogOut, Bookmark, FileText } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
  menuButtonRef: React.RefObject<HTMLButtonElement | null>;
  onOpenSearch: () => void;
  onReopenSplash: () => void;
  savedCount: number;
  onOpenSaved: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleSidebar,
  isSidebarOpen,
  menuButtonRef,
  onOpenSearch,
  onReopenSplash,
  savedCount,
  onOpenSaved
}) => {
  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0b1f3a]/90 backdrop-blur-md border-b border-sky-500/20 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger & small logo on mobile */}
      <div className="flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-sky-950/60 lg:hidden"
          aria-expanded={isSidebarOpen}
          aria-controls="main-sidebar"
          aria-label={isSidebarOpen ? 'Chiudi menu di navigazione' : 'Apri menu di navigazione'}
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden">
          <BrandLogo size="sm" showSubtitle={false} />
        </div>
      </div>

      {/* Middle: Global Search Input / Trigger */}
      <div className="flex-1 max-w-md hidden sm:block">
        <button
          onClick={onOpenSearch}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#0f274a] hover:bg-[#13305a] border border-sky-500/25 text-slate-400 text-xs sm:text-sm transition-all group shadow-inner"
        >
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-sky-400 group-hover:text-sky-300 transition-colors" />
            <span className="truncate">Cerca nella Guida, prompt, quiz...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-semibold text-slate-400 bg-slate-900 border border-slate-700 rounded-md">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile Search Button */}
        <button
          onClick={onOpenSearch}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-sky-950/60 sm:hidden"
          aria-label="Cerca"
        >
          <Search className="w-5 h-5 text-sky-400" />
        </button>

        {/* Install PWA Button */}
        <PWAInstallButton />

        {/* Saved Items badge */}
        <button
          onClick={onOpenSaved}
          className="p-2 rounded-xl bg-[#0f274a] hover:bg-[#13305a] border border-sky-500/20 text-slate-300 hover:text-white transition-colors relative"
          title="Elementi salvati"
        >
          <Bookmark className="w-4 h-4" />
          {savedCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#cd061e] text-white text-[10px] font-bold flex items-center justify-center">
              {savedCount}
            </span>
          )}
        </button>

        {/* Replay splash screen */}
        <button
          onClick={onReopenSplash}
          className="p-2 rounded-xl bg-[#0f274a] hover:bg-[#13305a] border border-sky-500/20 text-slate-300 hover:text-white transition-colors hidden md:flex"
          title="Vedi schermata di avvio IngegnerIA"
        >
          <Play className="w-4 h-4 text-sky-400" />
        </button>
      </div>
    </header>
  );
};
