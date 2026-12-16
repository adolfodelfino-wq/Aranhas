export const guides = [
  {id:'bipolar', title:'Transtorno bipolar', image:'mente', note:'Fases, doses e exames', tags:'bipolaridade tb tab mania lítio'},
  {id:'anxiety', title:'Ansiedade', image:'ansiedade', note:'TAG, pânico e ansiedade social', tags:'gad-7 fobia'},
  {id:'depression', title:'Depressão', image:'depressao', note:'Gravidade e seguimento', tags:'phq-9 humor'},
  {id:'therapy', title:'Psicoterapia', image:'psicoterapia', note:'Escolha e encaminhamento', tags:'psicologia TCC DBT EMDR terapia'},
] as const;
export type GuideId = (typeof guides)[number]['id'];
export const normal = (term:string) => term.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
