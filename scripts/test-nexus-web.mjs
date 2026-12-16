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
