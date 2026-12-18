import React,{useState} from 'react';
import {Activity,ArrowUp,ArrowDown,BookOpen,Check,ChevronDown,Clipboard,FileCheck,Info,ShieldAlert,TriangleAlert} from 'lucide-react';
import {BZD_DATABASE,calculateDiazepamEquivalent} from '../utils/benzodiazepineTapering';
import type {BzdTaperStrategy} from '../utils/benzodiazepineTapering';
import {mg,parseDailyDose,projectTaper,strategies,weeks} from '../utils/bzdConsultation';
import './benzodiazepine.css';

interface BenzodiazepineTaperCalculatorProps {
  onImportToSoap?: (text:string,title:string)=>void;
  onOpenEvidenceModal?: ()=>void;
}

const commonDoses:Record<string,number[]>={
  clonazepam:[0.5,1,2,4],alprazolam:[0.25,0.5,1,2],diazepam:[5,10,20],zolpidem:[5,10,20],
};

const strategiesInfo:Record<BzdTaperStrategy,string>={
  maudsley_hyperbolic:'O percentual incide sobre a dose remanescente. Os cortes em mg ficam menores ao longo do tempo.',
  direct_taper:'O corte é calculado sobre a dose inicial. Revise a proporção de cada redução nas etapas finais.',
  maudsley_ashton_switch:'O modelo simula duas etapas de substituição antes da redução. Confira a equivalência, a função hepática e o risco de acúmulo.',
};

function Reference({evidence}:{evidence?:()=>void}){
  return <section className="bz-panel bz-reference" aria-label="Referências para a consulta">
    <div className="bz-heading"><h3>Apoio à consulta</h3>
      {evidence&&<button type="button" className="bz-btn" onClick={evidence}><BookOpen size={16}/>Evidências</button>}
    </div>
    <details><summary>Equivalências orais e apresentações<ChevronDown/></summary>
      <p>Quantidades aproximadas em relação a 10 mg de diazepam oral. Confira a formulação e a resposta individual. As estimativas dos hipnóticos Z não orientam uma substituição direta.</p>
      <dl className="bz-equivalents">{Object.values(BZD_DATABASE).map(drug=>
        <div key={drug.id}><dt>{drug.name} {drug.category==='z_drug'?'· Z':''}</dt>
          <dd><strong>≈ {mg(drug.equivalentTo10mgDiazepam)}</strong> · Meia-vida de {drug.halfLifeHours}</dd>
          <dd>{drug.availablePresentations.join(' · ')}</dd></div>
      )}</dl>
    </details>
    <details><summary>Retirada ou retorno dos sintomas?<ChevronDown/></summary>
      <p>Compare os sintomas atuais com os que motivaram o tratamento. Os dois quadros podem coexistir.</p>
      <div className="bz-diff"><div><h4>Favorece retirada</h4><p>Início próximo à redução, sintomas novos ou sensação diferente e mais intensa que a habitual. Observe a relação com cada mudança de dose.</p></div>
      <div><h4>Favorece recorrência</h4><p>Retorno do padrão habitual de ansiedade ou insônia sem relação clara com a redução. Revise o contexto e a evolução. O tempo, isoladamente, não confirma a causa.</p></div></div>
    </details>
    <details><summary>Sintomas de retirada e seguimento<ChevronDown/></summary>
      <p>Pergunte sobre ansiedade, insônia, tremor, tensão muscular e alterações sensoriais. Registre o início, a intensidade e a repercussão na rotina.</p>
      <p>Se os sintomas interferirem no funcionamento, considere pausar ou desacelerar a redução. Reavalie antes da próxima etapa.</p>
    </details>
    <details><summary>Sono e apoio não farmacológico<ChevronDown/></summary>
      <p>Explore os horários de sono, o uso de estimulantes e as dificuldades para manter a rotina. Considere terapia cognitivo-comportamental para insônia (TCC-I) e o tratamento das condições que motivaram a prescrição.</p>
    </details>
    <details><summary>Fontes e limites da simulação<ChevronDown/></summary>
      <p>O cronograma é uma projeção matemática parcial. Os arredondamentos dependem da apresentação. As diretrizes não validam cada valor calculado nem estabelecem uma data única para concluir a retirada.</p>
      <p>A ASAM aborda benzodiazepínicos. Para os hipnóticos Z, consulte a diretriz NICE NG215.</p>
      <ul>
        <li><a href="https://www.asam.org/quality-care/clinical-guidelines/benzodiazepine-tapering" target="_blank" rel="noopener noreferrer">ASAM · Diretriz conjunta de retirada de benzodiazepínicos, 2025 ↗</a></li>
        <li><a href="https://www.nice.org.uk/guidance/ng215/chapter/Recommendations" target="_blank" rel="noopener noreferrer">NICE NG215 · Retirada e acompanhamento ↗</a></li>
        <li><a href="https://sps.nhs.uk/articles/oral-benzodiazepines-and-choosing-equivalent-doses/" target="_blank" rel="noopener noreferrer">NHS SPS · Equivalências orais e limitações ↗</a></li>
      </ul>
    </details>
  </section>;
}

type Projection=NonNullable<ReturnType<typeof projectTaper>>;

function Timeline({plan,insert}:{plan:Projection;insert?:BenzodiazepineTaperCalculatorProps['onImportToSoap']}){
  const [copied,setCopied]=useState<'plan'|'patient'|null>(null);
  const [failed,setFailed]=useState<'plan'|'patient'|null>(null);
  const [sent,setSent]=useState(false);
  async function copy(kind:'plan'|'patient'){
    setCopied(null);setFailed(null);
    try{
      await navigator.clipboard.writeText(kind==='patient'?plan.patient:plan.soap);
      setCopied(kind);
    }catch{setFailed(kind)}
  }
  return <>
    <div className="bz-summary">
      <span className="bz-overline">Projeção parcial</span>
      <h3>{plan.heading}</h3><p>{plan.summary}</p>
      {!!plan.rows.length&&<div className="bz-stats"><span><strong>{plan.rows.length}</strong> {plan.rows.length===1?'etapa':'etapas'}</span>
        <span><strong>{weeks(plan.elapsed)}</strong> {plan.elapsed===1?'projetada':'projetadas'}</span></div>}
    </div>
    {!!plan.rows.length&&<>
      <ol className="bz-steps" aria-label="Cronograma de redução">
        {plan.rows.map(row=><li key={row.step}>
          <div className="bz-when"><span>{row.period}</span>{row.transition&&<small>Transição {row.step}</small>}</div>
          <div className="bz-amount">{row.amounts.map(line=><strong key={line}>{line}</strong>)}
            <div className="bz-meter" aria-hidden="true"><span style={{width:Math.min(100,row.ratio)+'%'}}/></div>
          </div>
          <span className="bz-ratio">{row.ratio}%</span>
        </li>)}
      </ol>
      <p className="bz-help">A barra indica a fração restante da dose inicial{plan.switching?' em equivalente de diazepam':''}. Valores arredondados podem se repetir.</p>
    </>}
    <div role="status" className={'bz-notice'+(plan.rapid||!plan.rows.length?' bz-attention':'')}><Info size={18}/><div><strong>Reavaliação</strong><p>{plan.review}</p></div></div>
    {!!plan.rows.length&&<>
      <div className="bz-actions">
        <button className="bz-btn" type="button" onClick={()=>copy('plan')}>{copied==='plan'?<Check size={17}/>:<Clipboard size={17}/>}{copied==='plan'?'Plano copiado':'Copiar plano'}</button>
        {insert&&<button className="bz-btn bz-primary" type="button" disabled={sent} onClick={()=>{insert(plan.soap,'Retirada gradual · '+plan.heading);setSent(true)}}>
          <FileCheck size={17}/>{sent?'Inserido no SOAP':'Inserir no plano SOAP'}</button>}
      </div>
      {failed==='plan'&&<label>Copie manualmente o plano<textarea readOnly value={plan.soap}/></label>}
      <details className="bz-patient"><summary>Orientação ao paciente<ChevronDown/></summary>
        <p>Confira cada dose, os horários e a apresentação disponível antes de compartilhar.</p>
        <div className="bz-script">{plan.patient}</div>
        <button className="bz-btn" type="button" onClick={()=>copy('patient')}><Clipboard size={16}/>{copied==='patient'?'Orientação copiada':'Copiar orientação'}</button>
        {failed==='patient'&&<p role="alert">Selecione o texto acima para copiar manualmente.</p>}
      </details>
    </>}
  </>;
}

export function BenzodiazepineTaperCalculator({onImportToSoap,onOpenEvidenceModal}:BenzodiazepineTaperCalculatorProps){
  const moveTo=(target:string)=>{
    const section=document.getElementById(target);
    section?.focus({preventScroll:true});
    section?.scrollIntoView({block:'start'});
  };
  const [id,setId]=useState('clonazepam');
  const [raw,setRaw]=useState('');
  const [strategy,setStrategy]=useState<BzdTaperStrategy>('maudsley_hyperbolic');
  const [percent,setPercent]=useState(0);
  const [interval,setInterval]=useState(0);
  const drug=BZD_DATABASE[id];
  const zDrug=drug.category==='z_drug';
  const dose=parseDailyDose(raw);
  const equivalent=dose?calculateDiazepamEquivalent(id,dose).equivalentDiazepamMg:0;
  const plan=dose&&percent&&interval?projectTaper(id,dose,strategy,percent,interval):null;
  const invalid=!!raw&&dose===null;
  return <div className="bz-work">
    <div className="bz-heading">
      <div><h2>Retirada de benzodiazepínicos e hipnóticos Z</h2>
        <p className="bz-help">Simulação para adultos · Doses diárias totais</p></div>
      <button type="button" className="bz-btn" onClick={()=>{
        setRaw('');setPercent(0);setInterval(0);setStrategy('maudsley_hyperbolic');
      }}>Limpar simulação</button>
    </div>
    <div className="bz-emergency"><ShieldAlert size={20}/><p><strong>Evite a suspensão abrupta.</strong> Convulsão, confusão aguda ou dificuldade respiratória exigem avaliação de emergência.</p></div>
    <div className="bz-grid">
      <section id="bz-parameters" tabIndex={-1} aria-label="Parâmetros da retirada" className="bz-panel bz-form">
        <div className="bz-block">
          <h3><span>1</span>Medicamento em uso</h3>
          <label htmlFor="bzd-drug-select">Princípio ativo</label>
          <select id="bzd-drug-select" value={id} onChange={e=>{
            setId(e.target.value);setRaw('');setStrategy('maudsley_hyperbolic');setPercent(0);setInterval(0);
          }}>
            {Object.values(BZD_DATABASE).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <p className="bz-help">{drug.commercialNames.join(' · ')}<br/>Meia-vida de {drug.halfLifeHours}</p>
          <label htmlFor="bzd-dose-input">Dose atual em mg/dia</label>
          <input id="bzd-dose-input" type="text" autoComplete="off" inputMode="decimal" value={raw}
            placeholder="Informe a dose diária total" aria-invalid={invalid} aria-describedby="bz-dose-note" onChange={e=>setRaw(e.target.value)}/>
          <div id="bz-dose-note">{invalid?<p className="bz-invalid" role="alert">Digite uma dose positiva de até 100 mg com até três casas decimais. Esse é o limite do campo.</p>:
            <p className="bz-help">Use vírgula ou ponto para os decimais.</p>}</div>
          {commonDoses[id]&&<div className="bz-options" role="group" aria-label="Atalhos de dose atual">
            {commonDoses[id].map(n=><button type="button" aria-pressed={dose===n} key={n} onClick={()=>setRaw(String(n).replace('.',','))}>{mg(n)}</button>)}
          </div>}
          {dose&&id!=='diazepam'&&!zDrug&&<div className="bz-equivalent">
            <span>Diazepam oral · estimativa</span><strong>{equivalent>0?'≈ '+mg(equivalent)+'/dia':'Abaixo da precisão do cálculo'}</strong>
            <small>Esta equivalência é aproximada. Confirme a apresentação antes de prescrever.</small>
          </div>}
          {drug.supportsDrops&&<p className="bz-help">O modelo arredonda a redução proporcional para 0,1 mg. Confira a concentração e o gotejador do produto.</p>}
          {zDrug&&<p className="bz-help">Hipnótico Z. A simulação usa o próprio medicamento. A ASAM orienta a retirada de benzodiazepínicos.</p>}
        </div>
        <div className="bz-block">
          <h3><span>2</span>Estratégia</h3>
          <select aria-label="Estratégia de retirada" value={strategy} onChange={e=>setStrategy(e.target.value as BzdTaperStrategy)}>
            {(Object.keys(strategies) as BzdTaperStrategy[]).filter(k=>k!=='maudsley_ashton_switch'||(!zDrug&&id!=='diazepam'))
              .map(k=><option key={k} value={k}>{strategies[k]}</option>)}
          </select>
          <p className="bz-help">{strategiesInfo[strategy]}</p>
        </div>
        <div className="bz-block">
          <h3><span>3</span>Ritmo da redução</h3>
          <div className="bz-presets" role="group" aria-label="Atalhos de ritmo">
            {[[10,3],[15,2],[20,1]].map(([n,w])=><button key={n} type="button" aria-pressed={percent===n&&interval===w}
              onClick={()=>{setPercent(n);setInterval(w)}}>{n}% · {w} sem.</button>)}
          </div>
          <fieldset><legend>Redução por etapa</legend><div className="bz-options">
            {[5,10,15,20,25].map(n=><button type="button" key={n} aria-pressed={percent===n} onClick={()=>setPercent(n)}>{n}%</button>)}
          </div></fieldset>
          <fieldset><legend>Intervalo entre etapas</legend><div className="bz-options">
            {[1,2,3,4].map(n=><button type="button" key={n} aria-pressed={interval===n} onClick={()=>setInterval(n)}>{n} sem.</button>)}
          </div></fieldset>
          {!zDrug&&<p className="bz-help">A ASAM sugere considerar 5% a 10% a cada 2 a 4 semanas no início. Individualize o ritmo conforme a resposta. Os atalhos são simulações.</p>}
          {!zDrug&&((percent>10)||(interval===1))&&<div className="bz-notice bz-attention"><TriangleAlert size={18}/><p>Ritmo acima da referência inicial. Revise a tolerância e o risco de abstinência.</p></div>}
        </div>
        {plan&&<button className="bz-btn bz-jump" type="button" onClick={()=>moveTo('bz-preview')}>Ver cronograma<ArrowDown size={16}/></button>}
      </section>
      <section id="bz-preview" tabIndex={-1} className="bz-panel bz-results" aria-label="Projeção da retirada">
        <h3><Activity size={19}/>Cronograma</h3>
        {plan?<Timeline key={[id,dose,percent,interval,strategy].join('-')} plan={plan} insert={onImportToSoap}/>:
          <div className="bz-empty"><h4>{!dose?'Informe a dose atual':!percent?'Escolha a redução por etapa':'Escolha o intervalo'}</h4>
          <p>O cronograma aparece quando a dose, o percentual e o intervalo estiverem preenchidos.</p></div>}
        {plan&&<button className="bz-btn bz-jump" type="button" onClick={()=>moveTo('bz-parameters')}><ArrowUp size={16}/>Ajustar parâmetros</button>}
        <div className="bz-safety"><h4>Antes de avançar</h4>
          <p>Reveja o tempo de uso, as tentativas anteriores e a história de convulsões ou abstinência grave. Considere risco de quedas em idosos e o uso concomitante de álcool ou opioides.</p>
          <p>Se a retirada causar sintomas importantes, reavalie o plano e considere uma pausa ou um ritmo mais lento.</p>
        </div>
      </section>
    </div>
    <Reference evidence={onOpenEvidenceModal}/>
  </div>;
}
