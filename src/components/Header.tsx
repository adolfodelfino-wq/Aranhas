import type { CalculatorTabId } from '../utils/navigation';
import { Moon, Sun } from 'lucide-react';
import { guides, normal } from '../data/guides';
import React, { useState, useEffect, useRef } from 'react';
import { publicWeb } from '../utils/publicWeb';
import { PatientSession, NavView } from '../types';
import { ALL_SCALES } from '../data/scalesData';
import {
  Search,
  Brain,
  Code,
  UserPlus,
  Save,
  Sparkles,
  X,
  Edit3,
  Calculator,
  ClipboardList,
  Stethoscope,
  FileText,
  Heart,
  Pill,
  ExternalLink,
  Cloud,
  Check,
  Loader2,
} from 'lucide-react';
import { AboutModalTab } from './AboutModal';
import { NexusLogo } from './NexusLogo';

interface HeaderProps {
  currentView?: NavView;
  patient: PatientSession;
  onUpdatePatient: (updated: PatientSession) => void;
  onResetNewPatient: (customPatient?: Partial<PatientSession>) => void;
  onLoadDemoPatient: () => void;
  onOpenAbout: () => void;
  onOpenAboutWithTab?: (tab: AboutModalTab) => void;
  onNavigate?: (view: NavView, options?: {calcTab?:CalculatorTabId}) => void;
  onSelectScale?: (scaleId: string) => void;
  isSyncingCloud?: boolean;
  cloudSynced?: boolean;
  onRefreshCloud?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView = 'dashboard',
  patient,
  onUpdatePatient,
  onResetNewPatient,
  onLoadDemoPatient,
  onOpenAbout,
  onOpenAboutWithTab,
  onNavigate,
  onSelectScale,
  isSyncingCloud = false,
  cloudSynced = false,
  onRefreshCloud,
}) => {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [name, setName] = useState(patient.name || '');
  const [age, setAge] = useState(patient.age && patient.age > 0 ? patient.age.toString() : '');
  const [prontuario, setProntuario] = useState(patient.prontuario || '');

  // Global Quick Search Bar
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const showSearch = () => {
    setIsSearchFocused(true);
    requestAnimationFrame(()=>inputRef.current?.focus());
  };
  const closeSearch = () => {
    setIsSearchFocused(false);
    setSearchQuery('');
    if (triggerRef.current?.offsetWidth) triggerRef.current.focus();
    else inputRef.current?.blur();
  };

  useEffect(() => {
    setName(patient.name || '');
    setAge(patient.age && patient.age > 0 ? patient.age.toString() : '');
    setProntuario(patient.prontuario || '');
  }, [patient]);

  // Global Ctrl+K / Cmd+K shortcut listener to focus search
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        showSearch();
      }
      if (e.key === 'Escape' && searchRef.current?.contains(document.activeElement)) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node) && !triggerRef.current?.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter tools for instant search
  const filteredScales = ALL_SCALES.filter(s=>normal([s.title,s.acronym,s.targetGroup,s.description].join(' ')).includes(normal(searchQuery)));
  const [dark,setDark] = useState(()=>typeof document!=='undefined' && document.documentElement.dataset.theme==='dark');
  const switchMode = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setDark(!dark);
    try { localStorage.setItem('nx-theme',next); } catch {}
  };

  const showEditorial=normal('editorial artigos estudos revisoes cientificas atualizacoes').includes(normal(searchQuery));
  const filteredGuides=guides.filter(g=>normal([g.title,g.note,g.tags,'guia clínico'].join(' ')).includes(normal(searchQuery)));
  const clinicalCalculators = ([
    {id:'benzodiazepine', title:'Retirada de benzodiazepínicos', acronym:'BZD', category:'Redução gradual e desmame'},
    {
      id: 'antidepressant',
      title: 'Troca de Antidepressivos (Maudsley e Hayasaka)',
      acronym: 'Troca Antidep',
      category: 'Farmacologia e Transição',
    },
    {
      id: 'antipsychotic',
      title: 'Equivalência de Antipsicóticos (CPZE)',
      acronym: 'CPZE',
      category: 'Doses e Farmacologia',
    },
    {
      id: 'egfr',
      title: 'Função renal e filtração glomerular (CKD-EPI)',
      acronym: 'KDIGO',
      category: 'LRA DRA DRC AKI AKD RAC · Creatinina, diurese e albuminúria',
    },
    {
      id: 'cv',
      title: 'Risco Cardiovascular Global (SBC e Framingham)',
      acronym: 'ERG e Framingham',
      category: 'Risco Clínico e Prevenção',
    },
  ] as const).filter(c=>normal([c.title,c.acronym,c.category,'calculadora'].join(' ')).includes(normal(searchQuery)));

  const handleUpdateOnly = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onUpdatePatient({
      ...patient,
      name: name.trim(),
      age: parseInt(age, 10) || 0,
      prontuario: prontuario.trim(),
    });
    setIsOpenModal(false);
  };

  const handleStartNewConsultation = () => {
    const trimmedName = name.trim();
    const trimmedProntuario = prontuario.trim();
    const isSameAsCurrent =
      trimmedName === (patient.name || '').trim() &&
      trimmedProntuario === (patient.prontuario || '').trim();

    if (isSameAsCurrent || !trimmedName) {
      // Clear patient session completely to blank state
      setName('');
      setAge('');
      setProntuario('');
      onResetNewPatient({
        name: '',
        age: 0,
        prontuario: '',
        date: new Date().toLocaleDateString('pt-BR'),
        isDemo: false,
      });
    } else {
      // User entered a new patient's name and wants a fresh consultation for them
      onResetNewPatient({
        name: trimmedName,
        age: parseInt(age, 10) || 0,
        prontuario: trimmedProntuario,
        date: new Date().toLocaleDateString('pt-BR'),
        isDemo: false,
      });
    }
    setIsOpenModal(false);
  };

  const handleTriggerLoadDemo = () => {
    onLoadDemoPatient();
    setIsOpenModal(false);
  };

  const handleSelectTool = (type: 'scale' | 'calc', id: string) => {
    setSearchQuery('');
    setIsSearchFocused(false);
    if (type === 'scale') {
      if (onSelectScale) onSelectScale(id);
      else onNavigate?.('scales');
    } else {
      const calc=clinicalCalculators.find(item=>item.id===id);
      if (calc) onNavigate?.('calculators',{calcTab:calc.id});
    }
  };

  return (
    <header className="nx-top bg-white text-slate-800 border-b border-slate-200/80 sticky top-0 z-30 shadow-2xs w-full shrink-0">
      {/* Top Main Navigation Bar */}
      <div className="nx-top-row w-full max-w-[1600px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
        <button type="button" className="nx-mode" onClick={switchMode} aria-pressed={dark}
          title={dark?'Ativar modo claro':'Ativar modo escuro'} aria-label={dark?'Ativar modo claro':'Ativar modo escuro'}>
          {dark?<Sun size={20}/>:<Moon size={20}/>}
        </button>
        <NexusLogo
          variant="full"
          size="lg"
          theme={dark?'dark':'light'}
          showBadge={false}
          onClick={() => onNavigate && onNavigate('dashboard')}
        />

        <button type="button" ref={triggerRef} className="nx-lookup md:hidden" aria-label="Abrir busca"
          onClick={()=>isSearchFocused?closeSearch():showSearch()} aria-expanded={isSearchFocused}>
          {isSearchFocused?<X size={20}/>:<Search size={20}/>}
        </button>
        <div ref={searchRef} className={'nx-search relative flex-1 max-w-md '+(isSearchFocused?'is-open':'')}
          onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget!==triggerRef.current) setIsSearchFocused(false)}}>
          <div className="relative">
            <Search size={17} className="absolute top-1/2 -translate-y-1/2 left-3 text-slate-500"/>
            <input ref={inputRef} type="text" autoComplete="off" spellCheck={false} value={searchQuery}
              aria-label="Buscar no Nexus" placeholder="Buscar no Nexus"
              onChange={e=>setSearchQuery(e.target.value)} onFocus={()=>setIsSearchFocused(true)}
              onClick={()=>setIsSearchFocused(true)}
              onKeyDown={e=>{if(e.key==='Enter'&&isSearchFocused&&!e.nativeEvent.isComposing) {
                e.preventDefault();searchRef.current?.querySelector<HTMLElement>('.nx-matches a,.nx-matches button')?.click();
              }}}
              className="w-full bg-slate-50 text-slate-800 placeholder-slate-500 pl-10 pr-10 py-2 rounded-xl border border-slate-200 focus:border-teal-700"/>
            {searchQuery?<button type="button" aria-label="Limpar busca" onClick={()=>{setSearchQuery('');showSearch()}}
              className="absolute top-1/2 -translate-y-1/2 right-3"><X size={17}/></button>
              :<kbd className="hidden lg:block absolute top-1/2 -translate-y-1/2 right-3 text-slate-500 text-xs pointer-events-none">Ctrl + K</kbd>}
          </div>
          {isSearchFocused&&<div className="nx-matches" role="region" aria-label="Resultados de busca">
            {!showEditorial&&!filteredGuides.length&&!clinicalCalculators.length&&!filteredScales.length&&<p role="status" className="p-4">Nenhum resultado. Tente o nome de um guia, escala ou calculadora.</p>}
            {filteredGuides.length>0&&<h3>Guias clínicos</h3>}
            {filteredGuides.map(g=><button type="button" key={g.id} onClick={()=>{closeSearch();onNavigate?.(g.id)}}>
              <img width="48" height="34" alt="" src={'/assets/'+g.image+'.webp'}/><span>{g.title}<small>{g.note}</small></span>
            </button>)}
            {showEditorial&&<a href="/editorial/" target="_blank" rel="noopener noreferrer">Editorial ↗<small>Artigos e revisões clínicas</small></a>}
            {clinicalCalculators.length>0&&<h3>Calculadoras</h3>}
            {clinicalCalculators.map(c=><button type="button" key={c.id} onClick={()=>handleSelectTool('calc',c.id)}>
              <Calculator size={17}/><span>{c.title}</span></button>)}
            {filteredScales.length>0&&<h3>Instrumentos</h3>}
            {filteredScales.map(s=><button key={s.id} type="button" onClick={()=>handleSelectTool('scale',s.id)}>
              <ClipboardList size={17}/><span>{s.acronym}<small>{s.title}</small></span></button>)}
          </div>}
        </div>

        {/* Right Section: Patient Card & Utility Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Patient Context Pill with Silent Cloud Status */}
          <button
            type="button"
            onClick={() => setIsOpenModal(true)}
            aria-label="Gerenciar consulta" className="nx-patient bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 rounded-lg px-3 py-1.5 flex items-center gap-2.5 transition-colors text-left cursor-pointer min-h-[38px]"
            title={
              patient.prontuario
                ? `Prontuário: ${patient.prontuario} ${cloudSynced ? '(Sincronizado na Nuvem)' : isSyncingCloud ? '(Sincronizando...)' : ''}`
                : 'Gerenciar sessão'
            }
          >
            <div className="text-left min-w-0">
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${patient.name ? 'bg-emerald-500' : 'bg-amber-500'} shrink-0`} />
                <span className="tabular-nums text-xs tracking-wide text-slate-400 font-medium truncate">
                  {patient.name ? (patient.isDemo ? 'Demonstração' : 'Ativo') : 'Paciente'}
                </span>
                {!publicWeb && patient.prontuario && !patient.isDemo && (
                  <span className="flex items-center text-xs tabular-nums text-slate-400 ml-1">
                    {isSyncingCloud ? (
                      <Loader2 className="w-2.5 h-2.5 text-teal-600 animate-spin" />
                    ) : cloudSynced ? (
                      <span className="inline-flex items-center text-teal-700" title="Histórico longitudinal sincronizado">
                        <Cloud className="w-2.5 h-2.5 text-teal-600 mr-0.5" />
                        <Check className="w-2 h-2 text-teal-600" />
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-slate-400" title="Prontuário vinculado">
                        <Cloud className="w-2.5 h-2.5" />
                      </span>
                    )}
                  </span>
                )}
              </div>
              <span className="font-sans font-medium text-xs text-slate-800 block truncate max-w-[110px] sm:max-w-[170px]">
                {patient.name ? `${patient.name} ${patient.age ? `(${patient.age}a)` : ''}` : 'Gerenciar'}
              </span>
            </div>

            <div className="text-xs text-slate-400 hover:text-slate-700 flex items-center gap-1 transition-colors pl-1 shrink-0">
              <Edit3 className="w-3 h-3" />
            </div>
          </button>
        </div>
      </div>

      {/* Patient Edit / New Consultation Modal */}
      {isOpenModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div role="dialog" aria-modal="true" aria-label="Gerenciar consulta" className="max-h-[92dvh] overflow-y-auto bg-white border border-slate-200 rounded-xl p-6 w-full max-w-md shadow-xl text-slate-900 space-y-5 animate-in fade-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="bg-teal-50 p-2 rounded-lg text-teal-700">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-sans font-semibold text-base text-slate-900">
                    {publicWeb?'Sessão de consulta':'Identificação do paciente'}
                  </h3>
                  <p className="font-sans text-xs text-slate-500">
                    {publicWeb?'Os dados da consulta ficam apenas nesta aba. Recarregar limpa o rascunho.':'Gerencie a sessão de atendimento clínico'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpenModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateOnly} className="space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700">
                  {publicWeb?'Apelido da sessão':'Nome completo'}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="off" placeholder={publicWeb?"Ex. Consulta A":"Nome completo"}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:bg-white focus:border-teal-700 focus:outline-none"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    Idade (anos):
                  </label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="38"
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:bg-white focus:border-teal-700 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    {publicWeb?'Código local opcional':'Prontuário ou Cartão SUS'}
                  </label>
                  <input
                    type="text"
                    value={prontuario}
                    onChange={(e) => setProntuario(e.target.value)}
                    autoComplete="off" placeholder={publicWeb?"Ex. A01":"482019-2"}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-800 font-medium focus:bg-white focus:border-teal-700 focus:outline-none"
                  />
                  <p className="text-xs text-slate-400">
                    {publicWeb ? 'Evite nome, CPF, CNS e número de prontuário.' : 'Ao informar o prontuário, o histórico longitudinal de escalas é resgatado e sincronizado automaticamente.'}
                  </p>
                </div>
              </div>

              {(name || age || prontuario) && (
                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setName('');
                      setAge('');
                      setProntuario('');
                    }}
                    className="text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  >
                    Limpar campos digitados
                  </button>
                </div>
              )}

              <div className="pt-2 flex flex-col gap-2 border-t border-slate-100">
                <button
                  type="submit"
                  className="w-full py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-sans font-medium rounded-lg text-xs flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Salvar Alterações de Cadastro</span>
                </button>

                <button
                  type="button"
                  onClick={handleStartNewConsultation}
                  className="w-full py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-sans font-medium rounded-lg text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  title="Limpar todos os dados clínicos e iniciar nova sessão de atendimento"
                >
                  <UserPlus className="w-3.5 h-3.5 text-slate-500" />
                  <span>Limpar e Iniciar Novo Paciente</span>
                </button>

                <div className="pt-1 flex items-center justify-between border-t border-slate-100">
                  <span className="text-xs text-slate-400 font-sans">Simulação didática:</span>
                  <button
                    type="button"
                    onClick={handleTriggerLoadDemo}
                    className="py-1 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded text-xs tabular-nums font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
                    title="Preencher com caso clínico fictício demonstrativo"
                  >
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    <span>Carregar Paciente Teste</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
