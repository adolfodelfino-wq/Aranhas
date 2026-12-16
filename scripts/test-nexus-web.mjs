import {readFile} from 'node:fs/promises';
// Verifica o pacote web compilado usando apenas uma consulta sintética.
import assert from 'node:assert/strict';
import { preview } from 'vite';
import { chromium } from 'playwright-core';

const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } });
const origin = 'http://127.0.0.1:4173';
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  for (const width of [360, 390, 768, 1024, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(7500);
    const failures = [];
    page.on('pageerror', err => failures.push(err.message));
    await page.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === origin) return route.continue();
      if (!['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) failures.push(url.hostname);
      return route.abort();
    });
    await page.goto(origin);
    const main = page.locator('main');
    await main.getByRole('heading',{name:'Consulta em saúde mental'}).waitFor();
    for (const art of ['consulta','mente','ansiedade','depressao','psicoterapia']) {
      const img = main.locator('img[src="/assets/'+art+'.webp"]');
      await img.evaluate(el=>el.decode());
      assert.ok(await img.evaluate(async el=>{const actual=new Image();actual.src=el.currentSrc;await actual.decode();return actual.naturalWidth>=700}));
    }
    const palette = main.getByRole('radio');
    assert.equal(await palette.count(),4);
    const layers = main.locator('.nx-pigment img');
    assert.equal(await layers.count(), 4);
    await layers.evaluateAll(images => Promise.all(images.map(img => img.decode())));
    const geometry = () => page.evaluate(() =>
      [...document.querySelectorAll('.nx-hero, .nx-copy h1, .nx-copy p, .nx-start, .nx-scene, .nx-swatches, .nx-tool')]
        .map(el => {const {x,y,width,height} = el.getBoundingClientRect();return [x,y,width,height]}));
    const initial = await geometry();
    const colors = new Set();
    const active = main.locator('.nx-pigment img[data-visible=true]');
    for (const id of ['mata','lago','iris','argila']) {
      await main.locator('input[value="'+id+'"]').check();
      await main.locator('img[data-color="'+id+'"][data-visible=true]').waitFor({ state:'attached' });
      assert.deepEqual(await geometry(),initial);
      colors.add(await main.locator('.nx-start').evaluate(el=>getComputedStyle(el).getPropertyValue('--nx-hero-accent')));
      assert.deepEqual(await active.evaluate(el=>{const s=getComputedStyle(el);return [s.transitionDuration,s.transitionTimingFunction]}),['0.4s','ease-out']);
    }
    assert.equal(colors.size,4);
    await palette.last().press('ArrowLeft');
    await main.locator('img[data-color=iris][data-visible=true]').waitFor({state:'attached'});
    await palette.evaluateAll(inputs=>[3,0,1,2,1].forEach(i=>inputs[i].click()));
    await main.locator('img[data-color=lago][data-visible=true]').waitFor({state:'attached'});
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('img[data-color=lago]')).opacity==='1');
    assert.deepEqual(await geometry(),initial);
    await page.emulateMedia({reducedMotion:'reduce'});
    await palette.first().check();
    await main.locator('img[data-color=mata][data-visible=true]').waitFor({state:'attached'});
    assert.equal(await active.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
    await page.emulateMedia({reducedMotion:'no-preference'});
    console.log('Paletas e geometria verificadas em',width);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.ok(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await main.getByRole('button', {name:/Transtorno bipolar/}).click();
    const guide = origin + '/guias/transtorno-bipolar';
    await page.waitForURL(guide);
    await page.reload();
    const button = name => page.getByRole('button', {name, exact:true});
    await page.getByRole('button',{name:/Risco imediato/}).click();
    await page.getByRole('heading',{name:'Suspeita de intoxicação por lítio'}).waitFor();
    await page.getByRole('button',{name:/Risco imediato/}).click();
    await button('Depressão no TB II').click();
    await page.getByRole('heading', {name:'Depressão no TB II'}).waitFor();
    await button('Lamotrigina').click();
    await page.locator('dialog[open] table').waitFor();
    await page.keyboard.press('Escape');
    await button('Doses e titulação').click();
    await page.getByRole('searchbox').fill('litio');
    await page.locator('main details[open]').getByText('Quando coletar').waitFor();
    await button('Monitorização').click();
    await page.locator('main summary').first().click();
    await button('Comorbidades').click();
    assert.equal(await page.locator('.nx-matrix tbody tr').count(),9);
    await page.getByRole('searchbox').fill('compulsao');
    assert.equal(await page.locator('.nx-matrix tbody tr').count(),1);
    await button('Fontes').click();
    await page.getByRole('heading',{name:'Fontes e critérios'}).waitFor();
    await button('Fase clínica').click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link',{name:'Baixar PDF',exact:true}).click(),
    ]);
    assert.equal(download.suggestedFilename(), 'Fluxograma-TB-adultos.pdf');
    assert.equal(await download.failure(),null);
    const bytes = await readFile(await download.path());
    assert.equal(bytes.length,1420568);
    assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
    assert.ok(bytes.subarray(-80).toString().includes('%%EOF'));
    const png=await page.request.get(origin+'/Fluxograma-TB-adultos.png');
    assert.equal((await png.body()).subarray(1,4).toString(),'PNG');
    await button('Plano SOAP').click();
    const insert = button('Adicionar ao Plano e abrir SOAP');
    const plan = page.getByLabel('Conduta definida pelo médico');
    await plan.fill('Teste de integração');
    assert.equal(await insert.isDisabled(),true);
    const approval = page.getByRole('checkbox', {name:/Revisei a conduta/});
    await approval.check();
    await plan.fill('Registro sintético revisado');
    assert.equal(await insert.isDisabled(),true);
    await approval.check();
    await insert.click();
    await page.waitForURL(origin + '/soap');
    assert.equal(await page.locator('#soap-p-input').inputValue(), 'Registro sintético revisado');
    assert.deepEqual(await page.evaluate(() => Object.keys(localStorage).filter(k=>k.startsWith('nexus_'))), []);
    await page.reload();
    assert.equal(await page.locator('#soap-p-input').inputValue(), '');
    await button('Ativar modo escuro').click();
    await page.goto(origin+'/guias/ansiedade');
    await button('Ativar modo claro').waitFor();
    for(const title of ['Ansiedade','Depressão']){
      await page.locator('.nx-guide-tabs').getByText(title,{exact:true}).click();
      await main.getByRole('heading',{name:title,exact:true}).waitFor();
      assert.equal(await main.locator('.nx-chapters button').count(),6);
      for(const option of await main.locator('.nx-chapters button').all()) await option.click();
      const anx=title==='Ansiedade';
      if(anx){
        await button('Pânico e agorafobia').click();
        await button('Consultar doses · Pânico').click();
        assert.equal(await main.getByLabel('Filtrar por indicação').inputValue(),'Pânico');
        assert.equal(await main.locator('.nx-monograph').count(),3);
      }else{
        await button('Doses e titulação').click();
        assert.equal(await main.locator('.nx-monograph').count(),6);
      }
      await main.getByRole('searchbox').fill('sertralina');
      assert.equal(await main.locator('.nx-monograph[open] strong').textContent(),anx?'25 mg/dia':'50 mg/dia');
      await button('Monitorização').click();
      await button('Retirada gradual').click();
      await button('Rever resposta').click();
      assert.equal(await main.locator('.nx-chapters button').count(),3);
      await button('Comorbidades').click();
      assert.equal(await main.locator('.nx-matrix tbody tr').count(),10);
      await main.getByRole('searchbox').fill('gestacao e amamentacao');
      assert.equal(await main.locator('.nx-matrix tbody tr').count(),1);
      await button('Fontes').click();
      await main.getByRole('heading',{name:'Referências e critérios de uso'}).waitFor();
      assert.ok(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    await button('Escolher psicoterapia').click();
    await button('Há risco imediato').click();
    assert.equal(await page.locator('.nx-inputs').count(),0);
    await button('Sim, após avaliação').click();
    await page.locator('.nx-inputs select').first().selectOption({index:1});
    await page.locator('.nx-option input').first().check();
    await button('Preparar encaminhamento').click();
    assert.ok(await button('Copiar encaminhamento').isDisabled());
    await page.locator('.nx-clinical input[type="checkbox"]').check();
    assert.ok(await button('Copiar encaminhamento').isEnabled());
    await button('Ativar modo claro').click();
    await page.goto(origin+'/escalas/phq-9');
    await page.locator('#scale-choice').waitFor();
    assert.equal(await page.locator('#scale-choice option').count(),21);
    await page.locator('#scale-choice').selectOption('mdq');
    await page.waitForURL(origin+'/escalas/mdq');
    await page.locator('#scale-choice').selectOption('phq-9');
    await button('Autoaplicação').click();
    for(let n=1;n<=9;n++) await page.locator('[data-self-question="q'+n+'"]').nth(1).click();
    await main.getByText('Resultado incluído no Objetivo').waitFor();
    await page.locator('nav button:visible,aside button:visible').filter({hasText:'SOAP'}).first().click();
    const objective=page.locator('#soap-o-input');
    const record=await objective.inputValue();
    assert.equal(record.match(/PHQ-9/g)?.length,1);
    assert.ok(record.includes('Item 9 positivo') && !record.includes('Patient Health') && !record.includes('tablet'));
    await page.goto(origin+'/eem');
    const ds=main.locator('button[data-domain]');
    await ds.first().waitFor();
    assert.equal(await ds.count(),13);
    for(const el of await ds.all()){
      const key=await el.getAttribute('data-domain');
      if(await el.getAttribute('aria-expanded')!=='true') await el.click();
      const note=main.locator('textarea[data-eem-note="'+key+'"]');
      await note.fill('Observação sintética '+key);
      assert.equal(await note.inputValue(),'Observação sintética '+key);
    }
    await page.waitForFunction(()=>document.querySelector('#eem-generated-summary')?.value.match(/Observação sintética/g)?.length===13);
    const narrative=await main.locator('#eem-generated-summary').inputValue();
    assert.equal(narrative.match(/Observação sintética/g)?.length,13);
    await button('Inserir no Objetivo').first().click();
    assert.equal((await objective.inputValue()).match(/Observação sintética/g)?.length,13);
    await page.goto(origin);
    await main.locator('.nx-tool').filter({hasText:'Evolução'}).click();
    await main.getByRole('heading',{name:'Evolução longitudinal',exact:true}).waitFor();
    assert.deepEqual(failures, []);
    console.log('Nexus web validado em',width,'px');
    await page.close();
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
