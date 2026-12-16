import { guides } from '../data/guides';
import React from 'react';
import { NavView, PatientSession, SoapState, ScaleResult } from '../types';
import { CalculatorTabId } from '../utils/navigation';
import {
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  Calculator,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { ConsultationHero } from './ConsultationHero';
import { publicWeb } from '../utils/publicWeb';
import { AboutModalTab } from './AboutModal';

interface DashboardViewProps {
  patient: PatientSession;
  soapState: SoapState;
  onNavigate: (view: NavView, options?: { charts?: boolean; scaleId?: string; calcTab?: CalculatorTabId }) => void;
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
      detail: '21 escalas e roteiros de avaliação' },
    { name: 'EEM e SOAP', icon: FileText, color: 'bg-indigo-50 text-indigo-800', open: () => onNavigate('soap'),
      detail: 'Exame do estado mental e registro clínico' },
    { name: 'Calculadoras', icon: Calculator, color: 'bg-sky-50 text-sky-800', open: () => onNavigate('calculators'),
      detail: 'Psicofármacos, função renal e risco cardiovascular' },
    { name: 'Evolução', icon: TrendingUp, color: 'bg-amber-50 text-amber-800',
      open: () => onNavigate('scales', { scaleId: 'phq-9',charts:true }), detail: 'Resultados do PHQ-9 ao longo do tempo' },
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
                <span><strong>{name}</strong><span className="nx-description">{detail}</span></span><ArrowUpRight className="nx-open" size={18} aria-hidden="true"/>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2>Guias clínicos</h2>
          <div className="nx-catalog">
            {guides.map(g=><button type="button" className="nx-volume" key={g.id} onClick={()=>onNavigate(g.id)}>
              <img alt="" src={'/assets/'+g.image+'.webp'} width="128" height="76"/>
              <span><strong>{g.title}</strong><span className="nx-description">{g.note}</span></span><ArrowUpRight className="nx-open" size={18} aria-hidden="true"/>
            </button>)}
          </div>
        </section>
      </div>
      <a className="nx-editor" href="/editorial/" target="_blank" rel="noopener noreferrer">
        <BookOpen size={25} aria-hidden="true"/>
        <span><strong>Editorial</strong><span className="nx-description">Artigos comentados, revisões clínicas e atualizações em saúde mental</span></span>
        <ArrowUpRight size={20} aria-hidden="true"/>
      </a>
    </div>
  );
};
