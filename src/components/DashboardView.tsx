import React from 'react';
import { NavView, PatientSession, SoapState, ScaleResult } from '../types';
import { CalculatorTabId } from '../utils/navigation';
import {
  Plus,
  BookOpen,
  ClipboardList,
  Calculator,
  FileText,
  TrendingUp,
  Stethoscope,
} from 'lucide-react';
import { publicWeb } from '../utils/publicWeb';
import { AboutModalTab } from './AboutModal';

interface DashboardViewProps {
  patient: PatientSession;
  soapState: SoapState;
  onNavigate: (view: NavView, options?: { scaleId?: string; calcTab?: CalculatorTabId }) => void;
  onSelectScale?: (scaleId: string) => void;
  onSelectCalculator?: (calcTab: CalculatorTabId) => void;
  onStartNewConsultation?: () => void;
  scaleHistory?: ScaleResult[];
  onOpenEducationSuggestions?: () => void;
  onOpenAboutWithTab?: (tab: AboutModalTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  patient,
  soapState,
  onNavigate,
  onSelectScale,
  onStartNewConsultation,
  scaleHistory = [],
  onOpenAboutWithTab,
}) => {
  const hasDraft = Boolean(patient.name || patient.prontuario || scaleHistory.length ||
    [soapState.subjective, soapState.objective, soapState.assessment, soapState.plan].some(s => s?.trim()));
  const start = () => {
    if (hasDraft && !window.confirm('Iniciar outra consulta e limpar o rascunho atual?')) return;
    if (onStartNewConsultation) onStartNewConsultation();
    else onNavigate('soap');
  };
  const tools = [
    { name: 'Instrumentos', icon: ClipboardList, color: 'bg-teal-50 text-teal-800', open: () => onNavigate('scales'),
      detail: 'PHQ-9, GAD-7 e outras escalas' },
    { name: 'EEM e SOAP', icon: FileText, color: 'bg-indigo-50 text-indigo-800', open: () => onNavigate('soap'),
      detail: 'Exame mental e registro clínico' },
    { name: 'Calculadoras', icon: Calculator, color: 'bg-sky-50 text-sky-800', open: () => onNavigate('calculators'),
      detail: 'Psicofármacos, função renal e risco cardiovascular' },
    { name: 'Evolução', icon: TrendingUp, color: 'bg-amber-50 text-amber-800',
      open: () => onNavigate('scales', { scaleId: 'phq-9' }), detail: 'Acompanhar resultados do PHQ-9' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 text-slate-800">
      <section className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] overflow-hidden bg-[#e7f5f0] border border-teal-900/10 rounded-2xl">
        <div className="px-5 py-6 sm:px-8 sm:py-8 self-center space-y-4">
          <p className="flex items-center gap-2 text-teal-800 font-semibold text-sm">
            <Stethoscope size={18} aria-hidden="true"/> Atenção Primária à Saúde
          </p>
          <h1 className="text-3xl sm:text-4xl xl:text-[2.65rem] tracking-tight leading-[1.06] font-semibold text-slate-900">
            Consulta em saúde mental
          </h1>
          <p className="text-base leading-relaxed text-slate-700 max-w-md">
            Aplique escalas, revise o exame do estado mental e organize o plano de cuidado.
          </p>
          <div className="flex gap-2 items-center flex-wrap">
            {hasDraft && <button type="button" onClick={()=>onNavigate('soap')}
              className="px-4 py-3 rounded-lg font-semibold text-white bg-teal-700 hover:bg-teal-800 cursor-pointer">
              Retomar consulta
            </button>}
            <button type="button" onClick={start}
              className={'inline-flex items-center gap-2 px-4 py-3 rounded-lg font-semibold cursor-pointer ' +
                (hasDraft ? 'bg-white text-teal-800 hover:bg-teal-50' : 'text-white bg-teal-700 hover:bg-teal-800')}>
              <Plus size={18}/>Iniciar nova consulta
            </button>
          </div>
          {!publicWeb && patient.name && <p className="text-sm text-slate-700 break-words">Em atendimento · {patient.name}</p>}
        </div>
        <img src="/assets/consulta.webp" alt="" width="1200" height="800" fetchPriority="high"
          className="w-full object-cover object-[center_30%] h-44 sm:h-64 lg:h-full lg:min-h-72 lg:max-h-[24rem]"/>
      </section>

      <section className="grid xl:grid-cols-[1.45fr_1fr] gap-5 items-stretch">
        <div>
          <h2 className="text-lg font-semibold tracking-tight mb-3">Ferramentas da consulta</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tools.map(({name,icon:Icon,color,open,detail})=>(
              <button type="button" key={name} onClick={open}
                className="flex gap-3 p-4 items-start border border-slate-200 rounded-xl shadow-xs bg-white text-left hover:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-700 transition-colors cursor-pointer">
                <span className={'rounded-xl p-2.5 shrink-0 '+color}><Icon size={21} strokeWidth={1.8}/></span>
                <span><span className="block font-semibold">{name}</span>
                  <span className="block text-sm text-slate-600 mt-1 leading-snug">{detail}</span></span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col">
          <h2 className="text-lg font-semibold tracking-tight mb-3">Guia clínico</h2>
          <button type="button" onClick={()=>onNavigate('bipolar')}
            className="flex-1 text-left bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden hover:border-teal-600 focus-visible:ring-2 focus-visible:ring-teal-700 transition-colors cursor-pointer">
            <img src="/assets/horizonte.webp" width="1080" height="540" alt="" className="w-full h-28 object-cover object-[center_33%]"/>
            <span className="block px-5 py-4">
              <span className="flex items-center gap-2 text-teal-800 text-lg font-semibold">
                <BookOpen size={19}/> Transtorno bipolar em adultos
              </span>
              <span className="block text-slate-600 text-sm mt-1">Condutas por fase, doses, monitorização e sinais de alerta.</span>
            </span>
          </button>
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-t border-slate-200 text-sm font-semibold text-teal-800">
        <a href="/ancora/" className="underline underline-offset-4">Instituto Âncora · Seguimento</a>
        {onOpenAboutWithTab && <button type="button" className="cursor-pointer hover:underline" onClick={()=>onOpenAboutWithTab('evidencias')}>Base de evidências</button>}
      </div>
    </div>
  );
};
