import React, { useEffect, useMemo, useRef, useState } from 'react';
import { copyToClipboard } from '../utils/clipboard';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Info,
  Layers,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';

export type WizardRole =
  | 'PROVIDER'
  | 'DEPLOYER'
  | 'IMPORTATORE'
  | 'DISTRIBUTORE'
  | 'PRODUTTORE';

type RiskOutcome =
  | 'high_6_1'
  | 'high_6_2'
  | 'non_high_derog_6_3'
  | 'non_high_outside'
  | null;

type StepId = 'q1' | 'q2' | 'q3' | 'a1' | 'a2' | 'b1' | 'b2' | 'n5' | 'n6' | 'n7' | 'summary';

type TransparencyKey =
  | 'interazione'
  | 'sintetici'
  | 'emozioni'
  | 'deepfake'
  | 'interesse_pubblico';

type OtherLawKey =
  | 'gdpr'
  | 'prodotto'
  | 'cyber'
  | 'copyright'
  | 'contratti'
  | 'deontologia';

interface AiActWizardProps {
  onNavigate: (route: string, arg?: string) => void;
  onOpenMap: () => void;
}

const ROLE_OPTIONS: { id: WizardRole; label: string; short: string; desc: string }[] = [
  {
    id: 'PROVIDER',
    label: 'PROVIDER (Fornitore)',
    short: 'Provider',
    desc: 'Sviluppi o fai sviluppare il sistema e lo immetti sul mercato o lo metti in servizio a tuo nome o marchio.',
  },
  {
    id: 'DEPLOYER',
    label: 'DEPLOYER (Utilizzatore professionale)',
    short: 'Deployer',
    desc: 'Utilizzi un sistema di IA sotto la tua autorità professionale nello svolgimento dell’attività tecnica o di studio.',
  },
  {
    id: 'IMPORTATORE',
    label: 'IMPORTATORE',
    short: 'Importatore',
    desc: 'Immetti sul mercato dell’Unione europea un sistema di IA che porta il nome o marchio di un soggetto extra-UE.',
  },
  {
    id: 'DISTRIBUTORE',
    label: 'DISTRIBUTORE',
    short: 'Distributore',
    desc: 'Rendi disponibile il sistema sul mercato dell’Unione senza modificarne le caratteristiche e senza esserne provider o importatore.',
  },
  {
    id: 'PRODUTTORE',
    label: 'PRODUTTORE',
    short: 'Produttore',
    desc: 'Incorpori il sistema di IA in un prodotto soggetto a normativa di settore immesso sul mercato a tuo nome o marchio.',
  },
];

const TRANSPARENCY_OPTIONS: {
  id: TransparencyKey;
  title: string;
  actor: 'provider' | 'deployer' | 'contesto';
  actorLabel: string;
  detail: string;
}[] = [
  {
    id: 'interazione',
    title: 'Interazione diretta con persone fisiche',
    actor: 'provider',
    actorLabel: 'Obbligo indicato per il provider',
    detail: 'Il sistema è destinato a interagire direttamente con persone: progettare l’informativa che si sta interagendo con un’IA.',
  },
  {
    id: 'sintetici',
    title: 'Audio, immagini, video o testo sintetici',
    actor: 'provider',
    actorLabel: 'Obbligo indicato per il provider',
    detail: 'Marcatura in formato leggibile meccanicamente (machine-readable) degli output sintetici generati dal sistema.',
  },
  {
    id: 'emozioni',
    title: 'Riconoscimento delle emozioni o categorizzazione biometrica',
    actor: 'deployer',
    actorLabel: 'Obbligo indicato per il deployer',
    detail: 'Informativa preventiva alle persone esposte sul funzionamento del sistema (salvo eccezioni e divieti applicabili ex art. 5).',
  },
  {
    id: 'deepfake',
    title: 'Deepfake di immagini, audio o video',
    actor: 'deployer',
    actorLabel: 'Obbligo indicato per il deployer',
    detail: 'Dichiarazione esplicita (disclosure) che il contenuto è stato generato o manipolato artificialmente.',
  },
  {
    id: 'interesse_pubblico',
    title: 'Testo generato/manipolato pubblicato su materie di interesse pubblico',
    actor: 'deployer',
    actorLabel: 'Obbligo indicato per il deployer',
    detail: 'Disclosure obbligatoria quando il testo informa il pubblico su questioni di interesse pubblico, con le eccezioni previste.',
  },
];

const OTHER_LAW_OPTIONS: {
  id: OtherLawKey;
  title: string;
  summary: string;
  action: string;
}[] = [
  {
    id: 'gdpr',
    title: 'GDPR / Protezione dei dati personali',
    summary: 'Trattamento di dati personali di committenti, dipendenti, terzi o soggetti interessati.',
    action: 'Verificare base giuridica, informativa, eventuale DPIA, minimizzazione e accordo sul trattamento dei dati (DPA) con il fornitore.',
  },
  {
    id: 'prodotto',
    title: 'Normativa di prodotto e marcatura CE',
    summary: 'Regolamenti settoriali (es. MDR, Machinery Regulation, CPR) e requisiti di sicurezza del prodotto.',
    action: 'Verificare il coordinamento tra documentazione tecnica settoriale, marcatura CE ed eventuali verifiche di terze parti.',
  },
  {
    id: 'cyber',
    title: 'Cybersecurity (es. NIS2, CRA)',
    summary: 'Sicurezza delle reti, dei sistemi informativi e dei prodotti con elementi digitali.',
    action: 'Controllare requisiti di resilienza, gestione delle vulnerabilità, accesso agli account e protezione contro manipolazioni.',
  },
  {
    id: 'copyright',
    title: 'Diritto d’autore e proprietà intellettuale',
    summary: 'Utilizzo di materiali protetti in input, licenze dei modelli e paternità degli elaborati.',
    action: 'Verificare termini di licenza del fornitore, titolarità degli output e assenza di violazioni di segreti industriali o brevetti.',
  },
  {
    id: 'contratti',
    title: 'Contrattualistica e responsabilità civile',
    summary: 'Clausole d’incarico, SLA del fornitore, manleve, limiti d’uso e copertura assicurativa.',
    action: 'Adeguare il disciplinare d’incarico al ruolo svolto e verificare le clausole nei modelli contrattuali della guida.',
  },
  {
    id: 'deontologia',
    title: 'Codice Deontologico degli Ingegneri (artt. 13.1–13.7)',
    summary: 'Riserva intellettuale, competenza, trasparenza professionale e responsabilità personale.',
    action: 'Assicurare validazione umana sostanziale degli elaborati e informare il committente quando previsto dal codice.',
  },
];

const PHASES = [
  { num: 1, title: 'Qualificazione preliminare' },
  { num: 2, title: 'Classificazione (art. 6)' },
  { num: 3, title: 'Verifiche complementari' },
  { num: 4, title: 'Riepilogo preliminare' },
];

function getPhaseForStep(step: StepId): number {
  if (step === 'q1' || step === 'q2' || step === 'q3') return 1;
  if (step === 'a1' || step === 'a2' || step === 'b1' || step === 'b2') return 2;
  if (step === 'n5' || step === 'n6' || step === 'n7') return 3;
  return 4;
}

function getRiskLabel(risk: RiskOutcome): {
  title: string;
  subtitle: string;
  tone: 'amber' | 'emerald' | 'sky';
} {
  switch (risk) {
    case 'high_6_1':
      return {
        title: 'Indicazione preliminare: possibile sistema ad alto rischio (art. 6, par. 1)',
        subtitle: 'Prodotto o componente di sicurezza coperto dall’Allegato I con conformità di terza parte.',
        tone: 'amber',
      };
    case 'high_6_2':
      return {
        title: 'Indicazione preliminare: possibile sistema ad alto rischio (art. 6, par. 2)',
        subtitle: 'Caso d’uso ricondotto all’Allegato III senza deroga applicabile ex art. 6(3).',
        tone: 'amber',
      };
    case 'non_high_derog_6_3':
      return {
        title: 'Esito preliminare da verificare (possibile deroga ex art. 6, par. 3)',
        subtitle: 'Rientra nell’Allegato III, ma sono state indicate condizioni di deroga in assenza di profiling.',
        tone: 'sky',
      };
    case 'non_high_outside':
    default:
      return {
        title: 'Esito preliminare da verificare',
        subtitle: 'Secondo quanto indicato non rientra in Allegato I o III; occorrono comunque ulteriori verifiche.',
        tone: 'emerald',
      };
  }
}

function getRoleRiskGuidance(role: WizardRole, risk: RiskOutcome): {
  heading: string;
  intro: string;
  items: string[];
  furtherChecks: string[];
} {
  const isHigh = risk === 'high_6_1' || risk === 'high_6_2';

  if (role === 'PROVIDER' && isHigh) {
    const specific =
      risk === 'high_6_1'
        ? 'Coordinare la valutazione di conformità con l’organismo notificato ai sensi della normativa di settore dell’Allegato I (art. 6, par. 1 e art. 43).'
        : 'Eseguire la procedura di valutazione di conformità prevista per il caso d’uso dell’Allegato III (art. 43) e la registrazione nelle banche dati UE ove prevista.';
    return {
      heading: 'Indicazioni orientative per il ruolo indicato: Provider di sistema potenzialmente ad alto rischio',
      intro: 'Gli obblighi principali per il fornitore di un sistema ad alto rischio devono essere valutati in dettaglio prima dell’immissione sul mercato o messa in servizio.',
      items: [
        'Istituire e mantenere un sistema di gestione del rischio lungo l’intero ciclo di vita del sistema.',
        'Applicare requisiti di governance e qualità dei dati per addestramento, convalida e prova.',
        'Predisporre e aggiornare la documentazione tecnica, la registrazione automatica degli eventi (log) e le istruzioni per l’uso destinate ai deployer.',
        'Progettare misure di sorveglianza umana effettiva, accuratezza, robustezza e cybersicurezza.',
        specific,
        'Predisporre la dichiarazione di conformità UE, la marcatura CE e il piano di monitoraggio post-commercializzazione.',
      ],
      furtherChecks: [
        'Verificare eventuali scadenze transitorie e modifiche introdotte dal Reg. (UE) 2026/1744.',
        'Verificare se sono dovuti adempimenti aggiuntivi di settore o norme armonizzate applicabili.',
      ],
    };
  }

  if (role === 'DEPLOYER' && isHigh) {
    return {
      heading: 'Indicazioni orientative per il ruolo indicato: Deployer di sistema potenzialmente ad alto rischio',
      intro: 'Chi utilizza sotto la propria autorità un sistema ad alto rischio ha obblighi distinti da quelli del fornitore (art. 26 AI Act).',
      items: [
        'Adottare misure tecniche e organizzative per garantire l’uso conforme alle istruzioni fornite dal provider.',
        'Affidare la sorveglianza umana a persone fisiche dotate della necessaria competenza, formazione e autorità.',
        'Verificare la pertinenza e la rappresentatività dei dati di input sotto il proprio controllo.',
        'Monitorare il funzionamento del sistema, conservare i log generati automaticamente sotto il proprio controllo e segnalare rischi o incidenti gravi al provider e alle autorità competenti.',
        'Verificare se è richiesta una valutazione d’impatto sui diritti fondamentali (FRIA, art. 27) prima dell’impiego.',
        'Fornire le informative previste ai lavoratori o alle persone interessate quando il sistema è usato in contesti che lo richiedono.',
      ],
      furtherChecks: [
        'Accertarsi di non effettuare modifiche sostanziali o cambi di finalità tali da assumere obblighi di provider ex art. 25.',
        'Confermare che il provider abbia reso disponibili documentazione aggiornata e istruzioni chiare d’uso.',
      ],
    };
  }

  if (role === 'IMPORTATORE' && isHigh) {
    return {
      heading: 'Indicazioni orientative per il ruolo indicato: Importatore di sistema potenzialmente ad alto rischio',
      intro: 'Prima di immettere sul mercato UE un sistema extra-UE potenzialmente ad alto rischio, verificare la catena di conformità (art. 23 AI Act).',
      items: [
        'Accertarsi che il provider abbia eseguito la valutazione di conformità e redatto la documentazione tecnica prevista.',
        'Verificare la presenza della marcatura CE, della dichiarazione di conformità UE e delle istruzioni per l’uso.',
        'Indicare il proprio nome, marchio registrato e indirizzo di contatto sul sistema, imballaggio o documentazione accompagnatoria.',
        'Garantire che le condizioni di conservazione e trasporto non compromettano la conformità del sistema.',
        'Conservare per il periodo previsto copia del certificato (ove emesso), delle istruzioni e della dichiarazione di conformità UE e cooperare con le autorità di vigilanza.',
      ],
      furtherChecks: [
        'Se si appone il proprio marchio o si modifica sostanzialmente il sistema, verificare l’assunzione degli obblighi di provider ex art. 25.',
        'Interrompere la commercializzazione in caso di dubbi fondati sulla conformità e avvisare provider e autorità.',
      ],
    };
  }

  if (role === 'DISTRIBUTORE' && isHigh) {
    return {
      heading: 'Indicazioni orientative per il ruolo indicato: Distributore di sistema potenzialmente ad alto rischio',
      intro: 'Prima di rendere disponibile il sistema sul mercato, effettuare le verifiche formali e di integrità previste (art. 24 AI Act).',
      items: [
        'Verificare che il sistema rechi la marcatura CE e sia corredato della dichiarazione di conformità UE e delle istruzioni per l’uso.',
        'Controllare che provider e importatore (ove presente) abbiano adempiuto ai rispettivi obblighi identificativi e documentali.',
        'Mantenere condizioni di conservazione e trasporto idonee a non pregiudicare la conformità.',
        'Se si ritiene che il sistema non sia conforme, sospenderne la messa a disposizione e informare il provider, l’importatore e le autorità competenti.',
      ],
      furtherChecks: [
        'Verificare che non vengano introdotte personalizzazioni o cambi di destinazione d’uso che possano attivare l’art. 25.',
      ],
    };
  }

  if (role === 'PRODUTTORE' && isHigh) {
    return {
      heading: 'Indicazioni orientative per il ruolo indicato: Produttore che incorpora IA potenzialmente ad alto rischio',
      intro: 'Quando il sistema è una componente di sicurezza integrata in un prodotto regolamentato, gli obblighi dell’AI Act si coordinano con la normativa di prodotto (art. 25 e All. I).',
      items: [
        'Verificare l’assunzione degli obblighi del provider per la componente di IA incorporata e immessa sul mercato insieme al prodotto.',
        'Integrare gestione del rischio, documentazione tecnica e fascicolo di sicurezza del prodotto con i requisiti AI Act.',
        'Coordinare la valutazione di conformità con la normativa di settore applicabile (es. Reg. Macchine, MDR, CPR, ascensori, DPI) e l’eventuale organismo terzo.',
        'Fornire istruzioni unificate e chiare su limiti operativi, manutenzione, sorveglianza umana e aggiornamento sicuro.',
      ],
      furtherChecks: [
        'Chiarire contrattualmente con i fornitori terzi dell’algoritmo la ripartizione delle informazioni tecniche e delle responsabilità.',
        'Verificare gli obblighi derivanti dalla normativa armonizzata di prodotto applicabile al caso concreto.',
      ],
    };
  }

  if (risk === 'non_high_derog_6_3') {
    const providerNote =
      role === 'PROVIDER'
        ? [
            'Redigere e conservare la valutazione scritta che motiva perché non ricorrono i presupposti di alto rischio ai sensi dell’art. 6(3).',
            'Verificare l’obbligo di registrazione del sistema prima dell’immissione sul mercato o messa in servizio (art. 6, par. 4).',
          ]
        : [
            'Acquisire e conservare la documentazione del fornitore che motiva la deroga ex art. 6(3) e verificare che corrisponda all’uso effettivo.',
            'Monitorare eventuali variazioni di processo che trasformino un’attività preparatoria in una decisione o profilazione rilevante.',
          ];
    return {
      heading: `Indicazioni orientative per il ruolo indicato (${ROLE_OPTIONS.find((r) => r.id === role)?.short}) — Deroga art. 6(3) da verificare`,
      intro: 'La deroga dell’art. 6(3) non è automatica: va verificata caso per caso, documentata e rivalutata se cambiano le condizioni d’impiego.',
      items: [
        ...providerNote,
        'Confermare in modo oggettivo che il sistema non effettua profiling di persone fisiche (in tal caso sarebbe sempre ad alto rischio).',
        'Riesaminare la qualificazione in caso di aggiornamenti del modello, nuovi dataset o ampliamento della destinazione d’uso.',
      ],
      furtherChecks: [
        'Completare la verifica delle misure di trasparenza (art. 50), delle norme complementari (Nodo 7) e dell’alfabetizzazione IA (art. 4).',
        'Sottoporre l’ipotesi di deroga a revisione tecnica/legale prima di fare affidamento esclusivo su questa classificazione.',
      ],
    };
  }

  // non_high_outside differentiated by role
  const outsideByRole: Record<WizardRole, string[]> = {
    PROVIDER: [
      'Documentare la destinazione d’uso prevista, i limiti noti del sistema e le ragioni per cui si ritiene non ricada in Allegato I o III.',
      'Verificare eventuali obblighi di trasparenza (art. 50) e di alfabetizzazione IA del personale coinvolto (art. 4).',
      'Valutare l’adozione volontaria di codici di condotta e presidi minimi di qualità, sicurezza e tracciabilità.',
    ],
    DEPLOYER: [
      'Confermare che l’uso reale in studio o in commessa non rientri in Allegato I/III rispetto alle istruzioni del fornitore.',
      'Promuovere l’alfabetizzazione IA del team (art. 4) e mantenere controllo e revisione professionale sugli output prima di firmare o consegnare elaborati.',
      'Annotare gli usi rilevanti in commessa e informare il committente ove richiesto dal contratto o dal Codice Deontologico.',
    ],
    IMPORTATORE: [
      'Verificare presso il fornitore la destinazione d’uso dichiarata e la motivazione di esclusione dall’alto rischio.',
      'Mantenere tracciabilità del fornitore, delle versioni commercializzate e delle condizioni d’uso comunicate a valle.',
    ],
    DISTRIBUTORE: [
      'Distribuire il sistema attenendosi alla destinazione d’uso dichiarata dal provider senza presentarlo per applicazioni ad alto rischio.',
      'Conservare la documentazione informativa fornita dal produttore/provider e segnalare eventuali usi anomali o reclami.',
    ],
    PRODUTTORE: [
      'Confermare che la funzione di IA integrata nel prodotto non costituisca una componente di sicurezza ai sensi dell’art. 6, par. 1-bis e 1-ter.',
      'Documentare l’analisi di sicurezza complessiva del prodotto ai sensi della normativa settoriale eventualmente applicabile.',
    ],
  };

  return {
    heading: `Indicazioni orientative per il ruolo indicato (${ROLE_OPTIONS.find((r) => r.id === role)?.short}) — Esito preliminare da verificare`,
    intro: 'L’assenza di rientro dichiarato negli Allegati I e III non equivale a una dispensa dagli obblighi normativi o professionali.',
    items: outsideByRole[role],
    furtherChecks: [
      'Verificare che la qualificazione resti valida anche a fronte di cambi di contesto, integrazioni software o nuove finalità d’uso (art. 25).',
      'Eseguire le verifiche complementari selezionate nella Fase 03: trasparenza (art. 50), eventuale modello GPAI (Capo V) e altre normative applicabili.',
      'Se il sistema supporta attività tecniche o professionali critiche, rivalutare la classificazione con un’analisi approfondita dedicata.',
    ],
  };
}

export const AiActWizard: React.FC<AiActWizardProps> = ({ onNavigate, onOpenMap }) => {
  const [step, setStep] = useState<StepId>('q1');
  const [history, setHistory] = useState<StepId[]>([]);

  // Fase 01
  const [isAi, setIsAi] = useState<boolean | null>(null);
  const [checkScopeArt2, setCheckScopeArt2] = useState(false);
  const [role, setRole] = useState<WizardRole>('DEPLOYER');
  const [art25Risk, setArt25Risk] = useState(false);
  const [prohibited, setProhibited] = useState<boolean | null>(null);

  // Fase 02
  const [a1Annex1, setA1Annex1] = useState<boolean | null>(null);
  const [a2ThirdParty, setA2ThirdParty] = useState<boolean | null>(null);
  const [b1Annex3, setB1Annex3] = useState<boolean | null>(null);
  const [b2Profiling, setB2Profiling] = useState<boolean | null>(null);
  const [b2Derogation, setB2Derogation] = useState<boolean | null>(null);
  const [riskOutcome, setRiskOutcome] = useState<RiskOutcome>(null);

  // Fase 03
  const [transparency, setTransparency] = useState<TransparencyKey[]>([]);
  const [transparencyNoneChecked, setTransparencyNoneChecked] = useState(false);
  const [involvesGpai, setInvolvesGpai] = useState<boolean | null>(null);
  const [isGpaiProvider, setIsGpaiProvider] = useState<boolean | null>(null);
  const [otherLaws, setOtherLaws] = useState<OtherLawKey[]>([]);

  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const currentPhase = getPhaseForStep(step);
  const isEarlyExit = step === 'summary' && (isAi === false || prohibited === true);

  const goTo = (next: StepId) => {
    setHistory((prev) => [...prev, step]);
    setStep(next);
  };

  const goBack = () => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      const previous = copy.pop()!;
      setStep(previous);
      return copy;
    });
  };

  const resetWizard = () => {
    setStep('q1');
    setHistory([]);
    setIsAi(null);
    setCheckScopeArt2(false);
    setRole('DEPLOYER');
    setArt25Risk(false);
    setProhibited(null);
    setA1Annex1(null);
    setA2ThirdParty(null);
    setB1Annex3(null);
    setB2Profiling(null);
    setB2Derogation(null);
    setRiskOutcome(null);
    setTransparency([]);
    setTransparencyNoneChecked(false);
    setInvolvesGpai(null);
    setIsGpaiProvider(null);
    setOtherLaws([]);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopyStatus('idle');
  };

  const toggleTransparency = (id: TransparencyKey) => {
    setTransparencyNoneChecked(false);
    setTransparency((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectNoTransparency = () => {
    setTransparency([]);
    setTransparencyNoneChecked((prev) => !prev);
  };

  const toggleOtherLaw = (id: OtherLawKey) => {
    setOtherLaws((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const trace = useMemo(() => {
    const entries: { label: string; value: string }[] = [];
    if (isAi === false) {
      entries.push({ label: 'Nodo 1 · Art. 3', value: 'NO (non indicato come sistema di IA)' });
      if (checkScopeArt2) {
        entries.push({ label: 'Verifica art. 2', value: 'Esclusioni o regimi specifici da controllare' });
      }
      return entries;
    }
    if (isAi === true) {
      entries.push({ label: 'Nodo 1 · Art. 3', value: 'SÌ' });
      entries.push({
        label: 'Nodo 2 · Ruolo',
        value: `${role}${art25Risk ? ' (possibile art. 25 da verificare)' : ''}`,
      });
    }
    if (prohibited === true) {
      entries.push({ label: 'Nodo 3 · Art. 5', value: 'SÌ (possibile pratica vietata — uscita alla Fase 01)' });
      return entries;
    }
    if (prohibited === false) {
      entries.push({ label: 'Nodo 3 · Art. 5', value: 'NO' });
    }
    if (a1Annex1 !== null) {
      entries.push({ label: 'Percorso A · A1 (All. I)', value: a1Annex1 ? 'SÌ' : 'NO' });
    }
    if (a1Annex1 === true && a2ThirdParty !== null) {
      entries.push({ label: 'Percorso A · A2 (terza parte)', value: a2ThirdParty ? 'SÌ' : 'NO' });
    }
    if (b1Annex3 !== null) {
      entries.push({ label: 'Percorso B · B1 (All. III)', value: b1Annex3 ? 'SÌ' : 'NO' });
    }
    if (b1Annex3 === true && b2Profiling !== null) {
      entries.push({
        label: 'Percorso B · B2 (profiling)',
        value: b2Profiling
          ? 'SÌ (sempre ad alto rischio ex art. 6.2)'
          : `NO · deroga art. 6(3): ${b2Derogation ? 'SÌ' : 'NO'}`,
      });
    }
    if (step === 'summary' && !isEarlyExit) {
      entries.push({
        label: 'Nodo 5 · Trasparenza (art. 50)',
        value:
          transparency.length > 0
            ? `${transparency.length} cas${transparency.length === 1 ? 'o selezionato' : 'i selezionati'}`
            : transparencyNoneChecked
              ? 'Nessuno indicato (da confermare)'
              : 'Nessuno selezionato (da verificare)',
      });
      entries.push({
        label: 'Nodo 6 · GPAI (Capo V)',
        value:
          involvesGpai === null
            ? 'Da verificare'
            : involvesGpai === false
              ? 'NO'
              : isGpaiProvider === true
                ? 'SÌ · Provider del modello GPAI'
                : 'SÌ · Non provider del modello GPAI',
      });
      entries.push({
        label: 'Nodo 7 · Altre norme',
        value: `${otherLaws.length} su ${OTHER_LAW_OPTIONS.length} segnalate come rilevanti`,
      });
    }
    return entries;
  }, [
    isAi,
    checkScopeArt2,
    role,
    art25Risk,
    prohibited,
    a1Annex1,
    a2ThirdParty,
    b1Annex3,
    b2Profiling,
    b2Derogation,
    step,
    isEarlyExit,
    transparency,
    transparencyNoneChecked,
    involvesGpai,
    isGpaiProvider,
    otherLaws,
  ]);

  const roleGuidance = useMemo(
    () => getRoleRiskGuidance(role, riskOutcome),
    [role, riskOutcome]
  );

  const riskMeta = useMemo(() => getRiskLabel(riskOutcome), [riskOutcome]);

  const selectedTransparency = TRANSPARENCY_OPTIONS.filter((t) => transparency.includes(t.id));
  const selectedOtherLaws = OTHER_LAW_OPTIONS.filter((l) => otherLaws.includes(l.id));
  const unselectedOtherLaws = OTHER_LAW_OPTIONS.filter((l) => !otherLaws.includes(l.id));

  const handleCopySummary = async () => {
    const lines: string[] = [
      'RIEPILOGO PRELIMINARE DEL PERCORSO ORIENTATIVO AI ACT',
      'Avvertenza: esito orientativo basato sulle risposte inserite; non sostituisce una valutazione legale o tecnica.',
      '',
    ];

    if (isAi === false) {
      lines.push('Esito preliminare (uscita alla Fase 01): fuori dall’AI Act come sistema di IA secondo quanto indicato, da verificare.');
      lines.push('Restano applicabili: GDPR, normativa di prodotto, cybersecurity, contratti e Codice Deontologico (artt. 13.1–13.7).');
    } else if (prohibited === true) {
      lines.push(`Ruolo indicato dall’utente: ${role}`);
      lines.push('Esito preliminare (uscita alla Fase 01): possibile pratica vietata (art. 5 AI Act). Uso/immissione da sospendere, salve le verifiche sulle eccezioni previste dal Regolamento.');
    } else {
      lines.push(`Ruolo indicato dall’utente: ${role}${art25Risk ? ' (verificare eventuale art. 25 AI Act)' : ''}`);
      lines.push(`Classificazione preliminare: ${riskMeta.title}`);
      lines.push('');
      lines.push(roleGuidance.heading);
      roleGuidance.items.forEach((item) => lines.push(`- ${item}`));
      lines.push('');
      lines.push('Ulteriori verifiche da svolgere:');
      roleGuidance.furtherChecks.forEach((item) => lines.push(`- ${item}`));
      lines.push('');
      lines.push('Trasparenza (art. 50):');
      if (selectedTransparency.length > 0) {
        selectedTransparency.forEach((t) => lines.push(`- ${t.title} (${t.actorLabel})`));
      } else {
        lines.push('- Nessun caso selezionato: confermare comunque prima del rilascio o dell’uso.');
      }
      lines.push('');
      lines.push('Modello GPAI (Capo V):');
      if (involvesGpai === true && isGpaiProvider === true) {
        lines.push('- Provider di modello GPAI: verificare obblighi del Capo V ed eventuali obblighi per modelli con rischio sistemico.');
      } else if (involvesGpai === true) {
        lines.push('- Non provider di modello GPAI: non si applicano, per questo solo fatto, gli obblighi del Capo V propri del provider.');
      } else {
        lines.push('- Nessun modello GPAI indicato (da riconfermare se si integrano LLM o modelli multimodali).');
      }
      lines.push('');
      lines.push('Altre norme indicate come rilevanti:');
      if (selectedOtherLaws.length > 0) {
        selectedOtherLaws.forEach((l) => lines.push(`- ${l.title}: ${l.action}`));
      } else {
        lines.push('- Nessuna selezionata (tutte le categorie restano da verificare).');
      }
    }

    lines.push('');
    lines.push('Percorso seguito:');
    trace.forEach((t) => lines.push(`- ${t.label}: ${t.value}`));

    const ok = await copyToClipboard(lines.join('\n'));
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopyStatus(ok ? 'copied' : 'error');
    copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2500);
  };

  return (
    <div className="p-5 sm:p-8 rounded-2xl bg-[#0f274a] border border-sky-500/25 space-y-6 shadow-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-sky-500/15 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
            Allineato alle 4 fasi della mappa (Appendice D)
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
            Percorso orientativo AI Act
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Supporto interattivo per orientarsi tra i nodi dell’albero decisionale. Le indicazioni finali sono preliminari, dipendono dalle scelte inserite e non sostituiscono una valutazione tecnica o legale di conformità.
          </p>
        </div>
        <button
          onClick={resetWizard}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5 transition-colors shrink-0 self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Ricomincia</span>
        </button>
      </div>

      {/* 4-Phase Stepper aligned with the validated map */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {PHASES.map((phase) => {
          const skipped = isEarlyExit && (phase.num === 2 || phase.num === 3);
          const done = !skipped && phase.num < currentPhase;
          const active = phase.num === currentPhase;
          return (
            <div
              key={phase.num}
              className={`rounded-xl px-3 py-2 border transition-all ${
                active
                  ? 'bg-sky-500/20 border-sky-400 text-white'
                  : done
                    ? 'bg-emerald-950/35 border-emerald-500/35 text-emerald-200'
                    : skipped
                      ? 'bg-slate-900/50 border-slate-700/60 text-slate-500'
                      : 'bg-[#0b1f3a] border-sky-500/15 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                <span>FASE 0{phase.num}</span>
                {done && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                {skipped && <span>Saltata</span>}
              </div>
              <div className="text-[11px] font-semibold mt-0.5 truncate">{phase.title}</div>
            </div>
          );
        })}
      </div>

      {/* Breadcrumb back bar */}
      {history.length > 0 && step !== 'summary' && (
        <div className="flex items-center justify-between gap-2 text-xs">
          <button
            onClick={goBack}
            className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 font-semibold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Torna al passaggio precedente</span>
          </button>
          <span className="text-slate-400">
            Fase {currentPhase} di 4
          </span>
        </div>
      )}

      {/* FASE 01 · NODO 1 */}
      {step === 'q1' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 01 di 04 · Nodo 1 · Art. 3 e Art. 2
          </span>
          <h3 className="text-lg font-bold text-white">
            È un “sistema di IA” ai sensi dell’art. 3 del Reg. (UE) 2024/1689?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Il sistema, con diversi livelli di autonomia, è progettato per generare output (contenuti, previsioni, raccomandazioni o decisioni) che influenzano l’ambiente per raggiungere specifici obiettivi?
          </p>
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#0b1f3a] border border-sky-500/20 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={checkScopeArt2}
              onChange={(e) => setCheckScopeArt2(e.target.checked)}
              className="mt-0.5 accent-sky-400"
            />
            <span>
              Richiede verifica preliminare sull’ambito di applicazione dell’art. 2 (esclusioni per attività personali, difesa/sicurezza nazionale, regimi per R&amp;S pre-market o open source puro).
            </span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                setIsAi(true);
                goTo('q2');
              }}
              className="py-3.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2"
            >
              <span>SÌ · Individua il ruolo (Nodo 2)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setIsAi(false);
                setProhibited(null);
                setRiskOutcome(null);
                goTo('summary');
              }}
              className="py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm transition-all"
            >
              NO · Software tradizionale / non rientra nell’art. 3
            </button>
          </div>
        </div>
      )}

      {/* FASE 01 · NODO 2 */}
      {step === 'q2' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 01 di 04 · Nodo 2 · Ruolo professionale
          </span>
          <h3 className="text-lg font-bold text-white">
            Quale ruolo svolgi nel ciclo di vita del sistema?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            Seleziona il ruolo più vicino alla tua attività attuale. Il ruolo può variare in base alle operazioni effettivamente compiute sul sistema.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ROLE_OPTIONS.map((opt) => {
              const active = role === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setRole(opt.id)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    active
                      ? 'bg-sky-500/15 border-sky-400 ring-1 ring-sky-400/50'
                      : 'bg-[#0b1f3a] hover:bg-[#13305a] border-sky-500/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-white text-sm">{opt.label}</strong>
                    {active && <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />}
                  </div>
                  <span className="text-xs text-slate-300 mt-1 block leading-relaxed">
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-950/25 border border-amber-500/25 text-xs text-amber-100 cursor-pointer">
            <input
              type="checkbox"
              checked={art25Risk}
              onChange={(e) => setArt25Risk(e.target.checked)}
              className="mt-0.5 accent-amber-400"
            />
            <span>
              <strong>Verifica art. 25 AI Act:</strong> segnala se potrebbero ricorrere casi in cui si assumono gli obblighi del provider (es. modifica sostanziale, cambio della finalità prevista o apposizione del proprio nome/marchio).
            </span>
          </label>
          <div className="flex justify-end pt-2">
            <button
              onClick={() => goTo('q3')}
              className="py-3 px-5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
            >
              <span>Prosegui al Nodo 3 · Pratiche vietate</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FASE 01 · NODO 3 */}
      {step === 'q3' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 bg-amber-950/60 border border-amber-500/30 px-2.5 py-0.5 rounded">
            Fase 01 di 04 · Nodo 3 · Art. 5 AI Act
          </span>
          <h3 className="text-lg font-bold text-white">
            Il sistema potrebbe rientrare nelle pratiche di IA vietate dall’art. 5?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Verifica che non siano presenti pratiche vietate, tra cui manipolazione subliminale ingannevole, sfruttamento di vulnerabilità, social scoring, riconoscimento delle emozioni sul lavoro o nell’istruzione, scraping massivo non mirato di volti o categorizzazione biometrica per dedurre opinioni/dati sensibili (salve le eccezioni previste dal Regolamento).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                setProhibited(false);
                goTo('a1');
              }}
              className="py-3.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <span>NO · Passa alla Fase 02 (Classificazione)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setProhibited(true);
                setRiskOutcome(null);
                goTo('summary');
              }}
              className="py-3.5 px-4 rounded-xl bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white border border-red-500/35 font-semibold text-xs sm:text-sm transition-colors"
            >
              SÌ · Possibile pratica vietata (STOP orientativo)
            </button>
          </div>
        </div>
      )}

      {/* FASE 02 · PERCORSO A - A1 */}
      {step === 'a1' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 02 di 04 · Percorso A · Nodo A1 · Art. 6, par. 1
          </span>
          <h3 className="text-lg font-bold text-white">
            L’IA è un prodotto oppure una componente di sicurezza di un prodotto coperto dall’Allegato I?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Esempi di prodotti regolamentati: macchine (Reg. Macchine), dispositivi medici (MDR), ascensori, apparecchi a pressione, DPI. Per la nozione di “componente di sicurezza” occorre verificare i criteri dell’art. 6, par. 1-bis e 1-ter.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                setA1Annex1(true);
                setB1Annex3(null);
                setB2Profiling(null);
                setB2Derogation(null);
                goTo('a2');
              }}
              className="py-3.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <span>SÌ · Verifica Nodo A2</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setA1Annex1(false);
                setA2ThirdParty(null);
                goTo('b1');
              }}
              className="py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <span>NO · Passa al Percorso B (Nodo B1)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FASE 02 · PERCORSO A - A2 */}
      {step === 'a2' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 02 di 04 · Percorso A · Nodo A2 · Art. 6, par. 1
          </span>
          <h3 className="text-lg font-bold text-white">
            Quel prodotto è soggetto a valutazione di conformità con intervento di un organismo terzo ai sensi della normativa di settore?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Verifica la normativa di prodotto applicabile tenendo conto anche di quanto previsto dall’art. 6, par. 1-quater AI Act.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                setA2ThirdParty(true);
                setB1Annex3(null);
                setB2Profiling(null);
                setB2Derogation(null);
                setRiskOutcome('high_6_1');
                goTo('n5');
              }}
              className="py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <span>SÌ · Possibile High-Risk art. 6(1) → Fase 03</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setA2ThirdParty(false);
                goTo('b1');
              }}
              className="py-3.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <span>NO · Prosegui al Percorso B (Nodo B1)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FASE 02 · PERCORSO B - B1 */}
      {step === 'b1' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 02 di 04 · Percorso B · Nodo B1 · Art. 6, par. 2
          </span>
          <h3 className="text-lg font-bold text-white">
            La destinazione d’uso del sistema rientra in uno dei casi dell’Allegato III?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Comprende, tra gli altri, componenti di sicurezza nella gestione e funzionamento del traffico stradale o di forniture di acqua, gas, riscaldamento ed elettricità (infrastrutture critiche), istruzione, selezione del personale/gestione lavoro, accesso a servizi essenziali e valutazione creditizia, biometria, giustizia e migrazione.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => {
                setB1Annex3(true);
                goTo('b2');
              }}
              className="py-3.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
            >
              <span>SÌ · Verifica deroga art. 6(3) (Nodo B2)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setB1Annex3(false);
                setB2Profiling(null);
                setB2Derogation(null);
                setRiskOutcome('non_high_outside');
                goTo('n5');
              }}
              className="py-3.5 px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-200 hover:text-slate-950 border border-emerald-500/35 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <span>NO · Esito preliminare da verificare → Fase 03</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FASE 02 · PERCORSO B - B2 */}
      {step === 'b2' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 02 di 04 · Percorso B · Nodo B2 · Deroga art. 6, par. 3
          </span>
          <h3 className="text-lg font-bold text-white">
            Ricorrono le condizioni dell’art. 6(3) per non considerarlo ad alto rischio?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            L’art. 6(3) richiede che il sistema non presenti un rischio significativo per salute, sicurezza o diritti fondamentali (es. compiti puramente procedurali, miglioramento di attività umane precedenti, rilevazione di pattern senza sostituire la valutazione umana, compiti preparatori).
          </p>

          <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-500/25 space-y-3">
            <div className="text-xs font-bold text-white">
              Prima verifica (tassativa): il sistema effettua profiling di persone fisiche?
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setB2Profiling(true);
                  setB2Derogation(false);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-all ${
                  b2Profiling === true
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:border-amber-400/60'
                }`}
              >
                SÌ · Effettua profiling
              </button>
              <button
                onClick={() => {
                  setB2Profiling(false);
                  setB2Derogation(null);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-all ${
                  b2Profiling === false
                    ? 'bg-sky-500 text-slate-950 border-sky-400'
                    : 'bg-slate-800/80 text-slate-200 border-slate-700 hover:border-sky-400/60'
                }`}
              >
                NO · Non effettua profiling
              </button>
            </div>
          </div>

          {b2Profiling === true && (
            <div className="space-y-3 p-4 rounded-xl bg-amber-950/35 border border-amber-500/35">
              <div className="flex items-start gap-2 text-xs text-amber-100">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Secondo la mappa, se il sistema effettua <strong>profiling di persone fisiche</strong> non può beneficiare della deroga dell’art. 6(3) ed è indicato come <strong>ad alto rischio ex art. 6(2)</strong>.
                </span>
              </div>
              <button
                onClick={() => {
                  setRiskOutcome('high_6_2');
                  goTo('n5');
                }}
                className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2"
              >
                <span>Prosegui alla Fase 03 · Verifiche complementari</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {b2Profiling === false && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => {
                  setB2Derogation(false);
                  setRiskOutcome('high_6_2');
                  goTo('n5');
                }}
                className="py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <span>NO · Nessuna deroga (High-Risk art. 6.2) → Fase 03</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setB2Derogation(true);
                  setRiskOutcome('non_high_derog_6_3');
                  goTo('n5');
                }}
                className="py-3.5 px-4 rounded-xl bg-sky-500/20 hover:bg-sky-500 text-sky-100 hover:text-slate-950 border border-sky-400/40 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <span>SÌ · Possibile deroga da documentare → Fase 03</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* FASE 03 · NODO 5 */}
      {step === 'n5' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 03 di 04 · Nodo 5 · Trasparenza (art. 50 AI Act)
          </span>
          <h3 className="text-lg font-bold text-white">
            Si applicano obblighi di trasparenza ex art. 50?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Verifica da effettuare sempre, indipendentemente dall’esito della Fase 02. Seleziona tutti i casi applicabili o da approfondire:
          </p>
          <div className="space-y-2.5">
            {TRANSPARENCY_OPTIONS.map((opt) => {
              const checked = transparency.includes(opt.id);
              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    checked
                      ? 'bg-sky-500/15 border-sky-400'
                      : 'bg-[#0b1f3a] border-sky-500/20 hover:border-sky-400/45'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleTransparency(opt.id)}
                    className="mt-0.5 accent-sky-400"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-white">{opt.title}</strong>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-800 text-sky-300 border border-sky-500/20">
                        {opt.actorLabel}
                      </span>
                    </div>
                    <p className="text-slate-300 mt-1 leading-relaxed">{opt.detail}</p>
                  </div>
                </label>
              );
            })}

            <label
              className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all text-xs ${
                transparencyNoneChecked
                  ? 'bg-emerald-950/35 border-emerald-400/60 text-emerald-100'
                  : 'bg-[#0b1f3a] border-sky-500/15 text-slate-300 hover:border-sky-400/35'
              }`}
            >
              <input
                type="checkbox"
                checked={transparencyNoneChecked}
                onChange={selectNoTransparency}
                className="accent-emerald-400"
              />
              <span>Nessuno dei casi elencati risulta al momento applicabile (da riconfermare prima dell’uso/rilascio).</span>
            </label>
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={() => goTo('n6')}
              className="py-3 px-5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <span>Prosegui al Nodo 6 · Modello GPAI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FASE 03 · NODO 6 */}
      {step === 'n6' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 03 di 04 · Nodo 6 · Modello GPAI (Capo V)
          </span>
          <h3 className="text-lg font-bold text-white">
            È coinvolto un modello General Purpose AI (es. LLM, modelli multimodali)?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Verifica se il sistema utilizza o integra un modello AI per finalità generali (Capo V dell’AI Act).
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => {
                setInvolvesGpai(false);
                setIsGpaiProvider(null);
                goTo('n7');
              }}
              className={`py-3.5 px-4 rounded-xl border font-semibold text-xs sm:text-sm transition-all ${
                involvesGpai === false
                  ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                  : 'bg-[#0b1f3a] hover:bg-[#13305a] border-sky-500/25 text-slate-100'
              }`}
            >
              NO · Non coinvolge modelli GPAI → Nodo 7
            </button>
            <button
              onClick={() => {
                setInvolvesGpai(true);
              }}
              className={`py-3.5 px-4 rounded-xl border font-bold text-xs sm:text-sm transition-all ${
                involvesGpai === true
                  ? 'bg-sky-500/20 border-sky-400 text-white'
                  : 'bg-[#0b1f3a] hover:bg-[#13305a] border-sky-500/25 text-white'
              }`}
            >
              SÌ · Coinvolge un modello GPAI
            </button>
          </div>

          {involvesGpai === true && (
            <div className="p-4 rounded-xl bg-[#0b1f3a] border border-sky-400/35 space-y-3">
              <div className="text-sm font-bold text-white">
                Sei il provider del modello GPAI?
              </div>
              <p className="text-xs text-slate-300">
                La mappa distingue chi fornisce/immette sul mercato il modello GPAI stesso rispetto a chi lo integra o lo utilizza come terzo.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => {
                    setIsGpaiProvider(false);
                    goTo('n7');
                  }}
                  className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs sm:text-sm font-semibold text-left"
                >
                  <strong className="block text-white">NO · Non sono provider GPAI</strong>
                  <span className="text-[11px] text-slate-300 block mt-0.5">
                    Non si applicano, per questo solo fatto, gli obblighi del Capo V propri del provider del modello GPAI.
                  </span>
                </button>
                <button
                  onClick={() => {
                    setIsGpaiProvider(true);
                    goTo('n7');
                  }}
                  className="py-3 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-100 text-xs sm:text-sm font-semibold text-left"
                >
                  <strong className="block text-amber-200">SÌ · Sono provider GPAI</strong>
                  <span className="text-[11px] text-slate-200 block mt-0.5">
                    Si applicano gli obblighi del Capo V e, se del caso, quelli per modelli con rischio sistemico.
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FASE 03 · NODO 7 */}
      {step === 'n7' && (
        <div className="space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300 bg-sky-950/70 border border-sky-500/30 px-2.5 py-0.5 rounded">
            Fase 03 di 04 · Nodo 7 · Altre norme applicabili e doveri professionali
          </span>
          <h3 className="text-lg font-bold text-white">
            Quali normative complementari richiedono verifica nel tuo caso?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Seleziona gli ambiti certamente pertinenti. Le voci non selezionate non vengono escluse automaticamente: saranno indicate nel riepilogo come aspetti da verificare comunque.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {OTHER_LAW_OPTIONS.map((opt) => {
              const checked = otherLaws.includes(opt.id);
              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    checked
                      ? 'bg-sky-500/15 border-sky-400'
                      : 'bg-[#0b1f3a] border-sky-500/20 hover:border-sky-400/45'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOtherLaw(opt.id)}
                    className="mt-0.5 accent-sky-400"
                  />
                  <div className="text-xs">
                    <strong className="text-white block">{opt.title}</strong>
                    <span className="text-slate-300 block mt-0.5 leading-relaxed">{opt.summary}</span>
                  </div>
                </label>
              );
            })}
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={() => goTo('summary')}
              className="py-3 px-5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2"
            >
              <span>Apri riepilogo preliminare (Fase 04)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* FASE 04 · NODO 8 - RIEPILOGO PRELIMINARE */}
      {step === 'summary' && (
        <div className="space-y-5">
          <div className="p-5 sm:p-6 rounded-2xl bg-[#0b1f3a] border border-sky-500/30 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-500/15 pb-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-400 block">
                    Fase 04 · Nodo 8 · Accountability
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Riepilogo preliminare del percorso
                  </h3>
                </div>
              </div>
              {history.length > 0 && (
                <button
                  onClick={goBack}
                  className="text-xs font-semibold text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 self-start sm:self-auto"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Modifica l’ultima risposta</span>
                </button>
              )}
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-sky-950/45 border border-sky-500/25 text-xs text-sky-100">
              <Info className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
              <span>
                Questo riepilogo organizza le risposte fornite lungo la mappa dell’Appendice D. Non costituisce un accertamento legale né una certificazione di conformità: ogni esito va verificato sul caso concreto, tenendo conto del testo normativo vigente.
              </span>
            </div>

            {/* EARLY EXIT: NO AI */}
            {isAi === false && (
              <div className="space-y-4 text-xs text-slate-300">
                <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-500/35 space-y-1.5">
                  <div className="text-emerald-300 font-bold text-sm">
                    Esito preliminare da verificare: uscita alla Fase 01 (art. 3)
                  </div>
                  <p className="leading-relaxed">
                    Secondo quanto indicato, il software non ricade nella definizione di sistema di IA dell’art. 3 AI Act. Le Fasi 02 e 03 non sono state percorse.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#0f274a] border border-sky-500/20 space-y-2">
                  <strong className="text-white block">Ulteriori verifiche da svolgere:</strong>
                  <ul className="list-disc pl-4 space-y-1.5">
                    <li>Confermare tecnicamente che il software non integri componenti adattive o inferenziali rientranti nell’art. 3{checkScopeArt2 ? ' e documentare la verifica sulle eventuali esclusioni ex art. 2' : ''}.</li>
                    <li>Applicare le norme ordinarie pertinenti: GDPR, normativa di prodotto (es. Direttiva/Regolamento Macchine, CPR), cybersecurity, contratti e responsabilità civile.</li>
                    <li>Rispettare i doveri del Codice Deontologico degli Ingegneri (artt. 13.1–13.7), inclusa la revisione professionale degli elaborati.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* EARLY EXIT: ART. 5 PROHIBITED */}
            {isAi === true && prohibited === true && (
              <div className="space-y-4 text-xs text-slate-300">
                <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 space-y-1.5">
                  <div className="flex items-center gap-2 text-red-300 font-bold text-sm">
                    <ShieldAlert className="w-5 h-5 shrink-0" />
                    <span>Esito preliminare di arresto (uscita alla Fase 01): possibile pratica vietata (art. 5)</span>
                  </div>
                  <p className="leading-relaxed">
                    Sulla base della risposta data al Nodo 3, il sistema potrebbe rientrare tra le pratiche di IA vietate dall’art. 5. Le Fasi 02 e 03 non sono state percorse.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#0f274a] border border-sky-500/20">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Ruolo indicato dall’utente</span>
                    <strong className="block text-white text-sm mt-0.5">{role}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0f274a] border border-red-500/30">
                    <span className="text-[10px] uppercase font-bold text-slate-400">Esito preliminare</span>
                    <strong className="block text-red-300 text-sm mt-0.5">STOP orientativo · verifica art. 5</strong>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#0f274a] border border-sky-500/20 space-y-2">
                  <strong className="text-white block">Azioni consigliate:</strong>
                  <ul className="list-disc pl-4 space-y-1.5">
                    <li>Sospendere l’utilizzo, lo sviluppo o l’immissione sul mercato fino a una verifica legale puntuale sull’art. 5 e sulle eventuali eccezioni tassative previste dal Regolamento.</li>
                    <li>Documentare la valutazione svolta e le ragioni dell’eventuale arresto o riprogettazione del sistema.</li>
                    <li>Verificare anche gli impatti GDPR, contrattuali e deontologici prima di valutare soluzioni alternative.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* FULL 4-PHASE OUTCOME */}
            {!isEarlyExit && (
              <div className="space-y-5 text-xs text-slate-300">
                {/* Summary badges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[#0f274a] border border-sky-500/20">
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      Ruolo indicato dall’utente
                    </span>
                    <strong className="block text-white text-sm mt-0.5">{role}</strong>
                    {art25Risk && (
                      <span className="mt-1.5 inline-flex items-start gap-1 text-[11px] text-amber-300">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>Verificare possibile assunzione obblighi di provider (art. 25 AI Act).</span>
                      </span>
                    )}
                  </div>

                  <div
                    className={`p-3.5 rounded-xl border ${
                      riskMeta.tone === 'amber'
                        ? 'bg-amber-950/30 border-amber-500/35'
                        : riskMeta.tone === 'sky'
                          ? 'bg-sky-950/40 border-sky-400/35'
                          : 'bg-emerald-950/30 border-emerald-500/35'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold text-slate-300">
                      Classificazione preliminare (art. 6)
                    </span>
                    <strong
                      className={`block text-sm mt-0.5 ${
                        riskMeta.tone === 'amber'
                          ? 'text-amber-300'
                          : riskMeta.tone === 'sky'
                            ? 'text-sky-200'
                            : 'text-emerald-300'
                      }`}
                    >
                      {riskMeta.title}
                    </strong>
                    <span className="text-[11px] text-slate-300 block mt-1">{riskMeta.subtitle}</span>
                  </div>
                </div>

                {/* Differentiated role + risk guidance */}
                <div className="p-4 rounded-xl bg-[#0f274a] border border-sky-500/25 space-y-3">
                  <div>
                    <strong className="text-sky-300 text-sm block">{roleGuidance.heading}</strong>
                    <p className="text-slate-300 mt-1 leading-relaxed">{roleGuidance.intro}</p>
                  </div>
                  <ul className="list-disc pl-4 space-y-1.5 leading-relaxed">
                    {roleGuidance.items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-sky-500/15 space-y-1.5">
                    <strong className="text-white block">Ulteriori verifiche da svolgere:</strong>
                    <ul className="list-disc pl-4 space-y-1 text-slate-300">
                      {roleGuidance.furtherChecks.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Complementary checks: Transparency + GPAI */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-[#0f274a] border border-sky-500/20 space-y-2">
                    <strong className="text-white block">Nodo 5 · Trasparenza (art. 50)</strong>
                    {selectedTransparency.length > 0 ? (
                      <ul className="space-y-2">
                        {selectedTransparency.map((t) => {
                          const roleMismatch =
                            (t.actor === 'provider' && role !== 'PROVIDER') ||
                            (t.actor === 'deployer' && role !== 'DEPLOYER');
                          return (
                            <li key={t.id} className="p-2.5 rounded-lg bg-[#0b1f3a] border border-sky-500/15">
                              <strong className="text-sky-200 block">{t.title}</strong>
                              <span className="text-[11px] text-slate-300 block mt-0.5">{t.actorLabel}. {t.detail}</span>
                              {roleMismatch && (
                                <span className="text-[11px] text-amber-300 block mt-1">
                                  Nota: hai indicato il ruolo {role}; verifica come questo adempimento sia ripartito contrattualmente con il {t.actor}.
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-slate-300 leading-relaxed">
                        Nessun caso specifico selezionato. Prima del rilascio o dell’impiego, riconfermare che non vi siano interazioni dirette con persone, contenuti sintetici, deepfake, riconoscimento delle emozioni o testi di interesse pubblico soggetti all’art. 50.
                      </p>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-[#0f274a] border border-sky-500/20 space-y-2">
                    <strong className="text-white block">Nodo 6 · Modello GPAI (Capo V)</strong>
                    {involvesGpai === true && isGpaiProvider === true ? (
                      <p className="text-amber-100 leading-relaxed bg-amber-950/30 border border-amber-500/25 p-3 rounded-lg">
                        Hai indicato il ruolo di <strong>provider di un modello GPAI</strong>: verificare l’applicazione degli obblighi del Capo V e, se del caso, di quelli relativi ai modelli con rischio sistemico.
                      </p>
                    ) : involvesGpai === true ? (
                      <p className="text-slate-200 leading-relaxed bg-sky-950/40 border border-sky-500/20 p-3 rounded-lg">
                        È coinvolto un modello GPAI fornito da terzi: <strong>non si applicano, per questo solo fatto, gli obblighi del Capo V propri del provider del modello GPAI</strong>. Verificare comunque le condizioni d’uso del fornitore e l’eventuale incidenza di modifiche sostanziali o fine-tuning rilevante.
                      </p>
                    ) : (
                      <p className="text-slate-300 leading-relaxed">
                        Non è stato indicato il coinvolgimento di un modello GPAI. Riconfermare la risposta qualora vengano integrati LLM o modelli multimodali nel flusso di lavoro.
                      </p>
                    )}
                  </div>
                </div>

                {/* Complementary checks: Nodo 7 Other laws */}
                <div className="p-4 rounded-xl bg-[#0f274a] border border-sky-500/20 space-y-3">
                  <strong className="text-white block">Nodo 7 · Quadro regolatorio aggiuntivo e doveri professionali</strong>
                  {selectedOtherLaws.length > 0 ? (
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold text-sky-300 block">
                        Ambiti indicati come rilevanti ({selectedOtherLaws.length}):
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedOtherLaws.map((l) => (
                          <div key={l.id} className="p-2.5 rounded-lg bg-[#0b1f3a] border border-sky-500/20">
                            <strong className="text-white block">{l.title}</strong>
                            <span className="text-[11px] text-slate-300 block mt-0.5">{l.action}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-slate-300">
                      Nessun ambito aggiuntivo è stato contrassegnato come rilevante: è comunque opportuno verificare tutte le voci sottostanti prima dell’impiego.
                    </p>
                  )}

                  {unselectedOtherLaws.length > 0 && (
                    <div className="pt-2 border-t border-sky-500/15">
                      <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                        Ambiti non selezionati — da verificare comunque:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {unselectedOtherLaws.map((l) => (
                          <span
                            key={l.id}
                            className="px-2.5 py-1 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/80 text-[11px]"
                          >
                            {l.title}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Nodo 8 Accountability */}
                <div className="p-4 rounded-xl bg-sky-950/35 border border-sky-500/25 space-y-1.5">
                  <strong className="text-sky-200 block">Conservazione e motivazione (Nodo 8 · Accountability)</strong>
                  <p className="text-slate-200 leading-relaxed">
                    Documenta le scelte effettuate e le relative motivazioni in modo proporzionato al ruolo indicato e al livello di rischio preliminare: destinazione d’uso, riferimenti normativi verificati, evidenze di controllo umano, istruzioni del fornitore ed eventuali clausole contrattuali.
                  </p>
                </div>
              </div>
            )}

            {/* Path trace */}
            <div className="p-4 rounded-xl bg-[#0f274a]/70 border border-sky-500/15 space-y-2">
              <strong className="text-xs text-slate-200 block">Percorso seguito nel wizard:</strong>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                {trace.map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-2 px-2.5 py-1.5 rounded bg-[#0b1f3a] border border-sky-500/10">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="text-slate-100 font-semibold text-right">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-sky-500/15">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className={`px-3.5 py-2 rounded-xl font-semibold text-xs inline-flex items-center gap-1.5 transition-colors ${
                    copyStatus === 'error'
                      ? 'bg-red-950/70 hover:bg-red-900/70 text-red-200 border border-red-500/40'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                  }`}
                >
                  {copyStatus === 'copied' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Riepilogo copiato</span>
                    </>
                  ) : copyStatus === 'error' ? (
                    <>
                      <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                      <span>Copia non riuscita</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copia riepilogo</span>
                    </>
                  )}
                </button>
                <button
                  onClick={onOpenMap}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  <span>Consulta la mappa nodi</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => onNavigate('modelli')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-400" />
                  <span>Modelli contrattuali</span>
                </button>
                <button
                  onClick={() => onNavigate('checklist')}
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Checklist operativa</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
