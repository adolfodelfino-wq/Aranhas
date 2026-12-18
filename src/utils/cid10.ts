export interface CidData {
  source: string;
  categories: Record<string,string>;
  codes: string[][];
}

export type CidEntry = {
  code: string;
  compact: string;
  title: string;
  mark: string;
  text: string;
  keywords: string;
};

const normalize = (text:string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

// Atalhos apenas para recuperar candidatos. A descrição inserida é a da tabela.
const synonyms: Record<string,string> = {
  F31:'tab transtorno bipolar',
  F32:'depressao maior tdm', F33:'depressao recorrente tdm',
  F313:'depressao bipolar', F314:'depressao bipolar', F315:'depressao bipolar',
  F41:'ansiedade', F410:'panico', F411:'tag transtorno de ansiedade generalizada',
  F42:'toc obsessivo compulsivo', F431:'tept estresse pos traumatico',
  F603:'borderline', F90:'tdah deficit de atencao hiperatividade',
  F840:'tea autismo espectro autista', F841:'tea autismo atipico', F510:'insonia', G470:'insonia',
  I10:'has hipertensao arterial', E11:'dm2 diabetes tipo 2'
};

const alternative=new Map([
  ['moderado','moderada'],['moderada','moderado'],['especificado','especificada'],
  ['maniaco','mania'],['hipomaniaco','hipomania'],['stress','estresse']
]);

export function indexCid(data:CidData):CidEntry[] {
  return data.codes.map(([compact,title,mark])=>{
    const category=compact.slice(0,3);
    const text=normalize(title);
    const variants=text.split(' ').map(word=>alternative.get(word)??'');
    const extra=[data.categories[category]??'',synonyms[category]??'',synonyms[compact]??'',...variants].join(' ');
    return {code: compact.length===4 ? compact.slice(0,3)+'.'+compact[3] : compact,
      compact,title,mark,text,keywords:text+' '+normalize(extra)};
  });
}

export function findCid(list:CidEntry[],input:string):CidEntry[]{
  const raw=input.trim().toUpperCase().replace(/^CID(?:[\s-]?10)?\s*[: ]\s*/,'');
  if(raw.length<2)return [];
  const token=raw.replace(/[.\s]/g,'');
  if(/^[A-Z]\d{1,3}$/.test(token))return list.filter(row=>row.compact.startsWith(token));
  const query=normalize(raw);
  if(query.length<2)return [];
  if(['tag','tab','tdm','toc','tept','tdah','tea','has','dm2'].includes(query)){
    const prefixes=Object.keys(synonyms).filter(key=>synonyms[key].split(' ').includes(query));
    return list.filter(row=>prefixes.some(code=>row.compact.startsWith(code)));
  }
  const terms=query.split(' ').filter(t=>!['a','o','do','da','de','e','em','dos','das'].includes(t));
  if(!terms.length)return [];
  const hits:{entry:CidEntry;rank:number}[]=[];
  for(const entry of list){
    if(!terms.every(t=>entry.keywords.includes(t)))continue;
    if(terms.includes('com')&&!entry.text.split(' ').includes('com'))continue;
    if(terms.includes('sem')&&!entry.text.split(' ').includes('sem'))continue;
    const rank=entry.text===query?0:
      terms.includes('depressao')&&!terms.includes('bipolar')&&entry.compact.startsWith('F31')?5:
      (' '+(synonyms[entry.compact]??synonyms[entry.compact.slice(0,3)]??'')+' ').includes(' '+query+' ')?1:
      entry.text.startsWith(query)?2:
      terms.every(t=>entry.text.includes(t))?3:4;
    hits.push({entry,rank});
  }
  return hits.sort((a,b)=>a.rank-b.rank||Number(b.entry.code.startsWith('F'))-Number(a.entry.code.startsWith('F'))).map(h=>h.entry);
}

export function containsCid(note:string,row:CidEntry):boolean{
  const code=row.code.replace('.','\\.?');
  return new RegExp('(?:^|[^a-z0-9])'+code+'(?![a-z0-9]|\\.\\d)','i').test(note);
}

export function addCid(note:string,row:CidEntry):string{
  if(containsCid(note,row))return note;
  const separator=note && !note.endsWith('\n')?'\n':'';
  return note+separator+'CID-10 '+row.code+' · '+row.title;
}
