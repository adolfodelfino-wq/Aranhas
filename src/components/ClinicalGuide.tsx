import React, { useState } from 'react';
import { AlertTriangle, Clipboard, CircleCheck } from 'lucide-react';
import { medicines,indicationsFor,monitoring,response,contexts } from '../data/adultTreatment';
import type {Guide} from '../data/adultTreatment';
import { guides,normal } from '../data/guides';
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
  const [editing,setEditing]=useState(false);
  const anxiety=kind==='anxiety';
  return <div className="nx-clinical mx-auto max-w-5xl space-y-4">
    <header className="nx-banner"><div><span>Guia clínico · Adultos</span><h1>{meta.title}</h1><p>{meta.note}</p></div><img alt="" src={'/assets/'+meta.image+'.webp'}/></header>
    {kind==='therapy'?<Therapy onPlan={onPlan}/>:<>
      <aside className="nx-alert border-red-500">
        <details><summary><AlertTriangle size={19}/>Segurança e encaminhamento urgente</summary>
          <p>Pergunte sobre intenção, plano, acesso a meios, tentativas recentes, autoagressão, uso de substâncias e apoio disponível. Não decida alta pelo escore de uma escala.</p>
          <p>{urgent} Na suspeita de mania, psicose ou depressão grave, solicite avaliação especializada urgente.</p>
          <p>Se houver condições para seguimento ambulatorial, pactue um plano de segurança com sinais pessoais de piora, estratégias de enfrentamento, pessoas de confiança, contatos da rede e redução de acesso a meios. Registre a data e o responsável pelo próximo contato.</p>
          <Sources ids={['safe','tb',anxiety?'apsA':'apsD']}/></details>
        <p className="text-sm">{anxiety?'Dor torácica nova, dispneia importante ou síncope exigem avaliação clínica imediata, mesmo com história de pânico.':'Risco iminente, catatonia ou incapacidade de manter hidratação exigem emergência e supervisão até a transferência.'}</p>
      </aside>
      <div className="flex gap-2 flex-wrap">
        <button type="button" className="nx-action" onClick={()=>go('scales',{scaleId:anxiety?'gad-7':'phq-9'})}>Aplicar {anxiety?'GAD-7':'PHQ-9'}</button>
        <button type="button" className="nx-secondary" onClick={()=>go('therapy')}>Escolher psicoterapia</button>
        <button type="button" className="nx-secondary" onClick={()=>go('bipolar')}>Suspeita de bipolaridade</button>
        <button type="button" className="nx-secondary" aria-expanded={editing} onClick={()=>setEditing(!editing)}>Plano SOAP</button>
      </div>
      {editing && <Referral onPlan={onPlan}/>}
      <AdultGuide kind={kind} go={go}/>
    </>}
    <p className="text-sm text-slate-600">Revisão de 16/12/2026 · Individualize a decisão conforme a avaliação clínica, a preferência da pessoa e os protocolos locais.</p>
  </div>;
}

const tabs=['Conduta','Doses e titulação','Monitorização','Resposta insuficiente','Comorbidades','Fontes'] as const;
type Tab=typeof tabs[number];
function AdultGuide({kind,go}:{kind:Guide;go:Props['go']}) {
  const [tab,setTab]=useState<Tab>('Conduta');
  const [index,setIndex]=useState(0);
  const [query,setQuery]=useState('');
  const [indication,setIndication]=useState('');
  const anxiety=kind==='anxiety';
  function open(next:Tab,ind='',idx=0){
    setIndex(idx);setQuery('');setTab(next);setIndication(ind);
  }
  const chapters=tab==='Monitorização'?monitoring[kind]:tab==='Resposta insuficiente'?response[kind]:paths[kind];
  const chapter=chapters[index]??chapters[0];
  const available=medicines.filter(drug=>indicationsFor(drug,kind).length);
  const allIndications=[...new Set(available.flatMap(d=>indicationsFor(d,kind)))];
  const drugs=available.filter(d=>normal([d.name,d.group,d.caution,...indicationsFor(d,kind)].join(' ')).includes(normal(query))
    && indicationsFor(d,kind).some(key=>!indication||indication===key));
  const rows=contexts[kind].filter(r=>normal(r.slice(0,4).join(' ')).includes(normal(query)));
  const heads=['Situação','Priorizar','Cautela','Conduta prática'];
  const allRefs=[...new Set(['br','safe','tb',...[...paths[kind],...monitoring[kind],...response[kind],...available].flatMap(c=>c.refs),...contexts[kind].flatMap(r=>r[4])])];
  const filter=anxiety?(['','TAG','Pânico','Ansiedade social'][index]??''):'Depressão maior';
  return <section className="nx-review space-y-4">
    <nav aria-label="Seções do guia" className="nx-choices">{tabs.map(t=>
      <button key={t} type="button" aria-pressed={tab===t} onClick={()=>{if(tab!==t)open(t)}}>{t}</button>)}</nav>
    {(tab==='Doses e titulação'||tab==='Comorbidades')&&<div className="nx-find">
      <input type="search" aria-label="Buscar nesta seção" placeholder={tab==='Comorbidades'?'Buscar situação ou medicamento':'Buscar medicamento ou classe'} value={query} onChange={e=>setQuery(e.target.value)}/>
      {tab==='Doses e titulação'&&anxiety&&<select aria-label="Filtrar por indicação" value={indication} onChange={e=>setIndication(e.target.value)}>
        <option value="">Todas as indicações</option>{allIndications.map(i=><option key={i}>{i}</option>)}</select>}
      {(query||indication)&&<button type="button" className="nx-secondary" onClick={()=>open(tab)}>Limpar filtros</button>}
    </div>}
    {tab==='Doses e titulação'?<>
      <p className="nx-caution">Doses orais para adultos segundo bulas dos EUA. Confira indicação, apresentação e bula brasileira. Os intervalos mínimos não são uma meta de aumento. Ajuste pela resposta, tolerância, idade, função renal e hepática. Os esquemas não orientam trocas ou combinações.</p>
      <p>{anxiety?'O NICE também cita sertralina para TAG e escitalopram para ansiedade social. Essas duas indicações não constam nas respectivas bulas dos EUA e não entram no filtro.':'Um ISRS costuma ser a primeira opção farmacológica. Considere resposta anterior, preferências, efeitos adversos e risco de intoxicação.'} ISRS são inibidores seletivos da recaptação de serotonina. IRSN atuam na recaptação de serotonina e noradrenalina.</p>
      {!drugs.length&&<p role="status">Nenhum medicamento para esses filtros.</p>}
      {drugs.map(d=><details className="nx-monograph" key={d.name+indication+String(drugs.length===1)} open={drugs.length===1}>
        <summary>{d.name} <small>{d.group} · {indicationsFor(d,kind).filter(i=>!indication||indication===i).join(', ')}</small></summary>
        <div className="space-y-3">{indicationsFor(d,kind).filter(i=>!indication||indication===i).map(i=>{
          const [start,dose]=d.schedules[i]!;
          return <section key={i} className="nx-regimen"><h3>{i}</h3><strong>{start}</strong><p>{dose}</p></section>
        })}
        <p className="nx-caution">{d.caution}</p><Sources ids={[...d.refs,'br']}/></div>
      </details>)}
      <Sources ids={anxiety?['ngA','social','br']:['ngD','apsD','br']}/>
    </>:tab==='Comorbidades'?<>
      <p>Use a situação associada para rever a escolha do tratamento e o prazo de retorno. Considere as demais condições e medicações em uso.</p>
      {rows.length?<div className="nx-matrix"><table><thead><tr>{heads.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(([title,priority,caution,action,refs])=><tr key={title}>
        <th scope="row">{title}</th><td data-head={heads[1]}>{priority}</td><td data-head={heads[2]}>{caution}</td>
        <td data-head={heads[3]}>{action}<details><summary>Fontes</summary><Sources ids={refs}/></details></td>
        </tr>)}</tbody></table></div>:<p role="status">Nenhuma situação encontrada. Tente outro termo.</p>}
    </>:tab==='Fontes'?<article className="nx-paper space-y-4">
      <h2>Referências e critérios de uso</h2>
      <p>O manejo na APS segue as linhas de cuidado do Ministério da Saúde. O NICE orienta a escolha de intervenções, os prazos de revisão e a retirada gradual. As recomendações internacionais podem diferir dos protocolos do SUS.</p>
      <p>As doses provêm do DailyMed. As bulas brasileiras não foram verificadas individualmente. Confira o produto no Bulário Eletrônico antes da prescrição. A seleção é uma síntese para adultos e não abrange todas as opções e contraindicações.</p>
      <Sources ids={allRefs}/>
    </article>:<div className="nx-decision">
        <nav className="nx-chapters" aria-label="Decisões clínicas">{chapters.map((c,i)=><button type="button" key={c.title} aria-pressed={index===i} onClick={()=>setIndex(i)}>{c.title}</button>)}</nav>
        <article className="nx-paper space-y-4"><h2>{chapter.title}</h2>
          {chapter.rows.map(([title,body])=><section key={title}><h3>{title}</h3><p>{body}</p></section>)}
          <div className="flex gap-2 flex-wrap">
            {tab==='Conduta'&&(!anxiety||index<4)&&<button type="button" className="nx-secondary" onClick={()=>open('Doses e titulação',filter)}>Consultar doses{anxiety&&filter?' · '+filter:''}</button>}
            {tab==='Conduta'&&!anxiety&&index===5&&<button type="button" className="nx-secondary" onClick={()=>go('scales',{scaleId:'epds'})}>Aplicar EPDS</button>}
            {tab!=='Monitorização'&&<button type="button" className="nx-secondary" onClick={()=>open('Monitorização','',1)}>Ver prazos de retorno</button>}
            {tab==='Monitorização'&&<button type="button" className="nx-secondary" onClick={()=>open('Resposta insuficiente')}>Rever resposta</button>}
          </div><Sources ids={chapter.refs}/></article>
      </div>}
  </section>;
}
