import {comorbidityRows} from '../data/comorbidityRows';
import React, { useState } from 'react';
import { AlertTriangle, BookOpen, Download, Search, ClipboardPlus, X } from 'lucide-react';
import { alerts, comorbidities, drugs, monitor, phases, sources } from '../data/bipolarGuide';
import type { Paragraph, Sheet } from '../data/bipolarGuide';

const tabs = ['Fase clínica', 'Doses e titulação', 'Monitorização', 'Comorbidades', 'Fontes'] as const;
type Tab = (typeof tabs)[number];
const sheets: Partial<Record<Tab, Sheet[]>> = {
  'Doses e titulação': drugs,
  'Monitorização': monitor,
  'Comorbidades': comorbidities,
};
const norm = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function filterSheets(items: Sheet[], query: string) {
  return items.filter(item => norm([item.title, item.subtitle, item.aliases,
    ...(item.key ? [] : item.sections.flat())].join(' ')).includes(norm(query)));
}
const card = 'bg-white rounded-xl border border-slate-200 shadow-xs';
const action = 'inline-flex items-center justify-center gap-2 text-sm font-semibold rounded-lg px-3 py-2.5 cursor-pointer';
const secondary = action + ' border border-teal-200 text-teal-800 bg-white hover:bg-teal-50';
const primary = action + ' bg-teal-700 hover:bg-teal-800 text-white';

const matrices = [
  ['Mania e estados mistos', 'mania_mixed'],
  ['Depressão bipolar', 'bipolar_depression'],
  ['Manutenção', 'maintenance'],
] as const;

export function SafetyPanel({ phase }: { phase: string }) {
  const [drug, setDrug] = useState('');
  const selected = drugs.find(d => d.key === drug);
  const group = ['q', 'lu', 'ar', 'ris'].includes(drug) ? 'Antipsicóticos' : selected?.title;
  const sheet = monitor.find(m => m.title === group);
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
  return <details className={card + ' p-4'}>
    <summary className="cursor-pointer font-semibold text-teal-800">Segurança farmacológica · EBI-BD</summary>
    <div className="mt-3 space-y-4">
      <section className="space-y-2">
        <h3 className="font-semibold">O que monitorar no tratamento?</h3>
        <label className="block text-sm" htmlFor="tab-med">Medicamento em avaliação</label>
        <select id="tab-med" className="w-full rounded-lg border border-slate-300 bg-white p-3"
          value={drug} onChange={e => setDrug(e.target.value)}>
          <option value="">Escolha um medicamento</option>
          {drugs.map(d => <option key={d.key} value={d.key}>{d.title}</option>)}
        </select>
        {sheet && selected && <div className="space-y-3 text-sm" aria-live="polite">
          <h4 className="font-semibold">{sheet.title} · {sheet.subtitle}</h4>
          {selected.warning && selected.warning !== sheet.warning &&
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900">{selected.warning}</p>}
          <Notes item={sheet}/>
        </div>}
      </section>
      <section className="space-y-3 border-t border-slate-200 pt-3">
        <h3 className="font-semibold">Comparar benefícios e efeitos adversos por fase</h3>
        <p className="text-sm">Na matriz da EBI-BD, confira a fase e a população adulta. Selecione uma célula para ver o comparador e a certeza da evidência.</p>
        <div className="flex flex-wrap gap-2">
          {matrices.map(([name, key]) =>
            <a key={key} className={secondary} {...external}
              href={'https://u-reach.org/ebibd/dashboard?age_group=' + key}>{name} ↗</a>)}
        </div>
        {phase === 'Hipomania' && <p className="text-sm text-amber-900 bg-amber-50 p-2 rounded-lg">A EBI-BD não apresenta matriz própria para hipomania. Evite extrapolar os resultados de mania.</p>}
        <p className="text-sm">Para discutir prioridades com o paciente, use a <a {...external} className="underline text-teal-800" href="https://u-reach.org/ebibd/ranking">comparação por preferências ↗</a>. O resultado resume médias de grupos. Avalie à parte as interações, contraindicações e condições clínicas individuais.</p>
        <p className="text-sm text-slate-600">Os links abrem a plataforma externa em inglês, sem enviar dados do prontuário. <a {...external} className="underline" href="https://www.bmj.com/content/394/bmj-2026-100216">Revisão U-REACH no BMJ ↗</a></p>
      </section>
    </div>
  </details>;
}

function References({ ids }: { ids: string[] }) {
  return <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-200 pt-3 text-sm">
    {ids.map(id => <a key={id} href={sources[id][2]} target="_blank" rel="noopener noreferrer"
      className="text-teal-800 underline underline-offset-4">{sources[id][0]}</a>)}
  </div>;
}

function Titration() {
  const rows = [
    ['1 e 2', '25', '25 em dias alternados', '50'],
    ['3 e 4', '50', '25', '100'],
    ['5', '100', '50', '200'],
    ['6', '200', '100', '300'],
    ['7 em diante', '200', '100', 'Até 400'],
  ];
  return <div className="overflow-auto rounded-lg border border-slate-200">
    <table className="w-full text-sm text-left tabular-nums">
      <caption className="text-left font-semibold p-3 bg-teal-50 text-teal-900">Lamotrigina em mg/dia, salvo indicação em contrário</caption>
      <thead className="bg-slate-100"><tr>{['Semana', 'Sem ambos', 'Com valproato', 'Com indutor*'].map(h =>
        <th scope="col" key={h} className="px-2 py-3">{h}</th>)}</tr></thead>
      <tbody>{rows.map(([week,...values]) => <tr key={week} className="border-t border-slate-200">
        <th scope="row" className="p-2">{week}</th>{values.map((v,i) => <td key={i} className="p-2">{v}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

function Sections({ rows }: { rows: Paragraph[] }) {
  return <>{rows.map(([heading, body]) => heading === 'tabela' ? <Titration key={heading} /> :
    <section key={heading}><h3 className="font-semibold mb-1">{heading}</h3>
      <p className="leading-relaxed text-slate-700">{body}</p></section>)}</>;
}

function Notes({ item }: { item: Sheet }) {
  return <>
    <Sections rows={item.sections}/>
    {item.warning && <p className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-900">{item.warning}</p>}
    <References ids={item.refs}/>
  </>;
}

interface Props {
  onPlan: (text: string, title: string) => void;
}
export default function BipolarGuide({ onPlan }: Props) {
  const [tab, setTab] = useState<Tab>('Fase clínica');
  const [selected, setSelected] = useState(0);
  const [query, setQuery] = useState('');
  const [risk, setRisk] = useState(false);
  const [draft, setDraft] = useState('');
  const [review, setReview] = useState(false);
  const [editing, setEditing] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
  const phase = phases[selected];
  const matches = filterSheets(sheets[tab] ?? [], query);
  const changeTab = (next: Tab) => { setTab(next); setQuery(''); };
  const showDrug = (id: string) => {
    const item = drugs.find(d => d.key === id);
    if (item) {
      setSheet(item);
      dialog.current?.showModal();
      if (dialog.current) dialog.current.scrollTop = 0;
    }
  };
  return <div className="max-w-5xl mx-auto space-y-4 text-slate-800">
    <header className="nx-banner"><div><span>Guia clínico · Adultos</span><h1>Transtorno bipolar</h1><p>Fases clínicas, doses e acompanhamento</p></div><img src="/assets/mente.webp" alt=""/></header>
    <div className="flex gap-2 flex-wrap">
        <a className={secondary} download="Fluxograma-TB-adultos.pdf" href="/Fluxograma-TB-adultos.pdf"><Download size={17}/> Baixar PDF</a>
        <a className={secondary} target="_blank" rel="noopener noreferrer" href="/Fluxograma-TB-adultos.pdf">Abrir fluxograma</a>
        <a className={secondary} download="Fluxograma-TB-adultos.png" href="/Fluxograma-TB-adultos.png">Baixar PNG</a>
        <button type="button" className={primary} aria-expanded={editing} onClick={() => setEditing(!editing)}>
          <ClipboardPlus size={17}/> Plano SOAP</button>
      </div>
    <div className="border border-red-500 bg-red-50 rounded-xl text-red-900 p-4">
      <button type="button" aria-expanded={risk} onClick={() => setRisk(!risk)}
        className="flex w-full items-center gap-2 font-semibold text-left cursor-pointer">
        <AlertTriangle size={19} className="text-red-700 shrink-0"/>Risco imediato
        <span className="ml-auto text-sm underline">{risk ? 'Recolher' : 'Ver alertas'}</span>
      </button>
      <p className="mt-1">{alerts[0][1]}</p>
      {risk && <div className="mt-4 space-y-4"><Sections rows={alerts.slice(1)}/>
        <References ids={['nice','per','safe','sps','lam','dv','cb']}/></div>}
    </div>
    <SafetyPanel phase={phase.title}/>
    {editing && <section className={card + ' p-4 space-y-3'}>
      <h2 className="font-semibold">Acrescentar ao Plano da consulta</h2>
      <p className="text-sm text-slate-600">Registre apenas o que foi pactuado. A consulta ao guia não preenche diagnóstico nem prescrição.</p>
      <textarea rows={4} aria-label="Conduta definida pelo médico" placeholder="Conduta, monitorização e retorno combinados na consulta"
        className="w-full rounded-lg border border-slate-300 p-3" value={draft}
        onChange={e => { setDraft(e.target.value); setReview(false); }}/>
      <label className="flex gap-2 items-center"><input type="checkbox" checked={review} disabled={!draft.trim()}
        onChange={e => setReview(e.target.checked)}/>Revisei a conduta e confirmei a consulta atual.</label>
      <button type="button" disabled={!draft.trim() || !review} className={primary + ' disabled:opacity-50 disabled:cursor-not-allowed'}
        onClick={() => {if (review && draft.trim()) onPlan(draft.trim(), 'Plano revisado pelo médico');}}>Adicionar ao Plano e abrir SOAP</button>
    </section>}
    <nav aria-label="Seções do guia" className="flex flex-wrap gap-1 border-b border-slate-200 pb-2">
      {tabs.map(t => <button key={t} type="button" aria-pressed={tab===t} onClick={()=>changeTab(t)}
        className={action+(tab===t ? ' bg-teal-700 text-white' : ' hover:bg-slate-200 text-slate-700')}>{t}</button>)}
    </nav>
    {tab==='Fase clínica' ? <>
      <p>Reveja o diagnóstico, as causas clínicas, o uso de substâncias e medicamentos e a possibilidade de gestação.</p>
      <div className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)] items-start">
        <div className="grid grid-cols-2 lg:grid-cols-1 gap-2" aria-label="Fases clínicas">
          {phases.map((p,i)=><button key={p.title} type="button" aria-pressed={i===selected} onClick={()=>setSelected(i)}
            className={'text-left p-3 cursor-pointer rounded-lg text-sm font-semibold border '+
              (i===selected?'bg-teal-50 border-teal-600 text-teal-900':'border-slate-200 hover:border-teal-500 bg-white')}>{p.title}</button>)}
        </div>
        <article className={card+' p-4 sm:p-6 space-y-4'} aria-live="polite">
          <div><p className="text-teal-800 text-sm font-semibold">{phase.subtitle}</p>
            <h2 className="text-2xl font-semibold">{phase.title}</h2></div>
          <p>{phase.intro}</p>
          <div><h3 className="text-sm font-semibold mb-2">Consultar doses</h3><div className="flex gap-2 flex-wrap">
            {phase.drugs.map(id=><button key={id} type="button" className={secondary} aria-haspopup="dialog"
              onClick={()=>showDrug(id)}>{drugs.find(d=>d.key===id)?.title}</button>)}
          </div></div>
          <Notes item={phase}/>
        </article>
      </div>
      <p className="text-sm text-slate-600">Na APS, combine com a psiquiatria a responsabilidade pelo tratamento e pelos exames. O NICE recomenda cuidado compartilhado ao iniciar lítio e orienta não iniciar valproato para TB na atenção primária. No Brasil, consulte o PCDT e a rede local.</p>
    </> : tab==='Fontes' ? <article className={card+' p-5 space-y-4'}>
      <h2 className="text-xl font-semibold flex gap-2 items-center"><BookOpen size={21}/> Fontes e critérios</h2>
      <p>Adaptação de resumo derivado do OpenEvidence. A seleção por fase segue a CANMAT/ISBD de 2018 e 2023 e o documento sobre sintomas mistos de 2021. A ordem na tela não indica superioridade.</p>
      <p>As doses foram conferidas em bulas dos EUA. As indicações podem divergir das diretrizes. A lamotrigina, por exemplo, consta na CANMAT para depressão aguda, enquanto a bula americana contempla a manutenção do TB I. As apresentações brasileiras não foram verificadas individualmente.</p>
      {Object.entries(sources).map(([id,[name,description,url]])=><div key={id} className="border-t border-slate-200 pt-3">
        <a className="font-semibold text-teal-800 underline" href={url} target="_blank" rel="noopener noreferrer">{name}</a>
        <p className="text-sm text-slate-600">{description}</p></div>)}
    </article> : <>
      {tab==='Doses e titulação' && <p>Doses orais para adultos conforme apresentações dos EUA. Confirme a bula brasileira, função renal e hepática, interações e riscos reprodutivos.</p>}
      <label className={card+' px-3 py-2.5 flex items-center gap-2 focus-within:ring-2 focus-within:ring-teal-700'}>
        <Search size={19}/><input aria-label="Buscar nesta seção" placeholder={tab==='Doses e titulação'?'Buscar medicamento':'Buscar nesta seção'}
          className="outline-none w-full min-w-0" type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label>
      {tab==='Comorbidades' ? <ComorbidityTable query={query}/> : <>{!matches.length && <p role="status">Nenhum resultado. Tente outro termo.</p>}
      {matches.map(item=><details key={tab+item.title} open={matches.length===1} className={card}>
        <summary className="p-4 font-semibold cursor-pointer">{item.title}<span className="block text-sm font-normal text-slate-600 mt-1">{item.subtitle}</span></summary>
        <div className="p-4 space-y-4 border-t border-slate-200"><Notes item={item}/></div>
      </details>)}</>}
    </>}
    <p className="text-sm text-slate-600">Uso profissional · Revisão de 16/12/2026. Confirme a bula brasileira e o protocolo local. O guia não substitui o julgamento clínico.</p>
    <dialog ref={dialog} aria-labelledby="drug-heading" className="m-auto w-[94vw] max-w-2xl max-h-[85dvh] rounded-xl bg-white text-slate-800 backdrop:bg-slate-900/60">
      <div className="sticky top-0 bg-white flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h2 id="drug-heading" className="text-xl font-semibold">{sheet?.title}</h2>
        <button type="button" className={secondary} onClick={()=>dialog.current?.close()}><X size={17}/>Fechar</button>
      </div>
      <div className="p-4 space-y-4"><p className="text-sm text-slate-600">Bula dos EUA. Confirme a apresentação brasileira e as interações antes de prescrever.</p>
        {sheet && <Notes item={sheet}/>}</div>
    </dialog>
  </div>;
}

function ComorbidityTable({query}:{query:string}) {
  const rows=comorbidityRows.filter(row=>norm(row.join(' ')).includes(norm(query)) ||
    (row[4]!==null && filterSheets([comorbidities[row[4]]],query).length));
  const heads=['Comorbidade','Preferir','Evitar / cautela','Dose e conduta prática'];
  if(!rows.length) return <p role="status">Nenhum resultado. Tente outro termo.</p>;
  return <>
    <p>Escolha o tratamento do TB conforme a fase atual. As doses abaixo se referem ao quadro de humor. Abra os detalhes de cada linha para conferir as fontes.</p>
    <div className="nx-matrix"><table><thead><tr>{heads.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(([name,first,caution,practice,i])=><tr key={name}>
        <th scope="row">{name}</th><td data-head={heads[1]}>{first}</td><td data-head={heads[2]}>{caution}</td>
        <td data-head={heads[3]}>{practice}<details><summary>Detalhes e fontes</summary>
          {i===null?<References ids={['can','c18','q','li','lam']}/>:<Notes item={comorbidities[i]}/>}</details></td>
      </tr>)}</tbody></table></div>
  </>;
}
