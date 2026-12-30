import React, { useState, useEffect, useRef } from 'react';
import { PromptItem } from '../types';
import { formatPdfPageList } from '../utils/pageFormat';
import { copyToClipboard } from '../utils/clipboard';
import {
  Sparkles,
  Copy,
  Check,
  Bookmark,
  RotateCcw,
  Sliders,
  Wand2,
  AlertCircle
} from 'lucide-react';

interface PromptsViewProps {
  prompts: PromptItem[];
  activePromptId?: number;
  onSelectPrompt: (id?: number) => void;
  isSaved: (key: string) => boolean;
  onToggleSave: (key: string) => void;
}

export const PromptsView: React.FC<PromptsViewProps> = ({
  prompts,
  activePromptId,
  onSelectPrompt,
  isSaved,
  onToggleSave
}) => {
  const [selectedId, setSelectedId] = useState<number>(activePromptId || prompts[0]?.id || 1);
  const [activeTab, setActiveTab] = useState<'ready' | 'metaprompt'>('ready');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [customReadyText, setCustomReadyText] = useState<{ [id: number]: string }>({});
  const [customMetaText, setCustomMetaText] = useState<{ [id: number]: string }>({});
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (activePromptId !== undefined) {
      setSelectedId(activePromptId);
    }
  }, [activePromptId]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const current = prompts.find((p) => p.id === selectedId) || prompts[0];

  const readyText =
    customReadyText[current.id] !== undefined ? customReadyText[current.id] : current.generated;
  const metaText =
    customMetaText[current.id] !== undefined ? customMetaText[current.id] : current.origin;

  const displayedText = activeTab === 'ready' ? readyText : metaText;
  const isModified =
    activeTab === 'ready'
      ? customReadyText[current.id] !== undefined && customReadyText[current.id] !== current.generated
      : customMetaText[current.id] !== undefined && customMetaText[current.id] !== current.origin;

  const handleSelectItem = (id: number) => {
    setSelectedId(id);
    onSelectPrompt(id);
  };

  const handleCopy = async (text: string) => {
    const ok = await copyToClipboard(text);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopyStatus(ok ? 'copied' : 'error');
    copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2500);
  };

  const handleReset = () => {
    if (activeTab === 'ready') {
      setCustomReadyText((prev) => {
        const next = { ...prev };
        delete next[current.id];
        return next;
      });
    } else {
      setCustomMetaText((prev) => {
        const next = { ...prev };
        delete next[current.id];
        return next;
      });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-500/15 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <span>Appendice C</span>
            <span>·</span>
            <span>Guida pag. 46–49 (PDF pag. 48–51)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 flex items-center gap-2.5">
            <Sparkles className="w-7 h-7 text-amber-400" />
            <span>Prompt ingegneristici</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-3xl">
            8 modelli operativi pronti da adattare e copiare in uno strumento di IA generativa esterno (es. ChatGPT, Claude o Gemini). Questa sezione prepara il testo: non esegue elaborazioni IA interne all’app.
          </p>
        </div>
      </div>

      {/* 3-step quick guide */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[#0f274a] border border-sky-500/20 flex items-start gap-2.5">
          <span className="w-5 h-5 rounded-md bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center shrink-0">1</span>
          <span className="text-slate-300 leading-relaxed">
            <strong className="text-white block">Scegli l’attività</strong>
            Seleziona uno degli 8 scenari tecnici dell’Appendice C.
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0f274a] border border-sky-500/20 flex items-start gap-2.5">
          <span className="w-5 h-5 rounded-md bg-sky-500/20 text-sky-300 font-bold flex items-center justify-center shrink-0">2</span>
          <span className="text-slate-300 leading-relaxed">
            <strong className="text-white block">Completa il prompt</strong>
            Sostituisci <code className="text-sky-300 font-mono">[incolla qui…]</code> evitando dati personali o riservati.
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#0f274a] border border-sky-500/20 flex items-start gap-2.5">
          <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center shrink-0">3</span>
          <span className="text-slate-300 leading-relaxed">
            <strong className="text-white block">Copia e verifica</strong>
            Incolla nella tua IA di fiducia e controlla sempre l’output prima dell’uso.
          </span>
        </div>
      </div>

      {/* Main Layout: Prompt Selector + Interactive Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Prompt Navigation List */}
        <div className="lg:col-span-4 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400 px-2 mb-2">
            Catalogo prompt CNI ({prompts.length})
          </div>
          {prompts.map((p, idx) => {
            const active = p.id === current.id;
            const saved = isSaved(`prompt-${p.id}`);
            return (
              <div
                key={p.id}
                onClick={() => handleSelectItem(p.id)}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
                  active
                    ? 'bg-[#13305a] border-sky-400 text-white shadow-md'
                    : 'bg-[#0f274a] border-sky-500/20 text-slate-300 hover:bg-[#112d53] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-6 h-6 rounded-md font-bold text-xs flex items-center justify-center shrink-0 ${
                    active ? 'bg-sky-400 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {idx + 1}
                  </span>
                  <div className="truncate">
                    <div className="text-xs font-bold truncate">{p.title}</div>
                    <div className="text-[10px] text-slate-400">{formatPdfPageList(p.pages)}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(`prompt-${p.id}`);
                  }}
                  className={`p-1 rounded hover:bg-slate-800 transition-colors ${
                    saved ? 'text-red-400' : 'text-slate-500'
                  }`}
                  title={saved ? 'Salvato' : 'Salva prompt'}
                >
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Right: Studio Card */}
        <div className="lg:col-span-8 bg-[#0f274a] border border-sky-500/25 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-500/15 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-sky-400">Prompt #{current.id}</span>
                <span className="text-[11px] text-slate-400 font-mono">{formatPdfPageList(current.pages)}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                {current.title}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(displayedText)}
                className={`px-3 py-1.5 rounded-lg font-bold text-xs flex items-center gap-1.5 transition-colors shadow-md ${
                  copyStatus === 'error'
                    ? 'bg-red-500 hover:bg-red-400 text-white'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                }`}
              >
                {copyStatus === 'copied' ? (
                  <Check className="w-3.5 h-3.5" />
                ) : copyStatus === 'error' ? (
                  <AlertCircle className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>
                  {copyStatus === 'copied'
                    ? 'Copiato!'
                    : copyStatus === 'error'
                    ? 'Copia non riuscita'
                    : activeTab === 'ready'
                    ? 'Copia prompt'
                    : 'Copia meta-prompt'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(`prompt-${current.id}`)}
                className={`p-2 rounded-lg transition-colors ${
                  isSaved(`prompt-${current.id}`)
                    ? 'text-red-400 bg-red-950/40 border border-red-500/30'
                    : 'text-slate-400 bg-slate-800 hover:text-white'
                }`}
                title="Salva nei preferiti"
              >
                <Bookmark className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>

          {/* Studio Tabs */}
          <div className="flex bg-[#0b1f3a] p-1 rounded-xl border border-sky-500/20 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('ready')}
              className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'ready'
                  ? 'bg-sky-500 text-slate-950 font-bold shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Prompt pronto all&rsquo;uso</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('metaprompt')}
              className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'metaprompt'
                  ? 'bg-sky-500 text-slate-950 font-bold shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>Meta-prompt della Guida</span>
            </button>
          </div>

          {/* Tab 1: Ready-to-use Operational Prompt */}
          {activeTab === 'ready' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                <span>
                  Modifica le istruzioni o incolla il contenuto al posto di <code className="text-sky-300 font-mono">[…]</code> prima di copiare:
                </span>
                {isModified && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex items-center gap-1 text-sky-400 hover:underline shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Ripristina originale</span>
                  </button>
                )}
              </div>

              <textarea
                rows={10}
                value={readyText}
                onChange={(e) => setCustomReadyText({ ...customReadyText, [current.id]: e.target.value })}
                className="w-full p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/30 text-white font-mono text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-400/40"
              />

              <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-500/15 flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-300">
                  Pronto da incollare in un chatbot esterno (ChatGPT, Claude, Gemini o IA aziendale).
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(readyText)}
                  className={`px-3 py-1.5 font-bold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 ${
                    copyStatus === 'error'
                      ? 'bg-red-500 hover:bg-red-400 text-white'
                      : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                  }`}
                >
                  {copyStatus === 'copied' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : copyStatus === 'error' ? (
                    <AlertCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copyStatus === 'copied'
                      ? 'Copiato!'
                      : copyStatus === 'error'
                      ? 'Copia non riuscita'
                      : 'Copia prompt'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Meta-prompt from Appendice C */}
          {activeTab === 'metaprompt' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                <span>
                  Richiesta originale della Guida per far generare o adattare all&rsquo;IA un prompt su misura:
                </span>
                {isModified && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="flex items-center gap-1 text-sky-400 hover:underline shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Ripristina originale</span>
                  </button>
                )}
              </div>

              <textarea
                rows={8}
                value={metaText}
                onChange={(e) => setCustomMetaText({ ...customMetaText, [current.id]: e.target.value })}
                className="w-full p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/30 text-slate-200 font-mono text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-400/40"
              />

              <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-500/15 flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-300">
                  Utile se vuoi chiedere all’IA di rigenerare il prompt modificandone criteri, formato o lingua.
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(metaText)}
                  className={`px-3 py-1.5 font-bold rounded-lg transition-colors flex items-center gap-1.5 shrink-0 ${
                    copyStatus === 'error'
                      ? 'bg-red-500 hover:bg-red-400 text-white'
                      : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                  }`}
                >
                  {copyStatus === 'copied' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : copyStatus === 'error' ? (
                    <AlertCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copyStatus === 'copied'
                      ? 'Copiato!'
                      : copyStatus === 'error'
                      ? 'Copia non riuscita'
                      : 'Copia meta-prompt'}
                  </span>
                </button>
              </div>
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-amber-500/10 border-l-4 border-amber-400 text-xs text-amber-200 leading-relaxed">
            <strong>Verifica deontologica e riservatezza:</strong> prima di incollare documenti in servizi IA esterni, rimuovi dati personali o informazioni riservate se non disponi di idonea base giuridica e misure di tutela; verifica sempre calcoli, riferimenti normativi e contenuti prodotti dall’IA sotto la tua responsabilità professionale.
          </div>
        </div>
      </div>
    </div>
  );
};
