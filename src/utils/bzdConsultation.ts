import { BZD_DATABASE, generateBzdTaperPlan } from './benzodiazepineTapering';
import type { BzdTaperStrategy, BzdTaperPace } from './benzodiazepineTapering';

export const mg = (value:number) => value.toLocaleString('pt-BR',{maximumFractionDigits:3})+' mg';
export const weeks = (n:number) => n+(n===1?' semana':' semanas');

export const strategies:Record<BzdTaperStrategy,string>={
  maudsley_hyperbolic:'Redução proporcional',
  direct_taper:'Redução linear',
  maudsley_ashton_switch:'Transição para diazepam',
};

export function parseDailyDose(raw:string):number|null{
  if(!/^(?:\d+(?:[.,]\d{1,3})?|[.,]\d{1,3})$/.test(raw.trim())) return null;
  const dose=Number(raw.trim().replace(',','.'));
  return dose>0&&dose<=100?dose:null;
}

export function projectTaper(id:string,dose:number,strategy:BzdTaperStrategy,pct:number,interval:number){
  const drug=BZD_DATABASE[id];
  const switching=strategy==='maudsley_ashton_switch';
  if(!drug||!Number.isFinite(dose)||dose<=0||dose>100||
      ![5,10,15,20,25].includes(pct)||![1,2,3,4].includes(interval)||
      (switching&&id==='diazepam'))return null;
  const pace:BzdTaperPace=pct<=10?'conservative':pct>=20?'accelerated':'standard';
  const raw=generateBzdTaperPlan(id,dose,strategy,pace,{reductionPercentage:pct,stepDurationWeeks:interval});
  const linear=strategy==='direct_taper';
  const conversion=10/drug.equivalentTo10mgDiazepam;
  const base=dose*conversion;
  let previous=base;
  let previous2=base;
  let elapsed=0;
  let reviewReason='';
  let rapid=false;
  const rows=[];
  for(const step of raw.schedule){
    // A linha final fixa do modelo não representa outra redução percentual.
    if(step.isConsolidationPhase&&!linear)break;
    const source=step.sourceDrugDoseMg;
    const diazepam=step.diazepamDoseMg;
    const combined=source*conversion+diazepam;
    const transition=switching&&step.stepNumber<=2;
    if(combined<=0||!Number.isFinite(combined)||(!transition&&combined>previous+0.000001)||
        (transition&&(Math.abs(combined-base)>0.000001||diazepam===0||(step.stepNumber===1&&source===0)))){
      reviewReason='O arredondamento não permite projetar esta etapa. Confira a dose e a apresentação disponível.';
      break;
    }
    if(!transition&&drug.category==='benzodiazepine'&&combined<(interval===1?previous2:previous)*0.75-0.000001){
      reviewReason='A próxima redução ultrapassaria 25% em até duas semanas. Reavalie o ritmo e a apresentação antes de prosseguir.';
      rapid=true;
      break;
    }
    const start=elapsed+1;
    elapsed+=step.durationWeeks;
    const period=elapsed===start?'Semana '+start:'Semanas '+start+' a '+elapsed;
    const ratio=Math.round(combined/base*100);
    const amounts=switching
      ? [drug.name+' '+(source>0?mg(source)+'/dia':'sem dose nesta etapa'),'Diazepam '+mg(diazepam)+'/dia']
      : [drug.name+' '+mg(source)+'/dia'];
    rows.push({period,source,diazepam,amounts,ratio,transition,step:step.stepNumber});
    previous2=previous;
    previous=combined;
  }
  const review=reviewReason||'Reavalie sintomas e tolerância antes de cada redução. A última linha não indica suspensão.';
  const heading=drug.name+' · '+mg(dose)+'/dia';
  const summary=strategies[strategy]+' · '+pct+'% '+(linear?'da dose inicial':'da dose remanescente')+' a cada '+weeks(interval);
  const schedule=rows.map(row=>row.period+' · '+row.amounts.join(' + ')).join('\n');
  const soap=['Proposta de retirada gradual de '+heading,summary,
    'Projeção parcial para revisão clínica',schedule,review,
    'Confirmar apresentação, fracionamento e horários antes de prescrever.'].join('\n');
  const patient=['Retirada gradual de '+drug.name,
    'Confira o esquema e os horários com sua equipe antes de mudar a dose. As quantidades abaixo são o total do dia.',
    schedule,
    'Não pare de repente. Se os sintomas piorarem, fale com a equipe antes de avançar. A última linha não significa que o tratamento terminou.',
    'Em caso de convulsão, confusão intensa ou dificuldade para respirar, procure atendimento de emergência.'].join('\n\n');
  return {rows,elapsed,review,rapid,soap,patient,heading,summary,switching};
}
