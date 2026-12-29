import React from 'react';
import {
  Info,
  ShieldCheck,
  Scale,
  Users,
  Award,
  Cpu,
  Building2,
  PenTool,
  Mail,
  Calendar,
  Lock,
  FileCheck2
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

export const SourceView: React.FC = () => {
  const formattedUpdateDate = (() => {
    try {
      const parsed = new Date(__APP_UPDATED_AT__);
      if (Number.isNaN(parsed.getTime())) return 'Non disponibile';
      return new Intl.DateTimeFormat('it-IT', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }).format(parsed);
    } catch {
      return 'Non disponibile';
    }
  })();

  const authors = [
    {
      name: 'Ing. Carla Cappiello',
      role: 'Vicepresidente Vicario del CNI',
      institution: 'Consiglio Nazionale degli Ingegneri',
      badge: 'Autore',
      icon: Award
    },
    {
      name: 'Ing. Gennaro Annunziata',
      role: 'Coordinatore C3i',
      institution: 'Comitato Italiano Ingegneria dell’Informazione',
      badge: 'Autore',
      icon: Cpu
    },
    {
      name: 'Ing. Valerio Lombardi',
      role: 'Ufficio Transizione Digitale (UTD) del CNI',
      institution: 'Ufficio Transizione Digitale · CNI',
      badge: 'Autore',
      icon: PenTool
    }
  ];

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-500/15 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
            <span>Riferimenti istituzionali e colophon</span>
            <span>·</span>
            <span>C3i / CNI</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 flex items-center gap-2.5">
            <Info className="w-7 h-7 text-sky-400" />
            <span>Crediti e note</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1 max-w-2xl">
            La presente applicazione è basata sulla <em>Guida pratica sull&rsquo;Intelligenza Artificiale per l&rsquo;Ingegnere</em>, curata dal <strong>C3i</strong> ed edita dal <strong>CNI</strong>.
          </p>
        </div>
      </div>

      {/* Main Presentation Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0f274a] border border-sky-500/25 space-y-8 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sky-500/15 pb-6">
          <BrandLogo size="lg" animated={false} />
        </div>

        {/* SECTION 1: EDITORIAL & CURATION BADGES */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#102a4e] to-[#0b1f3a] border border-sky-500/30 space-y-2">
            <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Cpu className="w-4 h-4" />
              <span>A cura di</span>
            </div>
            <h3 className="text-lg font-bold text-white">
              C3i · Comitato Italiano Ingegneria dell&rsquo;Informazione
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Organismo di riferimento per il settore ICT costituito presso il Consiglio Nazionale degli Ingegneri (CNI). Composto dagli ingegneri dell&rsquo;informazione iscritti agli Ordini territoriali, nominati tramite delega del Consiglio del proprio Ordine.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#102a4e] to-[#0b1f3a] border border-sky-500/30 space-y-2">
            <div className="flex items-center gap-2 text-red-400 text-xs font-bold uppercase tracking-wider">
              <Building2 className="w-4 h-4" />
              <span>Edita da</span>
            </div>
            <h3 className="text-lg font-bold text-white">
              CNI · Consiglio Nazionale degli Ingegneri
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Ente Pubblico non economico sottoposto alla vigilanza del Ministero della Giustizia, ha come fine quello di promuovere, sviluppare e potenziare l&rsquo;attività degli Ingegneri, al fine di accrescerne la presenza fattiva nella società in cui operano.
            </p>
          </div>
        </div>

        {/* SECTION 2: AUTHORS */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sky-400">
            <Users className="w-5 h-5" />
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              Autori della guida
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {authors.map((author, idx) => {
              const Icon = author.icon;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 hover:border-sky-400/40 transition-colors space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                        {author.badge}
                      </span>
                      <Icon className="w-4 h-4 text-sky-400" />
                    </div>
                    <h4 className="text-sm font-bold text-white">{author.name}</h4>
                    <p className="text-xs text-sky-300 font-medium leading-snug">{author.role}</p>
                  </div>
                  <div className="pt-2 border-t border-sky-500/10 text-[11px] text-slate-400">
                    {author.institution}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* SECTION 3: LEGAL REVISION & CONTRIBUTION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Scale className="w-4 h-4" />
              <span>Revisione normativa</span>
            </div>
            <h4 className="text-sm font-bold text-white">Avv. Federico Lucarelli</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Consulenza e revisione degli aspetti giuridici, conformità con il Regolamento (UE) 2024/1689 (AI Act) e quadro normativo nazionale (L. 132/2025).
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Award className="w-4 h-4" />
              <span>Con il contributo di</span>
            </div>
            <h4 className="text-sm font-bold text-white">Ing. Sandro Catta</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Consigliere del Consiglio Nazionale degli Ingegneri (CNI).
            </p>
          </div>
        </div>

        {/* SECTION 4: INSTITUTIONAL SOURCES */}
        <div className="space-y-4 pt-4 border-t border-sky-500/15">
          <div className="flex items-center gap-2 text-sky-400">
            <Scale className="w-5 h-5" />
            <h3 className="font-bold text-white text-base">
              Quadro normativo e deontologico di riferimento
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/15 space-y-1">
              <div className="text-sky-400 font-bold">Regolamento (UE) 2024/1689 (AI Act)</div>
              <p className="text-slate-300">
                Come modificato dal Reg. (UE) 2026/1744. Stabilisce requisiti uniformi di mercato, divieti per pratiche a rischio inaccettabile e regimi di conformità per sistemi ad alto rischio.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/15 space-y-1">
              <div className="text-sky-400 font-bold">Legge 132/2025 (Italia)</div>
              <p className="text-slate-300">
                Disposizioni e deleghe in materia di intelligenza artificiale, tutela delle professioni intellettuali protette, vigilanza AgID/ACN e sanzioni penali (art. 26).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/15 space-y-1">
              <div className="text-sky-400 font-bold">Codice Deontologico degli Ingegneri</div>
              <p className="text-slate-300">
                Articoli 13.1–13.7: riserva di competenza e giudizio intellettuale umano, divieto di delega cieca alle macchine, informativa al committente e formazione continua obbligatoria.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/15 space-y-1">
              <div className="text-sky-400 font-bold">GDPR &amp; D.Lgs. 196/2003 s.m.i.</div>
              <p className="text-slate-300">
                Principi di minimizzazione dei dati, limitazione della finalità e divieto di alimentazione non autorizzata di LLM con dati personali di terzi.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 5: SERVICE INFO, PRIVACY & TERMS */}
        <div className="space-y-4 pt-4 border-t border-sky-500/15">
          <div className="flex items-center gap-2 text-sky-400">
            <ShieldCheck className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">
              Informazioni di servizio
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-sky-400 font-bold uppercase tracking-wider text-[11px]">
                <Cpu className="w-3.5 h-3.5" />
                <span>Gestore</span>
              </div>
              <div className="text-sm font-bold text-white">C3i</div>
              <p className="text-slate-300 leading-relaxed">
                Comitato Italiano Ingegneria dell&rsquo;Informazione presso il Consiglio Nazionale degli Ingegneri (CNI).
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-sky-400 font-bold uppercase tracking-wider text-[11px]">
                <Mail className="w-3.5 h-3.5" />
                <span>Contatto per errori</span>
              </div>
              <a
                href="mailto:assistenzaportale@c3i.it"
                className="text-sm font-bold text-sky-300 hover:text-sky-200 underline underline-offset-2 break-all inline-block"
              >
                assistenzaportale@c3i.it
              </a>
              <p className="text-slate-300 leading-relaxed">
                Indirizzo dedicato per segnalare anomalie tecniche, refusi o richieste di supporto sulla app.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-sky-400 font-bold uppercase tracking-wider text-[11px]">
                <Calendar className="w-3.5 h-3.5" />
                <span>Aggiornamento app</span>
              </div>
              <div className="text-sm font-bold text-white capitalize">
                {formattedUpdateDate}
              </div>
              <p className="text-slate-300 leading-relaxed">
                Data rilevata automaticamente dall&rsquo;ultima compilazione dei contenuti e delle funzionalità dell&rsquo;applicazione.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <Lock className="w-4 h-4" />
                <span>Privacy e trattamento dei dati</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                L&rsquo;applicazione opera interamente in locale nel browser dell&rsquo;utente senza attività di profilazione, tracciamento o invio a server terzi dei testi inseriti nei modelli, nei prompt o nel percorso AI Act. Le preferenze, i segnalibri e l&rsquo;avanzamento delle checklist sono salvati esclusivamente nella memoria locale del dispositivo (<code className="text-slate-200 font-mono">localStorage</code> / <code className="text-slate-200 font-mono">sessionStorage</code>) e possono essere rimossi in qualsiasi momento dalle impostazioni del browser.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/20 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                <FileCheck2 className="w-4 h-4" />
                <span>Condizioni d&rsquo;uso</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                L&rsquo;uso dell&rsquo;app è destinato alla consultazione operativa della <em>Guida pratica sull&rsquo;Intelligenza Artificiale per l&rsquo;Ingegnere</em>. Gli esiti dei percorsi interattivi, delle checklist, dei modelli e dei prompt hanno natura esclusivamente orientativa, non costituiscono attestazione di conformità né parere legale e non esonerano l&rsquo;Ingegnere dall&rsquo;obbligo di verifica autonoma e responsabilità professionale sugli elaborati.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
