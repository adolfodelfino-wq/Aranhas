import React from 'react';
import { NavView, PatientSession, SoapState, ScaleResult } from '../types';
import { CalculatorTabId } from '../utils/navigation';
import {
  ClipboardList,
  Calculator,
  FileText,
  TrendingUp,
  BookOpenCheck,
} from 'lucide-react';
import { ConsultationHero } from './ConsultationHero';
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
      detail: 'Exame do estado mental e registro clínico' },
    { name: 'Calculadoras', icon: Calculator, color: 'bg-sky-50 text-sky-800', open: () => onNavigate('calculators'),
      detail: 'Psicofármacos, função renal e risco cardiovascular' },
    { name: 'Evolução', icon: TrendingUp, color: 'bg-amber-50 text-amber-800',
      open: () => onNavigate('scales', { scaleId: 'phq-9' }), detail: 'Resultados do PHQ-9 ao longo do tempo' },
  ];

  return (
    <div className="nx-home mx-auto max-w-6xl text-slate-800">
      <ConsultationHero hasDraft={hasDraft} patientName={publicWeb ? undefined : patient.name}
        onStart={start} onResume={()=>onNavigate('soap')}/>

      <div className="nx-workspace">
        <section>
          <h2>Ferramentas da consulta</h2>
          <div className="nx-tools">
            {tools.map(({name,icon:Icon,color,open,detail})=>(
              <button key={name} type="button" onClick={open} className="nx-tool">
                <span className={'p-2.5 rounded-xl shrink-0 '+color}><Icon size={23} strokeWidth={1.8}/></span>
                <span><strong>{name}</strong><span className="nx-description">{detail}</span></span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2>Guia clínico</h2>
          <button className="nx-guide" type="button" onClick={()=>onNavigate('bipolar')}>
            <img src="/assets/mente.webp" srcSet="/assets/mente-compacta.webp 760w, /assets/mente.webp 1774w"
              sizes="(max-width: 760px) 95vw, (max-width: 1100px) 45vw, 410px" alt="" width="1774" height="887"/>
            <span className="block px-5 py-4">
              <strong>Transtorno bipolar em adultos</strong>
              <span className="nx-description">Fases clínicas, titulação, exames e sinais de alerta.</span>
              <span className="mt-3 inline-flex items-center gap-2 text-teal-800 text-sm font-semibold"><BookOpenCheck size={17}/>Consultar guia</span>
            </span>
          </button>
        </section>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-200 text-sm font-semibold text-teal-800">
        <a href="/ancora/" className="hover:underline underline-offset-4">Instituto Âncora · Seguimento</a>
        {onOpenAboutWithTab && <button type="button" className="cursor-pointer hover:underline" onClick={()=>onOpenAboutWithTab('evidencias')}>Base de evidências</button>}
      </div>
    </div>
  );
};
