import React from 'react';
import { History, Plus, Stethoscope } from 'lucide-react';

interface HeroProps {
  hasDraft: boolean;
  patientName?: string;
  onResume: () => void;
  onStart: () => void;
}

export function ConsultationHero({ hasDraft, patientName, onResume, onStart }: HeroProps) {
  return (
    <section className="nx-hero" aria-label="Consulta em saúde mental">
      <div className="nx-copy">
        <div className="nx-caption"><Stethoscope size={17} aria-hidden="true"/>Atenção primária</div>
        <h1>Consulta em <em>saúde mental</em></h1>
        <p>Da avaliação inicial ao plano de cuidado, com escalas e registro clínico no mesmo lugar.</p>
        <div className="flex flex-wrap gap-2">
          {hasDraft && <button type="button" onClick={onResume} className="nx-start">
            <History size={18}/>Retomar consulta
          </button>}
          <button type="button" onClick={onStart} className={hasDraft?'nx-new':'nx-start'}>
            <Plus size={18}/>{hasDraft?'Nova consulta':'Iniciar nova consulta'}
          </button>
        </div>
        {patientName && <p className="break-words">Em atendimento · {patientName}</p>}
      </div>
      <div className="nx-scene" aria-hidden="true">
        <img className="nx-illustration" src="/assets/nexus-vale.webp"
          srcSet="/assets/nexus-vale-mobile.webp 1140w, /assets/nexus-vale.webp 2021w"
          sizes="(max-width: 760px) 170vw, (max-width: 1450px) 78vw, 1152px"
          alt="" width="2021" height="778" fetchPriority="high"/>
      </div>
    </section>
  );
}
