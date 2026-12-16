import React, { useLayoutEffect, useRef, useState } from 'react';
import { Check, History, Plus, Stethoscope } from 'lucide-react';
import { heroThemes } from '../data/heroThemes';

interface HeroProps {
  hasDraft: boolean;
  patientName?: string;
  onResume: () => void;
  onStart: () => void;
}

export function ConsultationHero({ hasDraft, patientName, onResume, onStart }: HeroProps) {
  const [theme, setTheme] = useState<(typeof heroThemes)[number]>(() =>
    heroThemes.find(item => typeof document !== 'undefined' &&
      item.id === document.documentElement.dataset.nxHero) ?? heroThemes[0]);
  const [chosen, setChosen] = useState(theme);
  const art = useRef<HTMLDivElement>(null);
  const pending = useRef(0);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.nxHero = theme.id;
    root.style.setProperty('--nx-hero-accent', theme.accent);
    root.style.setProperty('--nx-hero-surface', theme.surface);
  }, [theme]);

  async function select(next: typeof theme) {
    setChosen(next);
    const token = ++pending.current;
    const layer = art.current?.querySelector<HTMLImageElement>('[data-color="' + next.id + '"]');
    // A escolha mais recente prevalece mesmo quando a rede entrega imagens fora de ordem.
    if (layer) {
      try { await layer.decode(); } catch { if (pending.current === token) setChosen(theme); return; }
    }
    if (pending.current === token) setTheme(next);
  }

  const emphasis = theme.title.indexOf('saúde mental');
  return (
    <section className="nx-hero" aria-label="Consulta em saúde mental">
      <div className="nx-copy">
        <div className="nx-caption"><Stethoscope size={17} aria-hidden="true"/>Atenção primária</div>
        <h1>{emphasis < 0 ? theme.title : <>{theme.title.slice(0, emphasis)}<em>{theme.title.slice(emphasis)}</em></>}</h1>
        <p>{theme.subtitle}</p>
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
        <img className="nx-illustration" src="/assets/consulta.webp"
          srcSet="/assets/consulta-compacta.webp 1140w, /assets/consulta.webp 2021w"
          sizes="(max-width: 760px) 135vw, (max-width: 1450px) 78vw, 1152px"
          alt="" width="2021" height="778" fetchPriority="high"/>
        <div className="nx-pigment" ref={art}>
          {heroThemes.map(item => <img key={item.id} src={item.art} loading="eager" alt=""
            data-color={item.id} data-visible={theme.id===item.id} width="2021" height="778"/>)}
        </div>
      </div>
      <fieldset className="nx-swatches">
        <legend className="sr-only">Cor da ilustração</legend>
        <span aria-hidden="true" className="nx-color-name">{theme.name}</span>
        {heroThemes.map(item => (
          <label key={item.id} title={item.name}>
            <input type="radio" name="nx-palette" value={item.id} aria-label={item.name}
              checked={chosen.id===item.id} onChange={()=>void select(item)}/>
            <span style={{backgroundColor:item.accent}}><Check size={15} strokeWidth={3} aria-hidden="true"/></span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
