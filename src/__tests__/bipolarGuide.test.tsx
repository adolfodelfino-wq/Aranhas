import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { buildCanonicalPath, parseCurrentLocation } from '../utils/navigation';
import { isPublicWeb } from '../utils/publicWeb';
import BipolarGuide, { filterSheets, SafetyPanel } from '../components/BipolarGuide';
import { phases, drugs, monitor, comorbidities, sources } from '../data/bipolarGuide';

describe('Guia clínico de transtorno bipolar', () => {
  it('mantém links diretos e o modo de autoaplicação', () => {
    expect(buildCanonicalPath('bipolar')).toBe('/guias/transtorno-bipolar');
    try {
      for (const pathname of ['/guias/transtorno-bipolar/', '/bipolaridade']) {
        vi.stubGlobal('window', { location: { pathname, search: '?mode=patient' } });
        expect(parseCurrentLocation()).toMatchObject({view:'bipolar', isPatientMode:true});
      }
    } finally { vi.unstubAllGlobals(); }
  });
  it('resolve as referências e fichas de cada fase', () => {
    expect(phases).toHaveLength(6);
    expect(drugs).toHaveLength(8);
    for (const item of [...phases,...drugs,...monitor,...comorbidities]) {
      for (const id of item.refs) expect(sources[id][2]).toMatch(/^https:\/\//);
    }
    for (const p of phases) for (const id of p.drugs) expect(drugs.some(d=>d.key===id)).toBe(true);
    expect(filterSheets(drugs,'litio')[0].key).toBe('li');
    expect(filterSheets(drugs,'depakote')[0].key).toBe('dv');
  });
  it('exibe a emergência e o fluxograma sem registrar conduta', () => {
    const save = vi.fn();
    const html = renderToStaticMarkup(<BipolarGuide onPlan={save}/>);
    expect(html).toContain('Risco imediato');
    expect(html).toContain('/Fluxograma-TB-adultos.png');
    expect(save).not.toHaveBeenCalled();
  });
  it('oferece as três matrizes externas, sem parâmetros clínicos, e distingue hipomania', () => {
    const html = renderToStaticMarkup(<SafetyPanel phase="Hipomania"/>);
    expect(html).toContain('não apresenta matriz própria para hipomania');
    const urls = Array.from(html.matchAll(/href="(https:\/\/u-reach.org[^"]+)"/g), m => m[1]);
    expect(urls).toEqual(['mania_mixed', 'bipolar_depression', 'maintenance']
      .map(k => 'https://u-reach.org/ebibd/dashboard?age_group=' + k)
      .concat('https://u-reach.org/ebibd/ranking'));
    for (const d of drugs) expect(html).toContain(d.title);
    expect(html).toContain('noopener noreferrer');
  });
  it('isola a versão web do fluxo habitual', () => {
    expect(isPublicWeb('nexusclinico.com.br','production')).toBe(true);
    expect(isPublicWeb('www.nexusclinico.com.br','production')).toBe(true);
    expect(isPublicWeb('preview.test','public-web')).toBe(true);
    expect(isPublicWeb('localhost','development')).toBe(false);
  });
});
