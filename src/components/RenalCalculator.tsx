import React,{useState} from 'react';
import {Activity, AlertTriangle, ArrowDown, Check, ClipboardPlus, Copy, RotateCcw} from 'lucide-react';
import {acuteKidney,categoryA,fmt,gfrUnit,kidneyCourse,readNumber,stableGfr} from '../utils/renal';
import './renal.css';

const modes={stable:'TFG e DRC',acute:'Lesão aguda',course:'Evolução e DRA'};
type Mode=keyof typeof modes;
const clinicalTitle={stable:'TFG e albuminúria',acute:'Lesão renal aguda',course:'Doença renal aguda'};
const signed=(v:number)=> (v>1e-9?'+':'')+fmt(Math.abs(v)<1e-9?0:v,4);
const grade=(v:number|null)=> v===null?'Dados insuficientes':v===0?'Sem critério no intervalo':'Estágio '+v;
type Fields=Record<string,string>;
export function RenalCalculator({onExport}:{onExport:(text:string,title:string)=>void}) {
  const [mode,setMode]=useState<Mode>('stable');
  const [data,setData]=useState<Record<Mode,Fields>>({stable:{},acute:{},course:{}});
  const [feedback,setFeedback]=useState('');
  const d=data[mode];
  const set=(key:string,value:string)=>{
    setData(prev=>({...prev,[mode]:{...prev[mode],[key]:value}}));
    setFeedback('');
  };
  const number=(key:string)=>readNumber(d[key],key==='urine'||key==='rac');
  const invalid=(key:string)=>{
    if(!d[key]?.trim()) return false;
    const n=number(key);
    return n===undefined || (key==='age' && (n<18||n>120||!Number.isInteger(n))) ||
      (key==='hours' && n>168);
  };
  const field=(key:string,title:string,unit='mg/dL')=>
    <label className="rn-field" htmlFor={'rn-'+key}>
      <span>{title} <small>{unit}</small></span>
      <input id={'rn-'+key} autoComplete="off" maxLength={11} value={d[key]||''}
        inputMode={key==='age'?'numeric':'decimal'} aria-invalid={invalid(key)}
        onChange={e=>set(key,e.target.value)}/>
      {invalid(key)&&<small className="rn-error">{key==='age'?'Use idade inteira de 18 a 120 anos.':key==='hours'?'Informe até 168 h, acima de zero.':'Confira o valor e a unidade.'}</small>}
    </label>;
  const tick=(key:string,title:string)=><label className="rn-check"><input type="checkbox"
    id={'rn-'+key} checked={!!d[key]} onChange={e=>set(key,e.target.checked?'yes':'')}/>{title}</label>;
  const pick=(key:string,title:string,choices:string[])=><label className="rn-field">{title}
    <select id={'rn-'+key} value={d[key]||''} onChange={e=>set(key,e.target.value)}>
      <option value="">Não informado</option>{choices.map(t=><option key={t}>{t}</option>)}
    </select></label>;
  const age=number('age'), cr=number('cr'), cys=number('cys'), rac=number('rac');
  const sex=d.sex==='male'||d.sex==='female'?d.sex:null;
  const bad=Object.keys(d).some(k=>!['sex','stable','chronic','cause','source','acuteRrt','injury','damage','new','time'].includes(k)&&invalid(k));
  const g=age && cr && sex && d.stable && !bad ? stableGfr(cr,age,sex,cys):null;
  const alb=rac!==undefined?categoryA(rac):null;
  const group=g?[g.category,alb].filter(Boolean).join(' · '):'';
  const current=number('current'),baseline=number('baseline'),recent=number('recent');
  const urine=number('urine'),hours=number('hours'),weight=number('weight');
  const aki=acuteKidney({current,baseline,recent,urine,hours,weight,acuteRrt:!!d.acuteRrt});
  const priorCr=number('priorCr'),followCr=number('followCr'),priorGfr=number('priorGfr'),followGfr=number('followGfr');
  const course=kidneyCourse({priorCr,followCr,priorGfr,followGfr,injury:!!d.injury,kidneyDamage:!!d.damage,recentChange:!!d.new});
  const oldCys=number('oldCys'), newCys=number('newCys');
  const cysRatio=oldCys&&newCys ? fmt(newCys/oldCys,4)+' ×' : '';
  const cysText=cysRatio?'Cistatina C de '+fmt(oldCys!,4)+' para '+fmt(newCys!,4)+' mg/L ('+cysRatio+' a basal).':'';
  const partial=mode==='acute' ? ((!!(baseline||recent)&&aki.crStage===null) ||
    ((urine!==undefined||!!hours||!!weight)&&aki.uStage===null)) :
    mode==='course' ? (!!priorCr!==!!followCr || (!!priorGfr&&!followGfr)) : false;
  const shift=aki.delta===undefined?'':'Variação em até 48 h de '+signed(aki.delta)+' mg/dL';
  const relative=aki.ratio===undefined?'':'Creatinina atual de '+fmt(aki.ratio,4)+' × a basal';
  const flow=aki.rate===undefined?'':fmt(aki.rate,4)+' mL/kg/h';
  const change=course.crChange===undefined?'':signed(course.crChange)+'%';
  const filtration=course.fall===undefined?'':signed(-course.fall)+'%';
  const acuteTitle=aki.stage===null?'Aguardando dados':aki.stage?'LRA · estágio '+aki.stage:'Critério não demonstrado';
  const chronicNote=d.chronic?'DRC previamente confirmada':'Cronicidade não confirmada';
  const outcome=course.compatible===null?'Aguardando dados':course.compatible?
    d.injury?'DRA com LRA no período':'Compatível com DRA':'Critério não demonstrado';
  const note=(mode==='stable'&&g ? [
    'Função renal estável. CKD-EPI 2021. Creatinina '+fmt(cr!,4)+' mg/dL'+(cys?', cistatina C '+fmt(cys,4)+' mg/L':'')+'.',
    'TFGe '+(cys?'combinada ':'')+fmt(g.gfr,2)+' '+gfrUnit+' ('+g.category+').',
    alb?'RAC '+fmt(rac!,4)+' mg/g ('+alb+').':'RAC não informada.',
    chronicNote+'.', d.cause&&'Causa informada: '+d.cause+'.'
  ]:mode==='acute'&&aki.stage!==null ? [
    'KDIGO 2012. '+(aki.stage?'Critérios compatíveis com LRA estágio '+aki.stage+'.':'Sem critério de LRA nos dados informados. Não exclui LRA.'),
    current&&'Creatinina atual '+fmt(current,4)+' mg/dL.',
    baseline&&'Basal '+fmt(baseline,4)+' mg/dL'+(d.source?' ('+d.source+')':'')+', variação conhecida ou presumida em até 7 dias. '+relative+'.',
    recent&&'Anterior '+fmt(recent,4)+' mg/dL. '+shift+'.',
    flow&&'Diurese de '+fmt(urine!,4)+' mL em '+fmt(hours!,4)+' h'+(weight?' para '+fmt(weight,4)+' kg':'')+' ('+flow+').',
    'Creatinina: '+grade(aki.crStage)+'. Diurese: '+grade(aki.uStage)+'.',
    d.acuteRrt&&'Terapia renal substitutiva iniciada por LRA.',
    cysText,
    d.time&&'Duração da alteração: '+d.time+'.'
  ]:mode==='course'&&course.compatible!==null ? [
    'Evolução renal em até 3 meses (KDIGO 2021). '+outcome+'.',
    cysText,
    change&&'Creatinina de '+fmt(priorCr!,4)+' para '+fmt(followCr!,4)+' mg/dL ('+change+').',
    followGfr&&'TFG '+(priorGfr?'de '+fmt(priorGfr,4)+' para ':'')+fmt(followGfr,4)+' '+gfrUnit+(filtration?' ('+filtration+')':'')+'.',
    course.reasons.length?'Achados: '+course.reasons.join(', ')+'.':'Dados limitados aos parâmetros informados.',
    d.cause&&'Causa informada: '+d.cause+'.'
  ]:[]).filter(Boolean).join(' ');
  const incomplete=partial||!!oldCys!==!!newCys;
  const ready=!!note&&!bad&&!incomplete;
  const urgent=mode==='acute'&&((aki.stage??0)>=2 || urine===0);
  const risk=mode==='acute'?!!aki.stage:mode==='course'?course.compatible:g&&(g.gfr<30||alb==='A3');
  const item=(title:string,value:string)=><div className="rn-row"><span>{title}</span><b>{value}</b></div>;
  const cause=pick('cause','Causa, se estabelecida',['Diabética','Vascular','Glomerular','Tubulointersticial','Obstrutiva','Hemodinâmica','Medicamentosa','Hereditária','Multifatorial','Em investigação']);
  return <section className="renal-work" aria-label="Função renal em adultos">
    <div className="rn-top">
      <div><h2>Função renal</h2><p>Adultos · Critérios KDIGO</p></div>
      <button type="button" onClick={()=>{setData({...data,[mode]:{}});setFeedback('')}}><RotateCcw size={15}/>Limpar esta avaliação</button>
    </div>
    <div className="rn-modes" role="group" aria-label="Tipo de avaliação">
      {(Object.keys(modes) as Mode[]).map(m=><button type="button" key={m} aria-pressed={mode===m}
       onClick={()=>{setMode(m);setFeedback('')}}>{modes[m]}</button>)}
    </div>
    <div className="rn-grid">
      <div className="rn-card" key={mode}>
        {mode==='stable'?<>
          <h3>Função estável</h3>
          <p>Se a creatinina estiver mudando rapidamente, use a aba Lesão aguda. A TFGe pode não refletir a função atual.</p>
          <div className="rn-pair">
            {field('age','Idade','anos')}
            <label className="rn-field">Sexo na equação<select id="rn-sex" value={d.sex||''} onChange={e=>set('sex',e.target.value)}>
              <option value="">Selecione</option><option value="female">Feminino</option><option value="male">Masculino</option>
            </select></label>
            {field('cr','Creatinina')}{field('cys','Cistatina C','mg/L')}
          </div>
          <p>A cistatina C é opcional. Quando informada, a equação combina os dois marcadores.</p>
          {tick('stable','Creatinina estável, sem suspeita de LRA e sem diálise')}
          <h3>Albuminúria e cronicidade</h3>
          {field('rac','Relação albumina/creatinina urinária','mg/g')}
          {tick('chronic','DRC já confirmada por evidência de cronicidade de pelo menos 3 meses')}
          {cause}
        </>:mode==='acute'?<>
          <h3>Creatinina sérica</h3>
          <p>Use uma comparação válida ou a diurese. Deixe em branco os dados desconhecidos.</p>
          {field('current','Atual')}
          <div className="rn-pair">{field('recent','Anterior em até 48 h')}{field('baseline','Basal para até 7 dias')}</div>
          <p>Use a basal apenas se a elevação ocorreu ou provavelmente ocorreu nos últimos 7 dias. Um exame antigo isolado não define esse intervalo.</p>
          {pick('source','Origem da basal',['Ambulatorial estável','Internação, antes do evento','Outro valor documentado'])}
          <h3>Diurese medida</h3>
          <p>Informe o volume total de um período contínuo. Verifique períodos menores de oligúria ou anúria que a média possa ocultar.</p>
          <div className="rn-pair">{field('urine','Volume','mL')}{field('hours','Duração','h')}</div>
          {field('weight','Peso usado no cálculo','kg')}
          {tick('acuteRrt','Terapia renal substitutiva iniciada por LRA neste episódio')}
          {pick('time','Duração da alteração renal',['Até 48 horas','Mais de 48 h até 7 dias','Mais de 7 dias'])}
        </>:<>
          <h3>Evolução em até 3 meses</h3>
          <p>Compare com o estado prévio. Registre uma alteração nova, inclusive se houver DRC de base.</p>
          {tick('new','Início da alteração documentado nos últimos 3 meses')}
          {tick('injury','LRA documentada nesse período')}
          {tick('damage','Marcador novo de dano renal, como albuminúria ou hematúria de origem renal')}
          <h3>Exames seriados</h3>
          <div className="rn-pair">{field('priorCr','Creatinina basal')}{field('followCr','No controle')}</div>
          <p>TFG em {gfrUnit}. Use valores comparáveis. Evite estimativas com creatinina instável.</p>
          <div className="rn-pair">{field('priorGfr','TFG basal','')}{field('followGfr','TFG no controle','')}</div>
          {cause}
        </>}
        {mode!=='stable'&&<details className="rn-series">
          <summary>Cistatina C seriada · opcional</summary>
          <div className="rn-pair">{field('oldCys','Basal','mg/L')}{field('newCys','Atual','mg/L')}</div>
          <p>Use resultados comparáveis. A razão entre os exames é descritiva e não altera a classificação.</p>
        </details>}
        <button className="rn-jump" type="button" onClick={()=>document.getElementById('rn-report')?.focus()}><ArrowDown size={16}/>Ver resultado</button>
      </div>
      <div className="rn-stack">
        <section className="rn-card" tabIndex={-1} id="rn-report">
          <h3><Activity size={20}/>{clinicalTitle[mode]}</h3>
          <div aria-live="polite" aria-atomic="true" className={'rn-out'+(urgent?' rn-urgent':risk?' rn-watch':'')}>
            {mode==='stable'?g?<>
              <strong>{fmt(g.gfr,2)} <small>{gfrUnit}</small></strong>
              <b>{group}</b><span>CKD-EPI 2021 · {cys?'creatinina e cistatina C':'creatinina'}</span>
            </>:<span>Informe idade, sexo e creatinina e confirme a estabilidade.</span>:mode==='acute'?<>
              <strong>{acuteTitle}</strong>
              {urgent&&<b><AlertTriangle size={18}/> Avaliar com urgência</b>}
              <span>KDIGO 2012 · Maior estágio identificado</span>
            </>:<>
              <strong>{outcome}</strong><span>Consenso KDIGO 2021</span>
              {course.compatible===null?<span>Confirme o período e informe pelo menos um critério avaliável.</span>:course.reasons.map(r=><span key={r}>{r}</span>)}
            </>}
          </div>
          {cysRatio&&item('Cistatina C atual / basal',cysRatio)}
          {bad&&<p className="rn-error" role="alert">Há valores inválidos. Confira os campos destacados antes de interpretar.</p>}
          {incomplete&&<p className="rn-error">Há uma comparação incompleta. Complete os dados ou apague os campos parciais antes de exportar.</p>}
          {mode==='stable'?<>
            {g&&<div>
              {cys&&item('TFGe só com creatinina',fmt(g.creat,2)+' '+gfrUnit)}
              {item('Albuminúria',alb?alb+' · '+fmt(rac!,4)+' mg/g':'Não informada')}
              {item('Cronicidade',chronicNote)}
            </div>}
            <p>Um exame isolado não confirma DRC. G1 e G2 exigem outro marcador persistente de dano renal. Confirme uma RAC elevada com nova amostra, de preferência na primeira urina da manhã.</p>
            <p>Confira a causa, a tendência e os medicamentos em uso. Para ajuste de doses, verifique qual medida de função renal a bula exige.</p>
          </>:mode==='acute'?<>
            <div>
              {item('Creatinina',grade(aki.crStage))}
              {shift&&item('Variação em até 48 h',signed(aki.delta!)+' mg/dL')}
              {aki.pair!==undefined&&item('Atual / anterior',fmt(aki.pair,4)+' ×')}
              {relative&&item('Atual / basal',fmt(aki.ratio!,4)+' ×')}
              {item('Diurese',grade(aki.uStage))}
              {flow&&item('Débito médio',flow)}
              {d.acuteRrt&&item('Suporte renal agudo','Estágio 3')}
              {d.time&&item('Duração informada',d.time)}
            </div>
            {hours!==undefined&&hours<6&&<p>Com menos de 6 horas, a coleta não permite estadiar pela diurese.</p>}
            {current!==undefined&&current>=4&&!aki.crStage&&<p className="rn-error">Creatinina elevada. Verifique a evolução com prioridade. O valor isolado não define LRA estágio 3.</p>}
            <p>Avalie a tendência, a volemia, os medicamentos e a possibilidade de obstrução. Verifique potássio e equilíbrio ácido-base. Dados parciais podem subestimar a gravidade.</p>
            <div className="rn-urgent rn-callout"><AlertTriangle size={18}/><span>Hipercalemia grave, edema pulmonar ou acidose grave exigem avaliação imediata. O estágio isolado não indica diálise.</span></div>
            {d.time==='Mais de 7 dias'&&<p>Revise o curso na aba Evolução e DRA. Uma alteração persistente pode coexistir com um novo episódio agudo.</p>}
          </>:<>
            <div>{item('Variação da creatinina',change||'Não calculada')}{item('Variação da TFG',filtration||'Não calculada')}</div>
            <p>A DRA inclui episódios de LRA. Se houve recuperação, registre a trajetória. Um critério anterior não comprova disfunção persistente.</p>
            <p>Após LRA, antecipe o controle conforme a gravidade e reavalie em 3 meses para verificar recuperação, surgimento ou progressão de DRC.</p>
          </>}
          {ready&&<div className="rn-note">
            <h3>Objetivo do SOAP</h3><p>{note}</p>
            <div className="rn-actions"><button type="button" className="rn-primary" onClick={()=>{onExport(note,clinicalTitle[mode]);setFeedback('Inserido no Objetivo.')}}>
              {feedback.startsWith('Inserido')?<Check size={16}/>:<ClipboardPlus size={16}/>}Inserir no SOAP</button>
              <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(note);setFeedback('Texto copiado.')}catch{setFeedback('Selecione o texto acima para copiar.')}}}><Copy size={16}/>Copiar</button></div>
            <span role="status">{feedback}</span>
          </div>}
        </section>
        <details className="rn-card">
          <summary>Como interpretar os critérios</summary>
          {mode==='stable'?<>
            <p>TFGe em {gfrUnit}. G1 ≥ 90, G2 de 60 a &lt;90, G3a de 45 a &lt;60, G3b de 30 a &lt;45, G4 de 15 a &lt;30 e G5 &lt;15.</p>
            <p>RAC em mg/g. A1 &lt;30, A2 de 30 a 300, A3 &gt;300. A classificação usa o resultado antes do arredondamento.</p>
          </>:mode==='acute'?<>
            <p><b>Estágio 1.</b> Aumento ≥ 0,3 mg/dL em até 48 h, creatinina ≥ 1,5 e &lt; 2 vezes a basal em até 7 dias ou diurese &lt; 0,5 mL/kg/h por 6 a menos de 12 h.</p>
            <p><b>Estágio 2.</b> Creatinina ≥ 2 e &lt; 3 vezes a basal ou diurese &lt; 0,5 mL/kg/h por pelo menos 12 h.</p>
            <p><b>Estágio 3.</b> Creatinina ≥ 3 vezes a basal, elevação aguda para ≥ 4 mg/dL, início de suporte renal por LRA, diurese &lt; 0,3 mL/kg/h por pelo menos 24 h ou anúria por pelo menos 12 h.</p>
            <p>A amostra das últimas 48 h também permite verificar a variação relativa. O resultado considera o maior estágio nos intervalos preenchidos. Confirme a basal e o pico do episódio.</p>
          </>:<p>Em até 3 meses, avalie LRA, nova TFG &lt;60 {gfrUnit}, queda da TFG ≥35%, aumento da creatinina &gt;50% ou marcador novo de dano renal. Se a TFG já era baixa, investigue uma mudança sobreposta. Confirme a duração antes de diferenciar DRA de DRC.</p>}
        </details>
      </div>
    </div>
    <details className="rn-card rn-review">
      <summary>KDIGO 2026 · Propostas em revisão pública</summary>
      <p>A minuta de março foi divulgada para comentários. Os itens a seguir são para leitura crítica e ficam fora dos cálculos e do SOAP.</p>
      <p><b>Referência basal.</b> A proposta prioriza valores ambulatoriais representativos da estabilidade, idealmente entre 8 e 365 dias antes do evento. A data do exame e o início da alteração são informações distintas.</p>
      <p><b>Detecção.</b> O texto propõe incluir a elevação da cistatina C para pelo menos 1,5 vez a basal em até 7 dias, usar peso ideal no cálculo da diurese e considerar biomarcadores de dano renal apenas para indicações validadas e autorizadas.</p>
      <p><b>Gravidade e evolução.</b> A minuta separa os componentes de creatinina, diurese e biomarcador (C, U e B). Diferencia alterações transitórias de persistentes em 48 h e propõe avaliar a recuperação em relação à basal em 7 dias e em 3 meses.</p>
      <p><b>Recuperação.</b> Na proposta para LRA, a relação entre o marcador no controle e a basal em até 7 dias seria inferior a 1,2 para recuperação completa e de 1,2 a menos de 1,5 para parcial. A tabela 10 prevê critérios próprios para DRA. O Nexus não atribui recuperação automaticamente.</p>
      <p><b>Doença renal aguda.</b> A tabela 9 propõe queda absoluta de TFG ≥35 {gfrUnit}. O consenso de 2021 usa queda relativa ≥35%. Os dois critérios não são equivalentes.</p>
      <a href="https://kdigo.org/wp-content/uploads/2026/03/KDIGO-2026-AKI-AKD-Guideline-Public-Review-Draft-March-2026.pdf#page=15" target="_blank" rel="noreferrer">Consultar a minuta · tabelas 1, 6, 7, 9 e 10</a>
    </details>
    <nav className="rn-links" aria-label="Referências da função renal">
      <a href="https://kdigo.org/wp-content/uploads/2019/01/KDIGO-2012-AKI-Guideline-English.pdf#page=11" target="_blank" rel="noreferrer">LRA · KDIGO 2012</a>
      <a href="https://kdigo.org/wp-content/uploads/2020/01/KDIGO-AKD-conf-report-FINAL.pdf" target="_blank" rel="noreferrer">DRA · Consenso 2021</a>
      <a href="https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf" target="_blank" rel="noreferrer">DRC · KDIGO 2024</a>
      <a href="https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults" target="_blank" rel="noreferrer">CKD-EPI · NIDDK</a>
    </nav>
  </section>
}
