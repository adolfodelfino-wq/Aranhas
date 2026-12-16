import sharp from 'sharp';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {selectPublic} from './site';
import catalog from './catalogo.json';

// Originais fora de public. Só as versões otimizadas entram no site.
export async function* covers(){
 const used=new Set<string>();
 for(const {slug} of selectPublic(catalog)){
   const src=await readFile(resolve('editorial/capas',slug+'.png'));
   const id=createHash('sha256').update(src).digest('hex');
   if(used.has(id))throw Error('Capa repetida no editorial: '+slug);
   used.add(id);
   const image=sharp(src);
   const {width,height}=await image.metadata();
   if(!width||!height||width<1200||width!==height*2)throw Error('A capa precisa ter proporção 2:1 e ao menos 1200 px de largura: '+slug);
   const path='editorial/capas/'+slug;
   for(const size of [480,960,1600]){
     const source=await image.clone().resize(size).webp({quality:83}).toBuffer();
     yield {fileName:path+'-'+size+'.webp',source};
   }
   yield {fileName:path+'.jpg',source:await image.clone().resize(1200).jpeg({quality:85,progressive:true}).toBuffer()};
 }
}
