import {describe,expect,it} from 'vitest';
import source from '../data/cid10.json';
import {addCid,containsCid,findCid,indexCid} from '../utils/cid10';

const list=indexCid(source);
const search=(q:string)=>findCid(list,q);
describe('CID-10 no SOAP',()=>{
  it('confere a versão e a integridade dos códigos da base local',()=>{
    expect(source.source).toContain('2008');
    expect(Object.keys(source.categories)).toHaveLength(2045);
    expect(list).toHaveLength(12451);
    expect(new Set(list.map(r=>r.compact)).size).toBe(list.length);
    expect(list.every(r=>/^[A-Z]\d{2}(?:\.\d)?$/.test(r.code)&&r.title.length>0&&
      Object.hasOwn(source.categories,r.compact.slice(0,3)))).toBe(true);
  });
  it('aceita a notação compacta e com ponto, com ou sem prefixo',()=>{
    for(const q of ['f411','F41.1',' CID-10 F41.1 ','CID F411']){
      expect(search(q).map(r=>r.title)).toEqual(['Ansiedade generalizada']);
    }
    expect(search('I10')[0].title).toBe('Hipertensão essencial (primária)');
    expect(search('F41').map(r=>r.code)).toEqual(['F41.0','F41.1','F41.2','F41.3','F41.8','F41.9']);
  });
  it('busca sem acentos, limita siglas e preserva os nomes da fonte',()=>{
    expect(search('panico')[0].code).toBe('F41.0');
    expect(search('ansiedade generalizada')[0].code).toBe('F41.1');
    expect(search('TAG').map(x=>x.code)).toEqual(['F41.1']);
    expect(search('depressao')[0].code).toMatch(/^F3[23]/);
    expect(search('bipolar').some(x=>x.code==='F31.1')).toBe(true);
    expect(search('TDAH')[0].code).toBe('F90.0');
    expect(search('F41.9')[0].title).toContain('não especificado');
    expect(search('hipertensao arterial')[0].code).toBe('I10');
    expect(search('')).toHaveLength(0);
    expect(search('zzzzyyyy')).toHaveLength(0);
  });
  it('considera variantes clínicas sem confundir com e sem',()=>{
    expect(search('depressão moderada').map(r=>r.code)).toEqual(expect.arrayContaining(['F32.1','F33.1']));
    expect(search('ansiedade não especificada').some(r=>r.code==='F41.9')).toBe(true);
    expect(search('bipolar mania sem sintomas psicóticos').map(r=>r.code)).toEqual(['F31.1']);
    expect(search('bipolar mania com sintomas psicóticos').map(r=>r.code)).toEqual(['F31.2']);
  });
  it('anexa apenas o item escolhido sem alterar o texto prévio',()=>{
    const row=search('F411')[0];
    const text=addCid('Texto livre',row);
    expect(text).toBe('Texto livre\nCID-10 F41.1 · Ansiedade generalizada');
    expect(addCid(text,row)).toBe(text);
    expect(containsCid('Registro F411',row)).toBe(true);
    expect(containsCid('Registro F41.10',row)).toBe(false);
    expect(containsCid('Registro F41.9',row)).toBe(false);
    expect(addCid('',row)).toBe('CID-10 F41.1 · Ansiedade generalizada');
  });
});
