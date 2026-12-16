import {describe,it,expect} from 'vitest';
import {pages,selectPublic,digest} from '../../editorial/site';
import catalog from '../../editorial/catalogo.json';
const sample=catalog[0];
const post={...sample,etapa:'publicado',impacto:'Reforça a prática',chave:'Comentário',corpo:[['Estudo','Resultados']],limite:'Amostra',aps:'Interpretação',nota:'Acesso ao resumo'};
const approval={data:post.data,versao:1,responsavel:'Exemplo',sha256:digest(post)};
describe('Editorial público',()=>{
 it('omite minutas e retiradas até no índice, feed e sitemap',()=>{
  const output=JSON.stringify(pages([{etapa:'rascunho',titulo:'NUNCA_INDEXAR'},{etapa:'retirado',slug:'NUNCA_INDEXAR'},sample]));
  expect(output).not.toContain('NUNCA_INDEXAR');
 });
 it('exige aprovação da versão em questão e recusa alterações posteriores',()=>{
   expect(()=>selectPublic([post])).toThrow();
   expect(()=>selectPublic([{...post,aprovacao:{...approval,versao:2}}])).toThrow();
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
  expect(()=>pages([{...sample,versao:2}])).toThrow();
 });
 it('separa o editorial da aplicação clínica',()=>{
  for(const [name,html] of Object.entries(pages())){
   if(name.endsWith('.html')){
    expect(html).not.toContain('/src/main');
    expect(html).toContain('rel="canonical"');
    expect(html).not.toContain('adsbygoogle');
   }
  }
 });
});
