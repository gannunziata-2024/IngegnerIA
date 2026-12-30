import React, { useState, useMemo, useEffect, useRef } from 'react';
import { PracticalCase } from '../types';
import { formatPdfPage } from '../utils/pageFormat';
import { copyToClipboard } from '../utils/clipboard';
import { Wrench, Search, Bookmark, Copy, Check, Filter, X, AlertCircle } from 'lucide-react';

interface PracticalCasesViewProps {
  cases: PracticalCase[];
  initialTopic?: string;
  isSaved: (key: string) => boolean;
  onToggleSave: (key: string) => void;
}

export const PracticalCasesView: React.FC<PracticalCasesViewProps> = ({
  cases,
  initialTopic,
  isSaved,
  onToggleSave
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>(initialTopic || 'Tutti');
  const [searchTerm, setSearchTerm] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<{ key: string; status: 'copied' | 'error' } | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedTopic(initialTopic || 'Tutti');
  }, [initialTopic]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const indexedCases = useMemo(
    () =>
      cases.map((item, idx) => ({
        item,
        key: `case-${idx + 1}-${item.label}-${item.page}`,
      })),
    [cases]
  );

  const topics = useMemo(
    () => ['Tutti', ...Array.from(new Set(indexedCases.map(({ item }) => item.topic)))],
    [indexedCases]
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return indexedCases.filter(({ item: c }) => {
      const matchTopic = selectedTopic === 'Tutti' || c.topic === selectedTopic;
      if (!matchTopic) return false;
      if (!q) return true;
      return (
        c.label.toLowerCase().includes(q) ||
        c.topic.toLowerCase().includes(q) ||
        c.blocks.some((b) => {
          if ('text' in b && b.text && b.text.toLowerCase().includes(q)) return true;
          if (b.type === 'ul' && b.items.some((i) => i.toLowerCase().includes(q))) return true;
          if (b.type === 'table' && b.rows.some((r) => r.some((cell) => cell.toLowerCase().includes(q)))) return true;
          return false;
        })
      );
    });
  }, [indexedCases, selectedTopic, searchTerm]);

  const handleCopy = async (c: PracticalCase, key: string) => {
    const text = `${c.label} · ${c.topic}\n(${formatPdfPage(c.page)})\n\n` +
      c.blocks.map((b) => {
        if (b.type === 'table') {
          return b.rows.map((row) => row.join(' | ')).join('\n');
        }
        if ('text' in b && b.text) return b.text;
        if (b.type === 'ul') return b.items.map((i) => `• ${i}`).join('\n');
        return '';
      }).filter(Boolean).join('\n\n');
    const ok = await copyToClipboard(text);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopyFeedback({ key, status: ok ? 'copied' : 'error' });
    copyTimerRef.current = window.setTimeout(() => setCopyFeedback(null), 2500);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-500/15 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <span>Capitoli 1–5</span>
            <span>·</span>
            <span>65 schede operative</span>
            <span>·</span>
            <span>Guida pag. 9–42 (PDF pag. 11–44)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 flex items-center gap-2.5">
            <Wrench className="w-7 h-7 text-emerald-400" />
            <span>Casi pratici di ingegneria</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-3xl">
            Raccolta completa di 65 situazioni operative reali affrontate dalla Guida, suddivise per settori tecnici, responsabilità e conformità AI Act.
          </p>
        </div>

        <div className="text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-sky-500/20">
          Visualizzati <strong className="text-emerald-400 font-mono">{filtered.length}</strong> di {indexedCases.length} casi
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cerca per parola chiave (es. responsabilità penale, LLM, computo, D.Lgs. 231/2001, privacy)..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#0f274a] border border-sky-500/25 text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 absolute right-2.5 top-2.5 transition-colors"
              title="Svuota ricerca"
              aria-label="Svuota ricerca"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Topic Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <Filter className="w-3.5 h-3.5 text-sky-400 shrink-0 ml-1" />
          {topics.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTopic(t)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedTopic === t
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow'
                  : 'bg-[#0f274a] text-slate-300 hover:text-white border border-sky-500/20 hover:border-sky-400/40'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Cases List */}
      {filtered.length === 0 ? (
        <div
          key="empty-state"
          className="p-12 text-center text-slate-400 bg-[#0f274a] rounded-2xl border border-sky-500/20 space-y-3"
        >
          <p>Nessun caso pratico trovato per i criteri selezionati.</p>
          {(selectedTopic !== 'Tutti' || searchTerm.trim()) && (
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('Tutti');
                setSearchTerm('');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-semibold transition-colors"
            >
              Mostra tutti i {indexedCases.length} casi
            </button>
          )}
        </div>
      ) : (
        <div key="cases-list" className="space-y-4">
          {filtered.map(({ item: c, key }) => {
            const saved = isSaved(key);
            const isCopied = copyFeedback?.key === key && copyFeedback.status === 'copied';
            const isCopyError = copyFeedback?.key === key && copyFeedback.status === 'error';

            return (
              <div
                key={key}
                className="p-5 sm:p-6 rounded-2xl bg-[#0f274a] border border-sky-500/20 hover:border-sky-400/40 transition-all space-y-4 shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                        {c.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {formatPdfPage(c.page)}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white mt-1">
                      {c.topic}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(c, key)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isCopyError
                          ? 'text-red-400 bg-red-950/40'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                      title={
                        isCopyError
                          ? 'Copia non riuscita. Verifica i permessi del browser.'
                          : isCopied
                          ? 'Testo copiato!'
                          : 'Copia testo del caso pratico'
                      }
                      aria-label={isCopyError ? 'Copia non riuscita' : isCopied ? 'Testo copiato' : 'Copia testo del caso pratico'}
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : isCopyError ? (
                        <AlertCircle className="w-4 h-4 text-red-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => onToggleSave(key)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        saved ? 'text-red-400 bg-red-950/40' : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                      title={saved ? 'Salvato' : 'Salva caso'}
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>

                {/* Blocks content */}
                <div className="space-y-3 pt-2 border-t border-sky-500/10 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {(() => {
                    const rendered: React.ReactNode[] = [];
                    let i = 0;
                    while (i < c.blocks.length) {
                      const block = c.blocks[i];
                      if (block.type === 'li') {
                        const group: string[] = [];
                        while (i < c.blocks.length && c.blocks[i].type === 'li') {
                          const item = c.blocks[i];
                          if (item.type === 'li') group.push(item.text);
                          i++;
                        }
                        const isOrdered = group.length > 0 && group.every((t) => /^\d+\.\s+/.test(t.trim()));
                        const stripPrefix = (t: string) =>
                          t.trim().replace(isOrdered ? /^\d+\.\s+/ : /^[•–—-]\s+/, '');
                        if (isOrdered) {
                          rendered.push(
                            <ol key={`ol-${i}`} className="space-y-2 pl-5 list-decimal text-slate-200">
                              {group.map((item, iIdx) => (
                                <li key={iIdx} className="leading-relaxed">{stripPrefix(item)}</li>
                              ))}
                            </ol>
                          );
                        } else {
                          rendered.push(
                            <ul key={`ul-${i}`} className="space-y-1.5 pl-5 list-disc text-slate-200">
                              {group.map((item, iIdx) => (
                                <li key={iIdx} className="leading-relaxed">{stripPrefix(item)}</li>
                              ))}
                            </ul>
                          );
                        }
                        continue;
                      }
                      if (block.type === 'p') {
                        const isSectorSubheading = /^Settore\s.+-\sL’IA\s/.test(block.text.trim());
                        rendered.push(
                          isSectorSubheading ? (
                            <h4 key={i} className="text-xs sm:text-sm font-bold text-sky-300 pt-2">
                              {block.text}
                            </h4>
                          ) : (
                            <p key={i}>{block.text}</p>
                          )
                        );
                      } else if (block.type === 'ul') {
                        rendered.push(
                          <ul key={i} className="space-y-1.5 pl-5 list-disc text-slate-300">
                            {block.items.map((item, iIdx) => (
                              <li key={iIdx}>{item}</li>
                            ))}
                          </ul>
                        );
                      } else if (block.type === 'note') {
                        rendered.push(
                          <div key={i} className="p-3 rounded-xl bg-amber-500/10 border-l-4 border-amber-400 text-xs text-amber-200">
                            {block.title && <strong className="block text-amber-300 mb-1">{block.title}</strong>}
                            {block.text}
                          </div>
                        );
                      } else if (block.type === 'table' && block.rows?.length > 0) {
                        const [header, ...bodyRows] = block.rows;
                        rendered.push(
                          <div key={i} className="overflow-x-auto rounded-xl border border-sky-500/25 bg-[#0b1f3a]">
                            <table className="w-full text-left text-xs sm:text-sm border-collapse">
                              <thead className="bg-sky-950/70 text-sky-300">
                                <tr>
                                  {header.map((cell, cIdx) => (
                                    <th key={cIdx} className="px-3.5 py-2.5 font-bold border-b border-sky-500/25">
                                      {cell}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-sky-500/15">
                                {bodyRows.map((row, rIdx) => (
                                  <tr key={rIdx} className="hover:bg-sky-950/30 transition-colors">
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className={`px-3.5 py-2.5 align-top ${
                                          cIdx === 0 ? 'font-semibold text-white whitespace-nowrap' : 'text-slate-200'
                                        }`}
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }
                      i++;
                    }
                    return rendered;
                  })()}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
