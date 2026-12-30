import React, { useState, useEffect, useRef } from 'react';
import { ContractModel } from '../types';
import { formatPdfPage } from '../utils/pageFormat';
import { copyToClipboard } from '../utils/clipboard';
import { FileText, Copy, Check, Download, Bookmark, Sliders, AlertCircle } from 'lucide-react';

interface ModelsViewProps {
  models: ContractModel[];
  activeModelId?: string;
  isSaved: (key: string) => boolean;
  onToggleSave: (key: string) => void;
}

export const ModelsView: React.FC<ModelsViewProps> = ({
  models,
  activeModelId,
  isSaved,
  onToggleSave
}) => {
  const [selectedModelId, setSelectedModelId] = useState<string>(
    activeModelId && models.some((m) => m.id === activeModelId)
      ? activeModelId
      : models[0]?.id || 'A.1'
  );
  const [copyFeedback, setCopyFeedback] = useState<{ mode: 'all' | 'clause'; status: 'copied' | 'error' } | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeModelId && models.some((m) => m.id === activeModelId)) {
      setSelectedModelId(activeModelId);
    }
  }, [activeModelId, models]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Live optional header variables (kept separate from the original clause text)
  const [engineerName, setEngineerName] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [clientName, setClientName] = useState('');
  const [assignmentScope, setAssignmentScope] = useState('');

  const current = models.find((m) => m.id === selectedModelId) || models[0];

  const headerLines = [
    engineerName.trim() ? `Professionista / studio: ${engineerName.trim()}` : '',
    orderNumber.trim() ? `Ordine e matricola: ${orderNumber.trim()}` : '',
    clientName.trim() ? `Committente / ente: ${clientName.trim()}` : '',
    assignmentScope.trim() ? `Oggetto dell’incarico: ${assignmentScope.trim()}` : '',
  ].filter(Boolean);

  const hasHeaderData = headerLines.length > 0;

  const fullDocumentText = hasHeaderData
    ? `${headerLines.join('\n')}\n\n---\n${current.id} · ${current.title} (${formatPdfPage(current.page)})\n${current.text}`
    : current.text;

  const handleClearFields = () => {
    setEngineerName('');
    setOrderNumber('');
    setClientName('');
    setAssignmentScope('');
  };

  const handleCopy = async (mode: 'all' | 'clause') => {
    const content = mode === 'clause' ? current.text : fullDocumentText;
    const ok = await copyToClipboard(content);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopyFeedback({ mode, status: ok ? 'copied' : 'error' });
    copyTimerRef.current = window.setTimeout(() => setCopyFeedback(null), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([fullDocumentText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Modello_${current.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-500/15 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400">
            <span>Appendice A</span>
            <span>·</span>
            <span>Guida pag. 44–45 (PDF pag. 46–47)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 flex items-center gap-2.5">
            <FileText className="w-7 h-7 text-indigo-400" />
            <span>Modelli per l&rsquo;Ingegnere</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-3xl">
            Clausole da inserire nelle lettere d’incarico professionale per regolare l’utilizzo dell’IA, tutelare la responsabilità e rispettare l’art. 13 del Codice Deontologico.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleCopy('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-md ${
              copyFeedback?.mode === 'all' && copyFeedback.status === 'error'
                ? 'bg-red-500 hover:bg-red-400 text-white'
                : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
            }`}
          >
            {copyFeedback?.mode === 'all' && copyFeedback.status === 'copied' ? (
              <Check className="w-3.5 h-3.5" />
            ) : copyFeedback?.mode === 'all' && copyFeedback.status === 'error' ? (
              <AlertCircle className="w-3.5 h-3.5" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>
              {copyFeedback?.mode === 'all' && copyFeedback.status === 'copied'
                ? 'Copiato!'
                : copyFeedback?.mode === 'all' && copyFeedback.status === 'error'
                ? 'Copia non riuscita'
                : hasHeaderData
                ? 'Copia con intestazione'
                : 'Copia clausola'}
            </span>
          </button>
          <button
            onClick={handleDownload}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Scarica .txt</span>
          </button>
        </div>
      </div>

      {/* Model Selection Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {models.map((m) => {
          const active = m.id === current.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelectedModelId(m.id)}
              className={`p-4 rounded-xl text-left border transition-all ${
                active
                  ? 'bg-[#13305a] border-sky-400 text-white shadow-lg'
                  : 'bg-[#0f274a] border-sky-500/20 text-slate-300 hover:bg-[#112d53] hover:text-white'
              }`}
            >
              <div className="text-[10px] font-mono text-sky-400 uppercase font-bold">
                {formatPdfPage(m.page)}
              </div>
              <div className="text-sm font-bold text-white mt-1">
                {m.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Customizer & Document Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Optional Header Fields */}
        <div className="lg:col-span-4 bg-[#0f274a] border border-sky-500/25 rounded-2xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b border-sky-500/15 pb-2">
            <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Sliders className="w-4 h-4" />
              <span>Intestazione compilabile</span>
            </div>
            {hasHeaderData && (
              <button
                type="button"
                onClick={handleClearFields}
                className="text-[11px] font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Svuota
              </button>
            )}
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 mb-1 font-medium">Nome professionista / studio:</label>
              <input
                type="text"
                value={engineerName}
                onChange={(e) => setEngineerName(e.target.value)}
                placeholder="es. Ing. Mario Rossi"
                className="w-full p-2.5 rounded-lg bg-[#0b1f3a] border border-sky-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">Ordine e matricola:</label>
              <input
                type="text"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="es. Ordine di Roma n. 12345"
                className="w-full p-2.5 rounded-lg bg-[#0b1f3a] border border-sky-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">Nome committente / ente:</label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="es. Sig. / Società / Ente"
                className="w-full p-2.5 rounded-lg bg-[#0b1f3a] border border-sky-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1 font-medium">Oggetto dell’incarico:</label>
              <input
                type="text"
                value={assignmentScope}
                onChange={(e) => setAssignmentScope(e.target.value)}
                placeholder="es. Progettazione esecutiva impianto..."
                className="w-full p-2.5 rounded-lg bg-[#0b1f3a] border border-sky-500/30 text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-sky-950/40 border border-sky-500/15 text-[11px] text-sky-200 leading-relaxed">
            Facoltativo: i dati inseriti compaiono in un’intestazione separata sopra il testo della clausola originale, che resta invariato.
          </div>
        </div>

        {/* Right: Document Preview */}
        <div className="lg:col-span-8 bg-[#0f274a] border border-sky-500/25 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-sky-500/15 pb-3 gap-3">
            <div>
              <span className="text-xs font-bold text-sky-400">Modello</span>
              <h3 className="text-lg font-bold text-white">{current.title}</h3>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy('clause')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-colors ${
                  copyFeedback?.mode === 'clause' && copyFeedback.status === 'error'
                    ? 'bg-red-950/70 hover:bg-red-900/70 text-red-200 border border-red-500/40'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                }`}
                title="Copia soltanto il testo originale della clausola"
              >
                {copyFeedback?.mode === 'clause' && copyFeedback.status === 'copied' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : copyFeedback?.mode === 'clause' && copyFeedback.status === 'error' ? (
                  <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>
                  {copyFeedback?.mode === 'clause' && copyFeedback.status === 'copied'
                    ? 'Copiata!'
                    : copyFeedback?.mode === 'clause' && copyFeedback.status === 'error'
                    ? 'Errore copia'
                    : 'Solo clausola'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onToggleSave(`model-${current.id}`)}
                className={`p-2 rounded-lg transition-colors ${
                  isSaved(`model-${current.id}`)
                    ? 'text-red-400 bg-red-950/40'
                    : 'text-slate-400 bg-slate-800 hover:text-white'
                }`}
                title="Salva modello"
              >
                <Bookmark className="w-4 h-4 fill-current" />
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-[#0b1f3a] border border-sky-500/20 overflow-hidden max-h-[480px] overflow-y-auto">
            {/* Separate Header Preview */}
            <div className="p-4 sm:p-5 border-b border-dashed border-sky-500/25 bg-sky-950/30 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                Intestazione del documento {hasHeaderData ? '(compilata)' : '(facoltativa — non compilata)'}
              </div>
              {hasHeaderData ? (
                <div className="space-y-1 text-xs sm:text-sm font-mono text-slate-100">
                  {headerLines.map((line, idx) => (
                    <div key={idx}>{line}</div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Compila uno o più campi a sinistra per includere professionista, ordine, committente e oggetto dell’incarico sopra la clausola.
                </p>
              )}
            </div>

            {/* Verbatim Original Clause */}
            <div className="p-4 sm:p-5 space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Testo originale della clausola · {current.id} ({formatPdfPage(current.page)})
              </div>
              <div className="text-xs sm:text-sm text-slate-200 font-mono leading-relaxed whitespace-pre-wrap">
                {current.text}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-400">
            <span>Riferimento normativo: Art. 13 Codice Deontologico &amp; AI Act</span>
            <button
              type="button"
              onClick={() => handleCopy('all')}
              className={`px-3.5 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1.5 ${
                copyFeedback?.mode === 'all' && copyFeedback.status === 'error'
                  ? 'bg-red-500 hover:bg-red-400 text-white'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
              }`}
            >
              {copyFeedback?.mode === 'all' && copyFeedback.status === 'copied' ? (
                <Check className="w-3.5 h-3.5" />
              ) : copyFeedback?.mode === 'all' && copyFeedback.status === 'error' ? (
                <AlertCircle className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>
                {copyFeedback?.mode === 'all' && copyFeedback.status === 'copied'
                  ? 'Copiato!'
                  : copyFeedback?.mode === 'all' && copyFeedback.status === 'error'
                  ? 'Copia non riuscita'
                  : hasHeaderData
                  ? 'Copia intestazione e clausola'
                  : 'Copia clausola'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
