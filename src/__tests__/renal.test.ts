import {describe,it,expect} from 'vitest';
import {acuteKidney as aki,categoryA,categoryG,kidneyCourse as course,readNumber,stableGfr} from '../utils/renal';
import {calculateEgfr} from '../utils/calculators';

describe('Função estável em adultos',()=>{
  it('respeita unidades e a vírgula decimal sem substituir ausências',()=>{
    expect(readNumber(' 1,34 ')).toBe(1.34);
    expect(readNumber('0',true)).toBe(0);
    for (const s of ['0','', '1,1.2','-1','1 mg','2e3','NaN']) expect(readNumber(s)).toBeUndefined();
  });
  it('CKD-EPI 2021 por creatinina ou pela equação combinada',()=>{
    expect(stableGfr(1,50,'male')?.gfr).toBeCloseTo(91.69148,4);
    expect(stableGfr(1,50,'male',1)?.gfr).toBeCloseTo(88.14399,4);
    expect(stableGfr(.6,45,'female',.6)?.gfr).toBeCloseTo(123.76816,4);
    expect(calculateEgfr(1,50,'male').value).toBe(92);
  });
  it('exige idade adulta e medidas válidas',()=>{
    expect(stableGfr(1,17,'male')).toBeNull();
    expect(stableGfr(0,40,'female')).toBeNull();
    expect(stableGfr(1,40,'female',0)).toBeNull();
  });
  it('classifica G e A antes de arredondar',()=>{
    expect([90,89.99,60,59.9,45,44.8,30,29.9,15,14.9].map(categoryG)).toEqual(['G1','G2','G2','G3a','G3a','G3b','G3b','G4','G4','G5']);
    expect([0,29.9,30,300,300.1].map(categoryA)).toEqual(['A1','A1','A2','A2','A3']);
  });
});
describe('LRA · KDIGO 2012',()=>{
  it('não infere alteração aguda de um único exame',()=>{
    expect(aki({current:5}).stage).toBeNull();
    expect(aki({current:5,recent:5}).stage).toBe(0);
    expect(aki({current:4,recent:3.7}).stage).toBe(3);
    expect(aki({current:1.4,recent:1.1}).stage).toBe(1);
    expect(aki({current:1.4,baseline:1.1}).stage).toBe(0);
    expect(aki({current:0.6,recent:0.4}).stage).toBe(1);
  });
  it('respeita as razões e considera o maior estágio',()=>{
    expect([1.49,1.5,1.99,2,2.99,3].map(current=>aki({current,baseline:1}).stage)).toEqual([0,1,1,2,2,3]);
    expect(aki({current:1.5,baseline:1,urine:0,hours:12})).toMatchObject({stage:3,crStage:1,uStage:3});
    expect(aki({acuteRrt:true}).stage).toBe(3);
  });
  it('não preenche diurese ou peso ausentes',()=>{
    expect(aki({hours:12}).stage).toBeNull();
    expect(aki({hours:12,urine:1}).stage).toBeNull();
    expect(aki({hours:5,urine:0}).stage).toBeNull();
    expect(aki({hours:6,urine:0}).stage).toBe(1);
  });
  it('limiares estritos de débito e inclusivos de duração',()=>{
    const stage=(hours:number,urine:number)=>aki({weight:70,hours,urine}).stage;
    expect(stage(6,210)).toBe(0);
    expect(stage(6,209)).toBe(1);
    expect(stage(12,419)).toBe(2);
    expect(stage(24,504)).toBe(2);
    expect(stage(24,503)).toBe(3);
  });
});
describe('DRA · consenso de 2021',()=>{
  it('exige temporalidade e dados suficientes',()=>{
    expect(course({followGfr:35}).compatible).toBeNull();
    expect(course({recentChange:true}).compatible).toBeNull();
    expect(course({recentChange:true,priorGfr:45,followGfr:45}).compatible).toBe(false);
    expect(course({recentChange:true,injury:true}).compatible).toBe(true);
    expect(course({recentChange:true,kidneyDamage:true}).compatible).toBe(true);
  });
  it('usa queda relativa ≥35% e aumento estritamente >50%',()=>{
    expect(course({recentChange:true,priorGfr:40,followGfr:26}).compatible).toBe(true);
    expect(course({recentChange:true,priorGfr:120,followGfr:85}).compatible).toBe(false);
    expect(course({recentChange:true,priorCr:1,followCr:1.5}).compatible).toBe(false);
    expect(course({recentChange:true,priorCr:1,followCr:1.51}).compatible).toBe(true);
  });
});
