import {it,expect} from 'vitest';
import {therapyOptions,paths,links} from '../data/clinicalPaths';
import {MDQ_SCALE} from '../data/additionalScalesData';
import {scaleNote} from '../utils/scaleNote';
import {ALL_SCALES} from '../data/scalesData';
it('confere cada referência dos guias e do encaminhamento',()=>{
 const ids=[...Object.values(paths).flatMap(chapters=>chapters.flatMap(c=>c.refs)),...therapyOptions.flatMap(o=>o[4].split(' '))];
 for(const id of ids) expect(links[id]?.[1]).toMatch(/^https:/);
});
it('exige simultaneidade e prejuízo no MDQ sem somar os dois critérios',()=>{
 const answers=Object.fromEntries(Array.from({length:13},(_,i)=>['q'+(i+1),Number(i<7)]));
 const run=(samePeriod:number,impact:number)=>MDQ_SCALE.calculateResult({...answers,samePeriod,impact});
 expect(MDQ_SCALE.calculateResult(answers).isComplete).toBe(false);
 expect(run(0,3).classification).not.toContain('positivo');
 expect(run(1,1).classification).not.toContain('positivo');
 expect(run(1,2).classification).toContain('positivo');
 expect(run(1,3).totalScore).toBe(7);
});
it('registra apenas uma sigla e preserva o alerta de segurança no PHQ-9',()=>{
 const phq=ALL_SCALES.find(s=>s.id==='phq-9')!;
 const result=phq.calculateResult(Object.fromEntries(phq.questions.map(q=>[q.id,1])));
 const note=scaleNote({...result,isSelfAdministered:true},'PHQ-9');
 expect(note.match(/PHQ-9/g)).toHaveLength(1);
 expect(note).toContain('Item 9 positivo');
});
