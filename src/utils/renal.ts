// Valores de creatinina em mg/dL, cistatina C em mg/L e RAC em mg/g.
// Os critérios em revisão pública não entram nestas funções.
export type Sex = 'male' | 'female';
export const gfrUnit = 'mL/min/1,73 m²';
export const fmt = (n:number, digits=3) => n.toLocaleString('pt-BR',{maximumFractionDigits:digits,useGrouping:false});
export function readNumber(s = '', allowZero=false) {
  const raw = s.trim().replace(',', '.');
  if (!/^(?:\d+|\d*\.\d{1,4})$/.test(raw)) return undefined;
  const n = Number(raw);
  return n <= 999999 && (n > 0 || (allowZero && n === 0)) ? n : undefined;
}
function valid(n:number|undefined, zero=false): n is number {
  return n !== undefined && Number.isFinite(n) && (n > 0 || (zero && n === 0));
}
export const categoryG = (n:number) => n>=90?'G1':n>=60?'G2':n>=45?'G3a':n>=30?'G3b':n>=15?'G4':'G5';
export const categoryA = (n:number) => n<30?'A1':n<=300?'A2':'A3';
export function stableGfr(cr:number, age:number, sex:Sex, cys?:number) {
  if (!valid(cr) || !Number.isInteger(age) || age<18 || age>120 || !['female','male'].includes(sex) ||
    (cys!==undefined && !valid(cys))) return null;
  const female = sex==='female';
  const r = cr / (female ? 0.7 : 0.9);
  const lo = Math.min(r,1), hi = Math.max(r,1);
  const creat = 142 * lo ** (female ? -0.241 : -0.302) * hi ** -1.2 * 0.9938 ** age * (female ? 1.012 : 1);
  const gfr = cys===undefined ? creat : 135 * lo ** (female ? -0.219 : -0.144) * hi ** -0.544 *
    Math.min(cys/0.8,1) ** -0.323 * Math.max(cys/0.8,1) ** -0.778 * 0.9961 ** age * (female ? 0.963 : 1);
  return {gfr, creat, category: categoryG(gfr)};
}

export interface AcuteInput {
  current?:number; baseline?:number; recent?:number;
  urine?:number; hours?:number; weight?:number; acuteRrt?:boolean;
}
// A basal só é aceita quando a variação é conhecida ou presumida em até 7 dias.
// A amostra de até 48 h também documenta uma variação dentro de 7 dias.
export function acuteKidney({current,baseline,recent,urine,hours,weight,acuteRrt}:AcuteInput) {
  const delta = valid(current) && valid(recent) ? current-recent : undefined;
  const ratio = valid(current) && valid(baseline) ? current/baseline : undefined;
  const pair = valid(current) && valid(recent) ? current/recent : undefined;
  const multiple = Math.max(ratio??0,pair??0);
  const rise = (delta??0) >= 0.3-1e-10 || multiple >= 1.5-1e-10;
  const crStage = !valid(current) || !multiple ? null : !rise ? 0 :
    current>=4 || multiple>=3-1e-10 ? 3 : multiple>=2-1e-10 ? 2 : 1;
  const rate = valid(urine,true) && valid(hours) && (valid(weight) || urine===0)
    ? urine===0 ? 0 : urine / (weight as number) / hours : undefined;
  const uStage = rate===undefined || !valid(hours) || hours<6 ? null :
    (rate===0 && hours>=12) || (rate<0.3-1e-10 && hours>=24) ? 3 :
    rate<0.5-1e-10 ? (hours>=12 ? 2 : 1) : 0;
  const stage = acuteRrt ? 3 : crStage===null && uStage===null ? null : Math.max(crStage??0,uStage??0);
  return {stage,crStage,uStage,ratio,pair,delta,rate};
}

export interface CourseInput {
  priorCr?:number; followCr?:number; priorGfr?:number; followGfr?:number;
  injury?:boolean; kidneyDamage?:boolean; recentChange?:boolean;
}
// Consenso KDIGO 2021, figura 1. Mudanças recentes, sem atribuir DRA à DRC prévia.
export function kidneyCourse(x:CourseInput) {
  const {priorCr,followCr,priorGfr,followGfr}=x;
  const crChange=valid(priorCr)&&valid(followCr) ? (followCr/priorCr-1)*100 : undefined;
  const fall=valid(priorGfr)&&valid(followGfr) ? (1-followGfr/priorGfr)*100 : undefined;
  const reasons:string[]=[];
  if(x.injury) reasons.push('LRA documentada no período');
  if(x.kidneyDamage) reasons.push('marcador novo de dano renal');
  if((crChange??0)>50+1e-9) reasons.push('aumento da creatinina > 50%');
  if((fall??0)>=35-1e-9) reasons.push('queda da TFG ≥ 35%');
  if(valid(followGfr) && followGfr<60 && (!valid(priorGfr) || priorGfr>=60)) reasons.push('TFG nova abaixo de 60 '+gfrUnit);
  const assessable=!!(reasons.length || crChange!==undefined || valid(followGfr));
  return {crChange,fall,reasons,compatible:!x.recentChange || !assessable ? null : reasons.length>0};
}
