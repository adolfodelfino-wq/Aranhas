import {describe,it,expect} from 'vitest';
import {parseDailyDose,projectTaper} from '../utils/bzdConsultation';
import {BZD_DATABASE} from '../utils/benzodiazepineTapering';

describe('Projeção exibida na consulta',()=>{
  it('aceita vírgula e ponto sem interpretar textos e valores inválidos como doses',()=>{
    expect(parseDailyDose('0,125')).toBe(0.125);
    expect(parseDailyDose(' 1.5 ')).toBe(1.5);
    for(const text of ['','0','0,','-1','.','1e2','0,5 mg','0.5.0','1000','NaN']){
      expect(parseDailyDose(text)).toBeNull();
    }
  });
  it('distingue o limite da simulação de uma prescrição de dose final',()=>{
    const plan=projectTaper('clonazepam',2,'maudsley_hyperbolic',10,3)!;
    expect(plan.rows).toHaveLength(10);
    expect(plan.elapsed).toBe(30);
    expect(plan.rows[0].source).toBe(1.8);
    expect(plan.rows.at(-1)!.source).toBe(0.7);
    expect(plan.soap).not.toContain('0,1 mg/dia');
    expect(plan.patient).not.toContain('0,1 mg/dia');
    expect(plan.soap).not.toMatch(/pactuad/i);
  });
  it('não projeta aumento nem suspensão se a apresentação impede novas reduções',()=>{
    expect(projectTaper('clonazepam',0.05,'maudsley_hyperbolic',10,3)!.rows).toHaveLength(0);
    expect(projectTaper('diazepam',10,'maudsley_ashton_switch',10,3)).toBeNull();
    expect(projectTaper('diazepam',0,'direct_taper',10,3)).toBeNull();
    expect(projectTaper('diazepam',10,'direct_taper',20,1)!.rapid).toBe(true);
  });
  it('mantém as duas medicações e os mesmos totais em todas as saídas',()=>{
    const plan=projectTaper('alprazolam',1,'maudsley_ashton_switch',10,3)!;
    expect(plan.rows[0].amounts).toEqual(['Alprazolam 0,5 mg/dia','Diazepam 10 mg/dia']);
    expect(plan.rows[1].amounts).toEqual(['Alprazolam sem dose nesta etapa','Diazepam 20 mg/dia']);
    for(const row of plan.rows){
      for(const text of [plan.patient,plan.soap])expect(text).toContain(row.period+' · '+row.amounts.join(' + '));
    }
  });
  it('mantém as projeções positivas e sem saltos maiores que 25% em duas semanas nos benzodiazepínicos',()=>{
    for(const drug of Object.values(BZD_DATABASE).filter(d=>d.category==='benzodiazepine')){
      for(const pct of [5,10,15,20,25])for(const weeks of [1,2,3,4]){
        for(const strategy of ['maudsley_hyperbolic','direct_taper','maudsley_ashton_switch'] as const){
          const plan=projectTaper(drug.id,drug.equivalentTo10mgDiazepam,strategy,pct,weeks);
          if(!plan)continue;
          const values=[10,10];
          for(const row of plan.rows){
            const amount=row.source*10/drug.equivalentTo10mgDiazepam+row.diazepam;
            expect(amount).toBeGreaterThan(0);
            expect(amount).toBeLessThanOrEqual(values.at(-1)!+1e-6);
            expect(amount).toBeGreaterThanOrEqual(values.at(weeks===1?-2:-1)!*0.75-1e-6);
            values.push(amount);
          }
        }
      }
    }
  });
});
