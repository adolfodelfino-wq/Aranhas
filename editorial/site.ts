import {respostaSustentada} from './respostaSustentada';
import {diadem} from './diadem';
import {createHash} from 'node:crypto';
import {z} from 'zod';
import rules from './criterios.json';
import records from './catalogo.json';

const host='https://nexusclinico.com.br';
const root='/editorial/';
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const date=(d:string)=>new Date(d+'T12:00:00Z').toLocaleDateString('pt-BR',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});
const clean=z.string().trim().min(1);
const stamp=z.iso.date();
const common=z.object({
  slug:z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).refine(s=>s!=='criterios'),
  titulo:clean,linha:clean,tema:z.enum(rules.temas),formato:z.enum(rules.formatos),
  tipo:clean,descricaoCapa:clean,amostra:clean.optional(),desfechos:clean.optional(),correcao:clean.optional(),
  data:stamp,versao:z.number().int().positive(),historico:z.array(clean),
  fontes:z.array(z.tuple([clean,z.url({protocol:/^https$/})])).min(1),
});
const card=common.extend({etapa:z.literal('bibliografia')}).strict();
const comparison=z.object({
 secao:z.number().int().nonnegative(),titulo:clean,fonte:clean,url:z.url({protocol:/^https$/}),
 grupos:z.array(z.object({nome:clean,eventos:z.number().int().nonnegative(),total:z.number().int().positive()})
   .strict().refine(g=>g.eventos<=g.total)).min(2)
}).strict();
const article=common.extend({edicaoIlustrada:z.string().length(64).optional(),etapa:z.literal('publicado'),impacto:z.enum(rules.impacto),chave:clean,comparacao:comparison.optional(),
  corpo:z.array(z.array(clean).min(2)).min(1),limite:clean,aps:clean,nota:clean,
  aprovacao:z.object({responsavel:clean,data:stamp,versao:z.number().int().positive(),sha256:z.string().regex(/^[0-9a-f]{64}$/)}).strict()
}).strict();
type Entry=z.infer<typeof card>|z.infer<typeof article>;
export function digest(content:unknown){
 const canonical=JSON.stringify(content,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
   ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 return createHash('sha256').update(canonical).digest('hex');
}
export function selectPublic(input:unknown){
 const rows=z.array(z.object({etapa:z.enum(['bibliografia','publicado','rascunho','retirado'])}).passthrough()).parse(input);
 const entries=z.array(z.discriminatedUnion('etapa',[card,article])).parse(rows.filter(x=>['bibliografia','publicado'].includes(x.etapa)));
 const slugs=new Set<string>();
 for(const item of entries){
   if(slugs.has(item.slug)) throw Error('Endereço repetido no editorial');
   slugs.add(item.slug);
   if(item.versao>1&&!item.historico.length) throw Error('Falta descrever a alteração');
   if(item.etapa==='publicado'){
     if(item.slug==='escitalopram-fluoxetina' && item.edicaoIlustrada!==digest(respostaSustentada)) throw Error('Revisar o gráfico de resposta sustentada');
     if(item.slug==='depressao-diabetes-diadem' && item.edicaoIlustrada!==digest(diadem)) throw Error('Revisar a edição ilustrada do DiaDeM');
     if(item.comparacao && item.comparacao.secao>=item.corpo.length)throw Error('Seção do gráfico ausente');
     const {aprovacao,...content}=item;
     if(aprovacao.versao!==item.versao||aprovacao.data!==item.data||digest(content)!==aprovacao.sha256) throw Error('Revisar a versão e a data da aprovação');
   }
 }
 return entries.sort((a,b)=>b.data.localeCompare(a.data));
}
const wrapper=(url:string,title:string,lead:string,inside:string,img='/assets/nexus-clinico-aps.jpg',description='Nexus Clínico · Saúde mental na APS')=>`<!doctype html>
<html lang="pt-BR" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark light">
    <meta name="theme-color" content="#101a23">
    <style>html[data-theme="dark"]{background:#101a23;color-scheme:dark}html[data-theme="light"]{background:#f8fafc;color-scheme:light}</style>
    <script src="/tema.js"></script>
<meta name="referrer" content="no-referrer"><title>${esc(title)} | Nexus Clínico</title>
<link rel="canonical" href="${host+url}"><meta name="description" content="${esc(lead)}">
<meta property="og:type" content="${url===root?'website':'article'}"><meta property="og:locale" content="pt_BR">
<meta property="og:url" content="${host+url}"><meta property="og:title" content="${esc(title)} | Nexus Clínico">
<meta property="og:description" content="${esc(lead)}"><meta property="og:image" content="${host}${img}"><meta property="og:image:alt" content="${esc(description)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/nexus.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/nexus-180.png">
<link rel="alternate" type="application/rss+xml" title="Nexus Clínico" href="/editorial/feed.xml">
<link rel="stylesheet" href="/editorial/leitura.css">${url===root+'depressao-diabetes-diadem/'?'<link rel="stylesheet" href="/editorial/diadem.css">':''}<script src="/editorial/leitura.js" defer></script>
</head><body><a class="skip" href="#texto">Ir para o conteúdo</a>
<header><div class="frame bar"><button id="theme" type="button" aria-label="Ativar modo claro" hidden><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path class="moon" d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g></svg></button>
<a class="brand" href="/editorial/"><img width="39" height="39" src="/nexus.svg" alt="">Nexus <i>Clínico</i></a><a class="back" href="/" target="_blank" rel="noopener noreferrer">Abrir Nexus ↗</a></div></header>
<main class="frame" id="texto">${inside}</main>
<footer><div class="frame foot"><span>Nexus Clínico · Saúde mental na APS<br>Adolfo Aranha · MÉDICO · CRM/RS 60026</span><nav><a href="/editorial/">Editorial</a><a href="/editorial/criterios/">Critérios e correções</a><a href="/editorial/feed.xml">RSS</a></nav></div></footer></body></html>`;
const to=(e:Entry)=>root+e.slug+'/';
const label=(e:Entry)=>e.etapa==='bibliografia'?'Ficha bibliográfica':e.formato;
const art=(e:Entry,detail=false)=>{
 const base=root+'capas/'+e.slug;
 const sizes=detail?'(max-width:860px) 92vw, 484px':'(max-width:620px) 90vw, (max-width:860px) 45vw, (max-width:1220px) 30vw, 360px';
 return `<img class="illustration" width="1600" height="800" src="${base}-960.webp" srcset="${base}-480.webp 480w, ${base}-960.webp 960w, ${base}-1600.webp 1600w" sizes="${sizes}" alt="${detail?esc(e.descricaoCapa):''}" decoding="async" ${detail?'fetchpriority="high"':'loading="lazy"'}>`;
};
const tile=(e:Entry)=>`<a class="piece" href="${to(e)}" data-meta="${e.tipo.startsWith('Metanálise')}" data-topic="${esc(e.tema)}" data-format="${esc(e.formato)}">${art(e)}
<div class="summary"><div class="tags"><strong>${esc(e.tema)}</strong> · ${esc(e.tipo)}</div><h2>${esc(e.titulo)}</h2><p>${esc(e.linha)}</p>${e.amostra?'<span class="sample">'+esc(e.amostra)+'</span>':''}
<span class="read">${e.etapa==='bibliografia'?'Ver fontes':esc(e.formato)} <span aria-hidden="true">→</span></span></div></a>`;
const lead='Leituras sobre saúde mental para quem atende na atenção primária.';
function index(list:Entry[]){
 return wrapper(root,'Editorial de saúde mental',lead,`
 <div class="intro"><div><span class="eyebrow">Saúde mental na APS</span><h1>Editorial</h1><p>${lead}</p></div>
 <a class="method" href="/editorial/criterios/">Como selecionamos as leituras ↗</a></div>
 <div id="filters" hidden><input type="search" autocomplete="off" id="query" aria-label="Buscar leituras" placeholder="Buscar tema, estudo ou palavra">
 <select id="topic" aria-label="Tema"><option value="">Todos os temas</option>${rules.temas.map(s=>'<option>'+esc(s)+'</option>').join('')}</select>
 <select id="format" aria-label="Formato editorial"><option value="">Todos os formatos</option>${rules.formatos.map(s=>'<option>'+esc(s)+'</option>').join('')}</select>
 <button id="reset" type="button">Limpar</button></div>
 <div class="resultbar"><p id="count" role="status"></p><button type="button" id="metas" aria-pressed="false" hidden>Metanálises</button></div>
 <div class="grid">${list.map(tile).join('')}</div>
 <aside><h2>Da leitura à consulta</h2>
 <p>As fichas reúnem as fontes de cada pauta. Nos artigos comentados, o Nexus apresenta os resultados, os limites da evidência e as implicações para a consulta. Cada texto identifica quem autorizou a publicação.</p>
 <a href="/editorial/criterios/">Conheça o processo de revisão →</a></aside>`);
}
function comparisonView(fig:z.infer<typeof comparison>){
 return `<figure class="outcome"><figcaption>${esc(fig.titulo)}</figcaption>
 ${fig.grupos.map(g=>{
   const pct=Math.round(100*g.eventos/g.total);
   return `<div class="arm"><div><strong>${esc(g.nome)}</strong><b>${pct}%</b></div>
     <div class="bartrack" aria-hidden="true"><span style="width:${100*g.eventos/g.total}%"></span></div>
     <small>${g.eventos} de ${g.total} participantes</small></div>`;
 }).join('')}
 <a href="${esc(fig.url)}" target="_blank" rel="noopener noreferrer">${esc(fig.fonte)} ↗</a></figure>`;
}
function detail(e:Entry,others:Entry[]){
 const illustrated=e.slug==='depressao-diabetes-diadem' && e.etapa==='publicado';
 const content=illustrated?`<div class="diadem">${diadem}</div><p>Preparado com auxílio de IA. Publicação autorizada por ${esc(e.aprovacao.responsavel)} em ${date(e.aprovacao.data)}.</p>`:e.etapa==='bibliografia'?e.formato==='Ficha bibliográfica'?'':`<aside><strong>${esc(e.formato)} em preparação</strong><p>A análise do Nexus aguarda revisão. Os links abaixo levam às fontes originais.</p></aside>`:
 `<aside><strong>${esc(e.impacto)}</strong><p>${esc(e.chave)}</p></aside>
 ${e.corpo.map(([h,...ps],i)=>'<h2>'+esc(h)+'</h2>'+ps.map((p,j)=>'<p>'+esc(p)+'</p>'+(j===0&&e.comparacao?.secao===i?comparisonView(e.comparacao):'')+(e.slug==='escitalopram-fluoxetina'&&i===1&&j===0?respostaSustentada:'')).join('')).join('')}
 <h2>Limites da evidência</h2><p>${esc(e.limite)}</p><h2>O que muda na APS?</h2><p>${esc(e.aps)}</p>
 <h2>Transparência</h2><p>${esc(e.nota)}</p><p>Preparado com auxílio de IA. Publicação autorizada por ${esc(e.aprovacao.responsavel)} em ${date(e.aprovacao.data)}.</p>`;
 return wrapper(to(e),e.titulo,e.linha,`<div class="trail"><a href="/editorial/">← Editorial</a><span>${esc(label(e))} · ${esc(e.tema)}</span></div>
 <article><div class="mast"><div><span class="eyebrow">${esc(e.tipo)}${e.etapa==='publicado'?' · '+esc(e.formato):''}</span><h1>${esc(e.titulo)}</h1><p>${esc(e.linha)}</p></div>${art(e,true)}</div>
 <div class="prose"><div class="tools"><span>${date(e.data)} · versão ${illustrated?'0.2':e.versao}</span><button id="copy" type="button" hidden>Copiar link</button><span id="copied" role="status"></span></div>
 ${content}
 ${e.etapa==='bibliografia'&&e.amostra?'<h2>Amostra</h2><p>'+esc(e.amostra)+'</p>':''}
 ${e.etapa==='bibliografia'&&e.desfechos?'<h2>Desfechos avaliados</h2><p>'+esc(e.desfechos)+'</p>':''}
 ${e.correcao?'<aside><strong>Correção da publicação original</strong><p>'+esc(e.correcao)+'</p></aside>':''}
 ${illustrated?'':`<section id="fontes"><h2>Fontes para leitura</h2><ol>${e.fontes.map(([title,url])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a></li>`).join('')}</ol></section>`}
 ${e.historico.length?'<h2>Histórico de versões</h2>'+e.historico.map(s=>'<p>'+esc(s)+'</p>').join(''):''}
 <a href="/editorial/criterios/#correcoes">Sugerir uma correção</a></div></article>
 ${others.length?'<section class="related"><h2>Continue lendo</h2>'+others.map(o=>'<a href="'+to(o)+'">'+esc(o.titulo)+' →</a>').join('')+'</section>':''}`,root+'capas/'+e.slug+'.jpg',e.descricaoCapa);
}
function policy(){
 return wrapper(root+'criterios/','Critérios e correções','Fontes, transparência e participação da inteligência artificial no editorial.',`
 <div class="trail"><a href="/editorial/">← Editorial</a><span>Versão ${esc(rules.versao)} · ${date(rules.vigencia)}</span></div>
 <article class="prose"><h1>Como selecionamos as leituras</h1><p>${esc(rules.publico)}</p>
 <h2>Fontes e seleção</h2><p>${rules.fontes.map(esc).join(' · ')}</p>
 <ol>${rules.selecao.map(s=>'<li>'+esc(s)+'</li>').join('')}</ol>
 <h2>O que a IA faz</h2><p>${esc(rules.metodo)}</p><p>Fichas bibliográficas podem anteceder a publicação de uma análise. Elas identificam a fonte e o formato previsto.</p>
 <h2>Ilustrações</h2><p>${esc(rules.ilustracoes)}</p>
 <h2>Privacidade e independência</h2><p>Esta área é separada da consulta. As buscas são filtradas no aparelho, sem envio do texto digitado. O tema claro ou escuro é uma preferência local. A hospedagem pode processar dados técnicos de acesso. Não há publicidade ou patrocínio nesta edição.</p>
 <h2 id="correcoes">Correções</h2><p>A cada ${rules.revisarEmDias} dias, o conteúdo entra na lista de revisão. Alertas de segurança e retratações têm prioridade. Mudanças relevantes devem constar no histórico do texto.</p>
 <p>Use o <a href="/?modal=contato" target="_blank" rel="noopener noreferrer">contato do Nexus</a>. Informe o título, o trecho e a referência que sustenta a correção. Não envie dados de pacientes.</p></article>`);
}
export function pages(input:unknown=records){
 const list=selectPublic(input);
 const out:Record<string,string>={'editorial/index.html':index(list),'editorial/criterios/index.html':policy()};
 for(const e of list)out[to(e).slice(1)+'index.html']=detail(e,list.filter(x=>x.slug!==e.slug).sort((a,b)=>Number(b.tema===e.tema)-Number(a.tema===e.tema)).slice(0,2));
 out['editorial/criterios.json']=JSON.stringify(rules);
 out['editorial/indice.json']=JSON.stringify(list.map(e=>({titulo:e.titulo,tema:e.tema,tipo:e.tipo,capa:host+root+'capas/'+e.slug+'.jpg',descricaoCapa:e.descricaoCapa,etapa:e.etapa,url:host+to(e),data:e.data,versao:e.versao,fontes:e.fontes.map(f=>f[1]),
 revisarEm:new Date(Date.parse(e.data)+rules.revisarEmDias*86400000).toISOString().slice(0,10)})));
 out['editorial/feed.xml']='<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Editorial Nexus Clínico</title><link>'+host+root+'</link><description>'+esc(lead)+'</description><language>pt-BR</language>'+list.map(e=>'<item><title>'+esc(e.titulo)+'</title><link>'+host+to(e)+'</link><description>'+esc(e.linha)+'</description><guid>'+host+to(e)+'</guid><pubDate>'+new Date(e.data+'T03:00:00Z').toUTCString()+'</pubDate></item>').join('')+'</channel></rss>';
 out['sitemap.xml']='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',root,root+'criterios/',...list.map(to)].map(p=>'<url><loc>'+host+p+'</loc></url>').join('')+'</urlset>';
 return out;
}
