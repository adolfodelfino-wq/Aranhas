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
    for (const art of ['consulta','mente']) {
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
    await button('Fontes').click();
    await page.getByRole('heading',{name:'Fontes e critérios'}).waitFor();
    await button('Fase clínica').click();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link',{name:'Fluxograma',exact:true}).click(),
    ]);
    assert.equal(download.suggestedFilename(), 'Fluxograma-TB-adultos.png');
    assert.equal(await download.failure(),null);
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
    assert.deepEqual(failures, []);
    console.log('Nexus web validado em',width,'px');
    await page.close();
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
