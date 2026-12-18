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
      failures.push(url.hostname);
      return route.abort();
    });
    await page.emulateMedia({colorScheme:'light'});
    await page.goto(origin);
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    await page.getByRole('button',{name:'Ativar modo claro',exact:true}).waitFor();
    const main = page.locator('main');
    await main.getByRole('heading',{name:'Consulta em saúde mental'}).waitFor();
    for (const art of ['nexus-vale','mente','ansiedade','depressao','psicoterapia']) {
      const img = main.locator('img[src="/assets/'+art+'.webp"]');
      await img.evaluate(el=>el.decode());
      assert.ok(await img.evaluate(async el=>{const actual=new Image();actual.src=el.currentSrc;await actual.decode();return actual.naturalWidth>=700}));
    }
    const hero=main.locator('.nx-hero');
    assert.equal(await hero.locator('input[type="radio"],.nx-swatches,.nx-pigment').count(),0);
    assert.equal(await hero.locator('img').count(),1);
    assert.ok(await hero.evaluate(el=>{
      const box=el.getBoundingClientRect();
      const img=el.querySelector('img').getBoundingClientRect();
      const button=el.querySelector('button').getBoundingClientRect();
      const markStart=img.x+img.width*.52,markEnd=img.x+img.width*.92;
      return img.height>100 && Math.abs(img.width/img.height-2021/778)<.02 &&
        markStart>box.left && markEnd<box.right && img.top>=box.top-1 &&
        (button.right<markStart || button.bottom<=img.top+2) &&
        !performance.getEntriesByType('resource').some(r=>r.name.includes('/assets/hero/'));
    }));
    console.log('Monograma e ilustração visíveis em',width);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.ok(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    const checkType = async () => {
      await page.evaluate(async()=>{await document.fonts.ready});
      assert.ok(await page.evaluate(()=>[...document.fonts].some(font=>font.family.includes('Source Sans 3') && font.status==='loaded')));
      assert.equal(await page.locator('.font-mono').count(),0);
      assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('main *,header *,footer *,nav *')).filter(el=>el.getClientRects().length && /monospace|jetbrains|courier/i.test(getComputedStyle(el).fontFamily)).map(el=>el.tagName).slice(0,5)),[]);
      assert.ok(await page.locator('.nx-top-row').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    };
    await checkType();
    assert.equal(await page.locator('.nx-top img.nx-mark').getAttribute('src'),'/nexus.svg');
    await page.locator('.nx-mark').first().evaluate(img=>img.decode());
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute("content"),'https://nexusclinico.com.br/assets/nexus-clinico-aps.jpg');
    if (width<768) await page.getByRole('button',{name:'Abrir busca'}).click();
    else await page.keyboard.press('Control+k');
    await page.getByLabel('Buscar no Nexus').fill('filtracao');
    await page.locator('.nx-matches button').filter({hasText:'CKD-EPI'}).click();
    await page.waitForURL(origin+'/calculadoras/egfr');
    const rn=main.locator('.renal-work');
    await rn.waitFor();
    if(width===360) await page.setViewportSize({width:320,height:780});
    const renalWidth=async()=>{
      const spill=await rn.evaluate(root=>[root,...root.querySelectorAll('.rn-card,.rn-out,.rn-modes button,.rn-pair,.rn-note,.rn-field,.rn-actions button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth,el.clientWidth]));
      assert.deepEqual(spill,[]);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    };
    const fillRenal=(key,value)=>rn.locator('#rn-'+key).fill(value);
    const renalMode=name=>rn.getByRole('button',{name,exact:true}).click();
    assert.equal(await rn.locator('.rn-note').count(),0);
    await fillRenal('age','50');
    await rn.locator('#rn-sex').selectOption('male');
    await fillRenal('cr','1');
    await fillRenal('cys','1');
    await fillRenal('rac','30');
    assert.equal(await rn.locator('.rn-note').count(),0);
    await rn.locator('#rn-stable').check();
    assert.match(await rn.locator('.rn-out').innerText(),/G2 · A2/);
    await renalWidth();
    await renalMode('Lesão aguda');
    await fillRenal('current','1,4');
    await fillRenal('recent','1,1');
    assert.match(await rn.locator('.rn-out').innerText(),/estágio 1/);
    await fillRenal('hours','12');
    assert.equal(await rn.locator('.rn-note').count(),0);
    await fillRenal('urine','0');
    assert.match(await rn.locator('.rn-out').innerText(),/estágio 3/);
    assert.doesNotMatch(await rn.locator('.rn-note').innerText(),/CKD-EPI|2026/);
    for(const s of await rn.locator('details summary').all()) await s.click();
    await fillRenal('oldCys','1');
    await fillRenal('newCys','1,5');
    await fillRenal('urine','500');
    await fillRenal('weight','70');
    assert.match(await rn.locator('.rn-out').innerText(),/estágio 1/);
    assert.match(await rn.locator('.rn-note').innerText(),/Cistatina C de 1 para 1,5 mg/);
    await renalMode('Inserir no SOAP');
    await rn.getByText('Inserido no Objetivo.',{exact:true}).waitFor();
    await renalWidth();
    await renalMode('Evolução e DRA');
    await fillRenal('priorGfr','40');
    await fillRenal('followGfr','26');
    await rn.locator('#rn-new').check();
    assert.match(await rn.locator('.rn-note').innerText(),/Compatível com DRA/);
    await renalWidth();
    await renalMode('Limpar esta avaliação');
    assert.equal(await rn.locator('.rn-note').count(),0);
    await page.locator('nav button:visible,aside button:visible').filter({hasText:'SOAP'}).first().click();
    await page.locator('#soap-o-input').waitFor({state:'attached'});
    const renalNote=await page.locator('#soap-o-input').inputValue();
    assert.match(renalNote,/LRA estágio 1/);
    assert.doesNotMatch(renalNote,/2026|CKD-EPI|Compatível com DRA/);
    await page.goBack();
    await rn.waitFor();
    await page.getByRole('button',{name:'Ativar modo claro',exact:true}).click();
    await renalWidth();
    await page.getByRole('button',{name:'Ativar modo escuro',exact:true}).click();
    if(width===360){await page.setViewportSize({width,height:900});await renalWidth()}
    console.log('Renal validado em',width===360?'320 e 360':width);
    if(width<768){
      await page.locator('.nx-calc-choice').waitFor();
      assert.equal(await page.locator('.nx-calc-choice').inputValue(),'egfr');
      await page.locator('.nx-calc-choice').selectOption('antidepressant');
    }else{
      await page.locator('button[aria-selected=true]').filter({hasText:/TFG|CKD|Renal|Filtração/i}).first().waitFor();
      await page.locator('.nx-calc-tabs button').first().click();
    }
    const sw=main.locator('.nx-switch');
    await sw.waitFor();
    const current=sw.locator('#sw-current'),target=sw.locator('#sw-target');
    const noSpill=async()=>{
      await page.evaluate(()=>document.fonts.ready);
      const spill=await sw.evaluate(el=>{
        const nodes=[el,...el.querySelectorAll('div,section,select,input,button,table,tr,td,th,h2,h3,p,li')];
        return nodes.filter(e=>{
          const b=e.getBoundingClientRect();
          return b.width>0&&(b.left< -1||b.right>innerWidth+1||e.scrollWidth>e.clientWidth+2);
        }).map(e=>[e.tagName,e.className,e.scrollWidth,e.clientWidth]).slice(0,6);
      });
      assert.deepEqual(spill,[],JSON.stringify({width,spill}));
      assert.ok(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    };
    await noSpill();
    await sw.getByRole('button',{name:'Ver equivalências'}).click();
    assert.ok(await sw.locator('.sw-equivalence tbody tr').count()>=10);
    await noSpill();
    await sw.getByRole('button',{name:'Ocultar equivalências'}).click();
    await sw.locator('#sw-dose').fill('');
    await sw.locator('#sw-error').waitFor();
    assert.equal(await sw.locator('.sw-plan,.sw-summary,.sw-notes').count(),0);
    assert.ok(await sw.locator('.sw-swap').isDisabled());
    await sw.locator('#sw-dose').fill('100');
    await target.selectOption('paroxetina');
    await sw.locator('.sw-timeline tbody tr').first().waitFor();
    await noSpill();
    await sw.getByRole('button',{name:'Inverter medicamentos'}).click();
    assert.equal(await current.inputValue(),'paroxetina');
    assert.equal(await target.inputValue(),'sertralina');
    await current.selectOption('fluoxetina');
    await sw.locator('#sw-dose').fill('40');
    await target.selectOption('tranilcipromina');
    await sw.locator('.sw-risk[data-critical=true]').first().waitFor();
    const stages=sw.locator('.sw-timeline tbody tr');
    assert.ok(await stages.count()>=2);
    if(width<768){
      assert.equal(await sw.locator('.sw-timeline thead').isVisible(),false);
      assert.equal(await stages.first().locator('.sw-from b').textContent(),'Desmame · Fluoxetina');
      assert.equal(await stages.first().locator('.sw-to b').textContent(),'Introdução · Tranilcipromina');
      assert.ok(await stages.first().locator('.sw-from b').isVisible());
    }
    await noSpill();
    await target.selectOption('clomipramina');
    await sw.getByText('Sem cronograma automático para esta combinação',{exact:true}).waitFor();
    assert.equal(await sw.locator('.sw-timeline').count(),0);
    await noSpill();
    await current.selectOption('bupropiona');
    await target.selectOption('venlafaxina');
    await noSpill();
    if(width===360){
      await page.setViewportSize({width:320,height:700});
      await page.locator('.nx-mode').click();
      await current.selectOption('fluoxetina');
      await target.selectOption('tranilcipromina');
      await sw.getByRole('button',{name:'Ver equivalências'}).click();
      await noSpill();
      await page.locator('.nx-mode').click();
      await page.setViewportSize({width,height:900});
    }
    console.log('Troca de antidepressivos validada em',width);
    await page.goto(origin+'/calculadoras/benzodiazepine');
    const bz=main.locator('.bz-work');
    await bz.waitFor();
    const assertBz=async()=>{
      const spill=await bz.evaluate(el=>[el,...el.querySelectorAll('section,div,button,li,summary,label,fieldset,input,select')].filter(n=>{
        const b=n.getBoundingClientRect();
        return b.width&&(b.x < -1||b.right>innerWidth+1||n.scrollWidth>n.clientWidth+2);
      }).map(n=>[n.tagName,n.className,n.clientWidth,n.scrollWidth]).slice(0,6));
      assert.deepEqual(spill,[],JSON.stringify({width,spill}));
      assert.ok(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    };
    const bzDose=bz.locator('#bzd-dose-input');
    const bzDrug=bz.locator('#bzd-drug-select');
    const bzMethod=bz.getByLabel('Estratégia de retirada');
    const bzPreset=bz.getByRole('button',{name:'10% · 3 sem.',exact:true});
    assert.equal(await bz.locator('.bz-steps').count(),0);
    await bzDose.fill('2');
    await bzPreset.click();
    assert.equal(await bz.locator('.bz-steps li').count(),10);
    assert.match(await bz.locator('.bz-steps li').first().innerText(),/1,8 mg/);
    for(const detail of await bz.locator('.bz-reference summary').all())await detail.click();
    await assertBz();
    await bzDose.fill('0');
    assert.equal(await bz.locator('.bz-actions,.bz-steps').count(),0);
    await bzDose.fill('0,5');
    await bzMethod.selectOption('direct_taper');
    await assertBz();
    await bzDrug.selectOption('zolpidem');
    assert.equal(await bzDose.inputValue(),'');
    assert.equal(await bzMethod.locator('option[value="maudsley_ashton_switch"]').count(),0);
    await bzDrug.selectOption('alprazolam');
    await bzDose.fill('1');
    await bzMethod.selectOption('maudsley_ashton_switch');
    await bzPreset.click();
    await bz.locator('.bz-patient summary').click();
    const both='Alprazolam 0,5 mg/dia + Diazepam 10 mg/dia';
    assert.ok((await bz.locator('.bz-script').innerText()).includes(both));
    if(width<768){
      await bz.getByRole('button',{name:'Ver cronograma'}).click();
      assert.equal(await page.evaluate(()=>document.activeElement?.id),'bz-preview');
      await bz.getByRole('button',{name:'Ajustar parâmetros'}).click();
      assert.equal(await page.evaluate(()=>document.activeElement?.id),'bz-parameters');
    }
    if(width===360)await page.setViewportSize({width:320,height:690});
    await assertBz();
    await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin});
    await bz.getByRole('button',{name:'Copiar orientação'}).click();
    await bz.getByText('Orientação copiada',{exact:true}).waitFor();
    assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes(both));
    await bz.getByRole('button',{name:'Inserir no plano SOAP'}).click();
    await bz.getByText('Inserido no SOAP',{exact:true}).waitFor();
    if(width===360)await page.setViewportSize({width,height:900});
    await page.getByRole('button',{name:'Ativar modo claro',exact:true}).click();
    await assertBz();
    await page.locator('nav button:visible,aside button:visible').filter({hasText:'SOAP'}).first().click();
    await page.locator('#soap-p-input').waitFor({state:'attached'});
    assert.ok((await page.locator('#soap-p-input').inputValue()).includes(both));
    await page.goto(origin);
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    console.log('BZD e temas validados em',width);
    await checkType();
    await page.getByRole('link',{name:'Nexus Clínico, página inicial'}).click();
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
    await checkType();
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
    await checkType();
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
    // A pesquisa é local. O navegador só baixa a tabela ao abrir o diálogo.
    assert.equal(await page.getByText('Assistente PEC',{exact:true}).count(),0);
    const priorObjective=await objective.inputValue();
    const cidOpen=main.locator('.cid-top-actions .cid-launch');
    const assessment=main.locator('#soap-a-input');
    await cidOpen.click();
    const cid=page.locator('dialog.cid-dialog[open]');
    const field=cid.getByRole('textbox');
    await field.fill('F41.1');
    await cid.locator('[data-code="F41.1"]').waitFor();
    const called=[];
    const inspectCidRequest=request=>{
      // Abrir a coluna do SOAP pode carregar a fonte local usada nos campos vazios.
      if(request.resourceType()==='font'&&request.method()==='GET'&&
        request.url()===origin+'/fonts/source-sans-3-italic.woff2')return;
      called.push(request.url());
    };
    page.on('request',inspectCidRequest);
    await field.fill('termo_sintetico_48');
    await cid.getByText(/Nenhum resultado/).waitFor();
    await field.fill('panico');
    await cid.locator('[data-code="F41.0"]').waitFor();
    await field.fill('F411');
    assert.equal(await cid.locator('li').count(),1);
    assert.ok(await cid.evaluate(el=>[el,...el.querySelectorAll('div,li,button')].every(n=>
      n.scrollWidth<=n.clientWidth+2&&n.getBoundingClientRect().right<=window.innerWidth+1)));
    await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin});
    await cid.getByRole('button',{name:'Copiar código F41.1'}).click();
    await cid.getByText('Copiado',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'F41.1');
    assert.equal(await assessment.inputValue(),'');
    await cid.getByRole('button',{name:'Inserir F41.1 na Avaliação'}).click();
    await assessment.waitFor();
    assert.ok(await assessment.evaluate(el=>document.activeElement===el&&el.selectionStart===el.value.length));
    assert.equal(await assessment.inputValue(),'CID-10 F41.1 · Ansiedade generalizada');
    assert.equal(await main.locator('#soap-o-input').inputValue(),priorObjective);
    await assessment.fill('Texto sintético de avaliação\nCID-10 F41.1 · Ansiedade generalizada');
    await main.locator('.cid-assessment .cid-launch').click();
    assert.equal(await field.inputValue(),'');
    await field.fill('TAG');
    assert.ok(await cid.getByRole('button',{name:'F41.1 já inserido'}).isDisabled());
    await field.fill('I10');
    await cid.getByRole('button',{name:'Inserir I10 na Avaliação'}).click();
    assert.equal(await assessment.inputValue(),'Texto sintético de avaliação\nCID-10 F41.1 · Ansiedade generalizada\nCID-10 I10 · Hipertensão essencial (primária)');
    await main.locator('.cid-assessment .cid-launch').click();
    await field.fill('bipolar');
    await cid.locator('[data-code="F31.1"]').waitFor();
    await page.keyboard.press('Escape');
    await cid.waitFor({state:'hidden'});
    page.off('request',inspectCidRequest);
    assert.deepEqual(called,[]);
    assert.ok(!/F31/.test(await assessment.inputValue()));
    await main.getByRole('button',{name:'Copiar Avaliação'}).click();
    await page.waitForFunction(async()=>await navigator.clipboard.readText()===document.getElementById('soap-a-input').value);
    await main.locator('.cid-top-actions').getByRole('button',{name:'Copiar SOAP'}).click();
    await page.waitForFunction(async()=>{const value=await navigator.clipboard.readText();return value.includes('F41.1')&&value.includes('I10')&&value.includes('Observação sintética')});
    assert.ok(await main.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    console.log('CID validado sem chamadas de busca em',width);

    await page.goto(origin);
    await main.locator('.nx-tool').filter({hasText:'Evolução'}).click();
    await main.getByRole('heading',{name:'Evolução longitudinal',exact:true}).waitFor();
    await page.goto(origin);
    const editorial=main.locator('a.nx-editor');
    await editorial.waitFor();
    assert.equal(await editorial.getAttribute('target'),'_blank');
    const href=await editorial.getAttribute('href');
    await page.goto(origin+href);
    await page.getByRole('heading',{name:'Editorial',exact:true}).waitFor();
    const search=page.getByLabel('Buscar leituras');
    await search.fill('panico');
    assert.equal(await page.locator('.piece:visible').count(),1);
    assert.equal(page.url(),origin+'/editorial/');
    await search.fill('bipolar');
    await page.locator('#format').selectOption({label:'Atualização'});
    assert.equal(await page.locator('.piece:visible').count(),1);
    await page.locator('#reset').click();
    assert.ok(await page.locator('.piece:visible').count()>=6);
    await page.locator('#metas').click();
    assert.ok(await page.locator('.piece:visible').count()>=4);
    assert.equal(await page.locator('.piece[data-meta=false]:visible').count(),0);
    await page.locator('#topic').selectOption({label:'Transtorno bipolar'});
    assert.ok(await page.locator('.piece:visible').count()>=2);
    await page.locator('#reset').click();
    assert.equal(await page.locator('#metas').getAttribute('aria-pressed'),'false');
    const sources=new Set();
    for(const img of await page.locator('.piece img').all()){
      await img.scrollIntoViewIfNeeded();
      const source=await img.evaluate(async el=>{
        await el.decode();
        if(Math.abs(el.naturalWidth-2*el.naturalHeight)>2)throw Error('Proporção inválida');
        return el.currentSrc;
      });
      assert.ok(source.includes('/editorial/capas/'));
      assert.ok(!sources.has(source));
      sources.add(source);
    }
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    await page.locator('#theme').click();
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1));
    await page.locator('.piece[href$="/antidepressivos-e-recaida/"]').click();
    await page.locator('.outcome').waitFor();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    if(width===390){
      await page.evaluate(()=>localStorage.removeItem('nx-theme'));
      await page.reload();
      assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    }
    assert.deepEqual(await page.locator('.outcome b').allTextContents(),['39%','56%']);
    assert.equal(await page.getByText(/aguarda revisão/).count(),0);
    await page.locator('#fontes').waitFor();
    await page.locator('.mast img').evaluate(el=>el.decode());
    if(width===360){
      const entries=await (await page.request.get(origin+'/editorial/indice.json')).json();
      for(const e of entries){
        const res=await page.request.get(origin+new URL(e.capa).pathname);
        assert.equal(res.headers()['content-type'],'image/jpeg');
        assert.ok((await res.body()).length>16000);
      }
    }
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth+1));
    await page.locator('article a[href*="criterios"]').click();
    await page.locator('#correcoes').waitFor();
    for(const item of ['criterios.json','indice.json','feed.xml']){
       const res=await page.request.get(origin+'/editorial/'+item);
       assert.ok(res.ok());
       if(item.endsWith('json'))await res.json();else assert.match(await res.text(),/<rss /);
    }
    assert.deepEqual(failures, []);
    console.log('Nexus web validado em',width,'px');
    await page.close();
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
