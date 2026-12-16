import React, { useState } from 'react';
import { AlertTriangle, Clipboard, CircleCheck } from 'lucide-react';
import { guides } from '../data/guides';
import { paths, therapyOptions, links } from '../data/clinicalPaths';
import type {NavView} from '../types';

interface Props {
  kind:'anxiety'|'depression'|'therapy';
  go:(view:NavView,options?:{scaleId?:string})=>void;
  onPlan:(note:string,title:string)=>void;
}
function Sources({ids}:{ids:string[]}) {
  return <div className="nx-sources">{ids.map(id=><a key={id} href={links[id][1]} target="_blank" rel="noopener noreferrer">{links[id][0]}</a>)}</div>;
}
const urgent = 'Risco iminente de suicídio ou agressão, catatonia, intoxicação grave ou incapacidade de autocuidado exigem avaliação de emergência. Garanta acompanhamento até a transferência.';
const problems = [...new Set(therapyOptions.map(item=>item[0]))];

function Referral({onPlan}:Pick<Props,'onPlan'>) {
  const [text,setText]=useState('');
  const [approved,setApproved]=useState(false);
  const [feedback,setFeedback]=useState('');
  const ready = approved && !!text.trim();
  return <div className="nx-paper space-y-3">
    <label className="block font-semibold" htmlFor="plan-text">Texto para o Plano</label>
    <textarea id="plan-text" rows={3} placeholder="Registre a conduta pactuada e o seguimento." value={text} onChange={e=>{setText(e.target.value);setApproved(false);setFeedback('')}}/>
    <label className="flex items-center gap-2"><input type="checkbox" checked={approved} disabled={!text.trim()} onChange={e=>setApproved(e.target.checked)}/>Revisei o texto e a consulta atual.</label>
    <div className="flex gap-2 flex-wrap">
      <button type="button" className="nx-action" disabled={!ready} onClick={()=>onPlan(text.trim(),'Plano revisado')}>Acrescentar ao Plano SOAP</button>
      <button type="button" className="nx-secondary" disabled={!ready} onClick={async()=>{try{await navigator.clipboard.writeText(text.trim());setFeedback('Copiado.')}catch{setFeedback('Selecione o texto no campo para copiar.')}}}><Clipboard size={16}/>Copiar</button>
      <span role="status">{feedback}</span>
    </div>
  </div>;
}

function Therapy({onPlan}:Pick<Props,'onPlan'>) {
  const [risk,setRisk]=useState('');
  const [condition,setCondition]=useState('');
  const [goal,setGoal]=useState('');
  const [preference,setPreference]=useState('');
  const [draft,setDraft]=useState('');
  const [review,setReview]=useState(false);
  const [copied,setCopied]=useState('');
  const options=therapyOptions.filter(o=>o[0]===condition);
  const match=options.find(o=>o[1]===goal);
  const clear=()=>{setDraft('');setReview(false);setCopied('')};
  const ready=review && !!draft.trim();
  return <>
    <section className="nx-paper space-y-3">
      <h2>Há condições para um encaminhamento ambulatorial?</h2>
      <p>Confira a segurança atual, a estabilidade clínica e a possibilidade de participação antes de escolher a abordagem.</p>
      <div className="nx-choices">{[['yes','Sim, após avaliação'],['unknown','Ainda preciso avaliar'],['urgent','Há risco imediato']].map(([key,title])=>
        <button key={key} type="button" aria-pressed={key===risk} onClick={()=>{if(risk!==key){setRisk(key);setCondition('');setGoal('');setPreference('');clear()}}}>{title}</button>)}</div>
      {risk==='urgent' && <p role="alert" className="nx-alert">{urgent} O encaminhamento eletivo deve aguardar estabilização.</p>}
      {risk==='unknown' && <p className="nx-caution">Avalie diretamente risco de autoagressão, psicose, mania, abstinência, comprometimento físico, rede de apoio e segurança no domicílio. Se houver sinais de gravidade, organize avaliação urgente.</p>}
    </section>
    {risk==='yes' && <div className="nx-decision">
      <section className="nx-paper nx-inputs">
        <label>Quadro ou motivo do encaminhamento
          <select value={condition} onChange={e=>{setCondition(e.target.value);setGoal('');setPreference('');clear()}}><option value="">Selecione o quadro</option>
            {problems.map(p=><option key={p}>{p}</option>)}</select></label>
        {condition==='Transtorno bipolar' && <p className="nx-caution">Em mania ou quadro misto agudo, priorize avaliação psiquiátrica. As opções abaixo pressupõem estabilidade para o trabalho ambulatorial.</p>}
        <fieldset disabled={!condition}><legend>Qual é o foco atual?</legend>
          {options.map(o=><label key={o[1]} className="nx-option"><input type="radio" name="target" checked={goal===o[1]} onChange={()=>{setGoal(o[1]);clear()}}/>{o[1]}</label>)}
          {!condition && <p>As situações aparecem depois da escolha do quadro.</p>}
        </fieldset>
        <label>Preferência ou condição de acesso
          <select value={preference} onChange={e=>{setPreference(e.target.value);clear()}}>
            <option value="">A combinar com a pessoa</option>
            <option>Atendimento individual</option><option>Grupo</option><option>Participação da família</option><option>Dificuldade de acesso ao especialista</option>
          </select>
        </label>
      </section>
      <section className="nx-paper nx-result" aria-live="polite">
        {!match ? <><h2>Escolha compartilhada</h2><p>Selecione o quadro e o foco para comparar a indicação com a preferência, as experiências anteriores e a oferta da rede.</p></> :
        <><div className="nx-caption"><CircleCheck size={17}/> Opção a discutir</div><h2>{match[2]}</h2><p>{match[3]}</p>
          {preference && <p className="nx-caution">{preference==='Grupo'?'Confira se há protocolo em grupo para esse quadro. Ansiedade social e alguns tratamentos de trauma têm preferência por formato individual.':preference==='Participação da família'?'Confirme o consentimento e a segurança da participação familiar. Combine o que pode ser compartilhado.':preference==='Atendimento individual'?'Confira a experiência do profissional com a abordagem e combine metas para o acompanhamento individual.':'Articule com a equipe da APS, eMulti ou serviço especializado. Combine um retorno enquanto aguarda o acesso.'}</p>}
          <Sources ids={match[4].split(' ')}/>
          {!draft && <button type="button" className="nx-action" onClick={()=>setDraft('Solicito avaliação para psicoterapia. Motivo do encaminhamento: '+condition+'. Foco a trabalhar: '+goal+'. Sugiro discutir '+match[2]+', conforme avaliação do profissional e preferência da pessoa.'+(preference?' Considerar: '+preference+'.':''))}>Preparar encaminhamento</button>}
        </>}
      </section>
    </div>}
    {!!draft && risk==='yes' && <section className="nx-paper space-y-3">
      <label htmlFor="referral" className="font-semibold">Encaminhamento para revisão</label>
      <textarea id="referral" rows={5} value={draft} onChange={e=>{setDraft(e.target.value);setReview(false);setCopied('')}}/>
      <label className="flex gap-2"><input type="checkbox" checked={review} onChange={e=>setReview(e.target.checked)}/>Conferi o texto, a indicação e a consulta atual.</label>
      <div className="flex flex-wrap gap-3"><button type="button" className="nx-action" disabled={!ready} onClick={async()=>{try{await navigator.clipboard.writeText(draft.trim());setCopied('Copiado.')}catch{setCopied('Selecione o texto para copiar.')}}}><Clipboard size={16}/>Copiar encaminhamento</button>
      <button type="button" disabled={!ready} className="nx-secondary" onClick={()=>onPlan(draft.trim(),'Psicoterapia')}>Adicionar ao Plano SOAP</button><span role="status">{copied}</span></div>
    </section>}
    <Sources ids={['safe','tb']}/>
  </>;
}
export default function ClinicalGuide({kind,go,onPlan}:Props) {
  const meta=guides.find(g=>g.id===kind)!;
  const [index,setIndex]=useState(0);
  const [editing,setEditing]=useState(false);
  const anxiety=kind==='anxiety';
  const chapters=kind==='therapy'?[]:paths[kind];
  const chapter=chapters[index];
  return <div className="nx-clinical mx-auto max-w-5xl space-y-4">
    <header className="nx-banner"><div><span>Guia clínico · Adultos</span><h1>{meta.title}</h1><p>{meta.note}</p></div><img alt="" src={'/assets/'+meta.image+'.webp'}/></header>
    {kind==='therapy'?<Therapy onPlan={onPlan}/>:<>
      <details className="nx-alert"><summary><AlertTriangle size={18}/>Quando encaminhar com urgência</summary><p>{urgent} Na suspeita de mania, psicose ou depressão grave, solicite avaliação especializada urgente.</p><Sources ids={['safe','tb','apsD']}/></details>
      <div className="flex gap-2 flex-wrap">
        <button type="button" className="nx-action" onClick={()=>go('scales',{scaleId:anxiety?'gad-7':'phq-9'})}>Aplicar {anxiety?'GAD-7':'PHQ-9'}</button>
        <button type="button" className="nx-secondary" onClick={()=>go('therapy')}>Escolher psicoterapia</button>
        <button type="button" className="nx-secondary" onClick={()=>go('bipolar')}>Suspeita de bipolaridade</button>
        <button type="button" className="nx-secondary" aria-expanded={editing} onClick={()=>setEditing(!editing)}>Plano SOAP</button>
      </div>
      {editing && <Referral onPlan={onPlan}/>}
      <div className="nx-decision">
        <nav className="nx-chapters" aria-label="Decisões clínicas">{chapters.map((c,i)=><button type="button" key={c.title} aria-pressed={index===i} onClick={()=>setIndex(i)}>{c.title}</button>)}</nav>
        <article className="nx-paper space-y-4"><h2>{chapter.title}</h2>
          {chapter.rows.map(([title,body])=><section key={title}><h3>{title}</h3><p>{body}</p></section>)}
          <Sources ids={chapter.refs}/></article>
      </div>
    </>}
    <p className="text-sm text-slate-600">Revisão de 16/12/2026 · Individualize a decisão conforme a avaliação clínica, a preferência da pessoa e os protocolos locais.</p>
  </div>;
}
