import {describe,it,expect} from 'vitest';
import {pages,selectPublic,digest} from '../../editorial/site';
import catalog from '../../editorial/catalogo.json';
const sample=catalog.find(item=>item.etapa==='bibliografia')!;
const post={...sample,etapa:'publicado',impacto:'Reforça a prática',chave:'Comentário',corpo:[['Estudo','Resultados']],limite:'Amostra',aps:'Interpretação',nota:'Acesso ao resumo'};
const approval={data:post.data,versao:post.versao,responsavel:'Exemplo',sha256:digest(post)};
describe('Editorial público',()=>{
 it('omite minutas e retiradas até no índice, feed e sitemap',()=>{
  const output=JSON.stringify(pages([{etapa:'rascunho',titulo:'NUNCA_INDEXAR'},{etapa:'retirado',slug:'NUNCA_INDEXAR'},sample]));
  expect(output).not.toContain('NUNCA_INDEXAR');
 });
 it('exige aprovação da versão em questão e recusa alterações posteriores',()=>{
   expect(()=>selectPublic([post])).toThrow();
   expect(()=>selectPublic([{...post,aprovacao:{...approval,versao:post.versao+1}}])).toThrow();
   expect(()=>selectPublic([{...post,aps:'Outro texto',aprovacao:approval}])).toThrow();
   expect(selectPublic([{...post,aprovacao:approval}])).toHaveLength(1);
 });
 it('não confunde ficha com texto aprovado e escapa o conteúdo',()=>{
  const out=pages([{...sample,titulo:'<script>teste</script>'}]);
  expect(out['editorial/index.html']).toContain('&lt;script&gt;teste');
  expect(out['editorial/'+sample.slug+'/index.html']).toContain('aguarda revisão');
  expect(()=>selectPublic([{...sample,corpo:post.corpo}])).toThrow();
 });
 it('recusa fonte insegura, duplicatas e mudança sem histórico',()=>{
  expect(()=>pages([{...sample,fontes:[['Inválida','javascript:void(0)']]}])).toThrow();
  expect(()=>pages([sample,sample])).toThrow();
  expect(()=>pages([{...sample,versao:2,historico:[]}])).toThrow();
 });
 it('publica capas próprias com descrição, tamanhos responsivos e prévia de link',()=>{
  const out=pages();
  const index=JSON.parse(out['editorial/indice.json']) as {capa:string}[];
  expect(new Set(index.map(i=>i.capa)).size).toBe(catalog.length);
  for(const entry of catalog){
    const html=out['editorial/'+entry.slug+'/index.html'];
    expect(html).toContain('/editorial/capas/'+entry.slug+'.jpg');
    expect(html).toContain('alt="'+entry.descricaoCapa+'"');
    expect(out['editorial/index.html']).toContain(entry.slug+'-480.webp 480w');
  }
 });
 it('mantém a correção junto do estudo de ansiedade generalizada',()=>{
  const html=pages()['editorial/psicoterapias-ansiedade-generalizada/index.html'];
  expect(html).toContain('5.048 participantes');
  expect(html).toContain('2814283');
  expect(html).toContain('Correção da publicação original');
 });
 it('mostra o ANTLER com números consistentes e sem aviso de preparação',()=>{
   const html=pages()['editorial/antidepressivos-e-recaida/index.html'];
   expect(html).toContain('92 de 238 participantes');
   expect(html).toContain('135 de 240 participantes');
   expect(html).toContain('39%');
   expect(html).toContain('56%');
   expect(html).not.toContain('aguarda revisão');
   expect(html).toContain('O que muda na APS?');
   expect(selectPublic(catalog).filter(row=>row.etapa==='publicado').length).toBeGreaterThanOrEqual(1);
 });
 it('rejeita gráficos com mais eventos que participantes',()=>{
   const target=catalog.find(item=>item.slug==='antidepressivos-e-recaida')!;
   const {aprovacao,...data}=target;
   const modified={...data,comparacao:{...data.comparacao,grupos:[{nome:'A',total:5,eventos:6},{nome:'B',total:5,eventos:2}]}};
   expect(()=>pages([{...modified,aprovacao:{...aprovacao,sha256:digest(modified)}}])).toThrow();
 });
 it('mantém o DiaDeM na página, com os gráficos e fluxos aprovados e sem PDF',()=>{
   const out=pages();
   const slug='depressao-diabetes-diadem';
   const html=out['editorial/'+slug+'/index.html'];
   expect(out['editorial/index.html']).toContain('/editorial/'+slug+'/');
   expect(html.match(/class="plot\b/g)).toHaveLength(4);
   expect(html.match(/class="flow"/g)).toHaveLength(2);
   expect(html).toContain('versão 0.2');
   expect(html).toContain('PMID 43139047');
   expect(html).not.toMatch(/\.pdf|<iframe|MINUTA PARA REVISÃO/i);
   const item=catalog.find(row=>row.slug===slug)!;
   const {aprovacao,...data}=item;
   const changed={...data,edicaoIlustrada:'0'.repeat(64)};
   expect(()=>pages([{...changed,aprovacao:{...aprovacao,sha256:digest(changed)}}])).toThrow();
 });
 it('mantém o gráfico e a errata da metanálise na mesma versão do boletim',()=>{
   const slug='escitalopram-fluoxetina';
   const out=pages();
   const html=out['editorial/'+slug+'/index.html'];
   for (const value of ['1,62 (1,21 a 2,18)','0,60','43057281','hipotética','19 apresentaram alto risco de viés','depressão bipolar']) expect(html).toContain(value);
   for (const path of ['editorial/index.html','editorial/feed.xml','sitemap.xml']) expect(out[path]).toContain(slug);
   const {aprovacao,...data}=catalog.find(row=>row.slug===slug)!;
   const changed={...data,edicaoIlustrada:'0'.repeat(64)};
   expect(()=>pages([{...changed,aprovacao:{...aprovacao,sha256:digest(changed)}}])).toThrow();
 });
 it('separa o editorial da aplicação clínica',()=>{
  for(const [name,html] of Object.entries(pages())){
   if(name.endsWith('.html')){
    expect(html).not.toContain('/src/main');
    expect(html).toContain('rel="canonical"');
    expect(html).toContain('Adolfo Aranha · MÉDICO · CRM/RS 60026');
    expect(html).not.toContain('adsbygoogle');
   }
  }
 });
});
