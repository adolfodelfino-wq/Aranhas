import type {Chapter} from './clinicalPaths';

export type Guide = 'anxiety'|'depression';
type Indication='Depressão maior'|'TAG'|'Pânico'|'Ansiedade social';
interface Drug {
  name:string;
  group:string;
  schedules:Partial<Record<Indication, [start:string,titration:string]>>;
  caution:string;
  refs:string[];
}
export const medicines:Drug[]=[
  {name:'Sertralina',group:'ISRS',schedules:{
    'Depressão maior':['50 mg/dia','Se necessário, aumentar 25 a 50 mg por vez, com pelo menos uma semana entre ajustes. Máximo de 200 mg/dia.'],
    'Pânico':['25 mg/dia','Após uma semana, se tolerada, passar a 50 mg/dia. Depois, aumentos de 25 a 50 mg com intervalo mínimo de uma semana, até 200 mg/dia.'],
    'Ansiedade social':['25 mg/dia','Passar a 50 mg/dia após uma semana se tolerada. Se necessário, aumentar 25 a 50 mg a cada semana ou mais, até 200 mg/dia.']},
    caution:'Pergunte sobre diarreia, náusea, sono e função sexual. Na insuficiência hepática leve, a bula dos EUA reduz pela metade as doses inicial e máxima. Uso não recomendado na moderada ou grave. Para TAG, ver a ressalva na seção Conduta.',refs:['ser','ngA']},
  {name:'Escitalopram',group:'ISRS',schedules:{
    'Depressão maior':['10 mg/dia','Se indicado, aumentar para 20 mg/dia após pelo menos uma semana. Na depressão, a dose maior não mostrou benefício adicional consistente sobre 10 mg.'],
    'TAG':['10 mg/dia','Se resposta insuficiente e boa tolerância, até 20 mg/dia, com intervalo mínimo de uma semana.']},
    caution:'Em idosos ou na insuficiência hepática, a dose recomendada na bula dos EUA é de 10 mg/dia. Rever QT longo, cardiopatia, alterações eletrolíticas e outros fármacos que prolongam QT. O NICE também o indica para ansiedade social. Os esquemas acima se limitam às indicações da bula citada.',refs:['esc','qt','social']},
  {name:'Fluoxetina',group:'ISRS',schedules:{
    'Depressão maior':['20 mg/dia pela manhã','Rever após várias semanas. Se necessário, aumentar gradualmente. Muitos respondem a 20 mg/dia. Máximo de 80 mg/dia na bula americana.'],
    'Pânico':['10 mg/dia','Após uma semana, passar a 20 mg/dia se tolerada. Reavaliar após várias semanas antes de aumentar. Nos estudos de pânico, foram usadas doses de 10 a 60 mg/dia.']},
    caution:'Pode agravar insônia ou agitação inicial. Meia-vida longa e inibição de CYP2D6 exigem atenção a interações mesmo após a suspensão. Aguardar pelo menos cinco semanas entre a suspensão de fluoxetina e o início de um IMAO antidepressivo.',refs:['flu']},
  {name:'Venlafaxina XR',group:'IRSN · liberação prolongada',schedules:{
    'Depressão maior':['75 mg/dia com alimento','Se necessário para adaptação, 37,5 mg/dia por 4 a 7 dias antes de 75 mg. Aumentos de até 75 mg com intervalo mínimo de 4 dias. Máximo de 225 mg/dia.'],
    'TAG':['75 mg/dia com alimento','Pode-se iniciar com 37,5 mg/dia por 4 a 7 dias. Após 75 mg, se necessário, aumentar em até 75 mg com intervalo mínimo de 4 dias. Máximo de 225 mg/dia.'],
    'Pânico':['37,5 mg/dia com alimento por 7 dias','Depois, 75 mg/dia. Se necessário, aumentar em até 75 mg com intervalo de pelo menos 7 dias. Máximo de 225 mg/dia.'],
    'Ansiedade social':['75 mg/dia com alimento','Dose recomendada de 75 mg/dia. Doses maiores não demonstraram benefício adicional nesta indicação.']},
    caution:'Controlar hipertensão antes de iniciar e acompanhar a pressão arterial. Rever função renal e hepática para ajustar a dose. Considerar risco em sobredose e sintomas de retirada com doses esquecidas ou redução rápida.',refs:['ven','ngA']},
  {name:'Duloxetina',group:'IRSN · liberação retardada',schedules:{
    'Depressão maior':['40 a 60 mg/dia','40 mg em duas tomadas de 20 mg ou 60 mg em uma ou duas tomadas, conforme apresentação. Pode-se iniciar com 30 mg/dia por uma semana antes de 60 mg.'],
    'TAG':['60 mg/dia em adultos abaixo de 65 anos','Se necessário, iniciar com 30 mg/dia por uma semana antes de 60 mg. A partir dos 65 anos, iniciar com 30 mg/dia por duas semanas antes de considerar 60 mg.']},
    caution:'Em adultos, doses acima de 60 mg/dia em geral não acrescentam benefício. O limite de bula é de 120 mg/dia. Evitar com hepatopatia crônica, consumo substancial de álcool ou TFG abaixo de 30 mL/min. Verificar pressão arterial e possíveis interações.',refs:['dul']},
  {name:'Mirtazapina',group:'Antidepressivo noradrenérgico e serotoninérgico',schedules:{
    'Depressão maior':['15 mg à noite','Se necessário, aumentar respeitando intervalos de uma a duas semanas. Máximo de 45 mg/dia.']},
    caution:'Avaliar sonolência diurna, quedas, aumento de apetite e ganho ponderal. Rever depuração na insuficiência renal ou hepática. Não usar o efeito sedativo como único critério para a escolha.',refs:['mir']},
];
export function indicationsFor(med:Drug,kind:Guide) {
  return (Object.keys(med.schedules) as Indication[]).filter(i=>(kind==='depression')===(i==='Depressão maior'));
}

const first:Chapter={title:'Antes de iniciar',rows:[
 ['Segurança e diagnóstico','Rever ideação e comportamento suicida, episódios de ativação ou mania, uso de substâncias, possibilidade de gravidez e resposta anterior. Verificar medicamentos prescritos, automedicação e fitoterápicos. Não associar ISRS ou IRSN a IMAO antidepressivo.'],
 ['Linha de base','Registrar sono, função sexual, apetite, peso e meta funcional. Verificar pressão arterial se usar IRSN. Orientar função renal e hepática, sódio, eletrólitos e ECG conforme idade, sintomas, fármaco, comorbidades e interações.'],
 ['O que pactuar','Explique o tempo até o benefício, efeitos adversos iniciais, conduta se houver piora e data do retorno. Defina quem acompanhará o caso e como acessar a rede antes da consulta marcada.']
],refs:['ngD','ngA','ser','ven','qt']};
const adverse:Chapter={title:'Efeitos adversos',rows:[
 ['Náusea, insônia ou ansiedade inicial','Pergunte sobre o início em relação à dose. Se leves e toleráveis, acompanhe de perto. Se persistentes ou intensos, reavalie dose, horário e necessidade de troca. Investigue agitação intensa, acatisia, suicidabilidade ou virada do humor prontamente.'],
 ['Disfunção sexual','Compare com o funcionamento antes do tratamento. Investigue desejo, excitação e orgasmo, outros medicamentos e causas clínicas. Discuta o impacto e a possibilidade de ajuste ou troca sem interrupção por conta própria.'],
 ['Sódio e sangramento','Em idosos ou com diuréticos, confusão nova, cefaleia ou instabilidade exigem considerar hiponatremia. Revise risco de sangramento com AINE, antiagregante ou anticoagulante. Sangramento importante ou alteração neurológica aguda requer emergência.'],
 ['Suspeita de síndrome serotoninérgica','Agitação ou confusão com sudorese, hipertermia, clônus ou hiperreflexia após combinação ou ajuste de serotoninérgicos exige suspensão dos agentes suspeitos e avaliação de emergência.']
],refs:['ser','ven','ngD','ngA']};
const taper:Chapter={title:'Retirada gradual',rows:[
 ['Preparar','Confira estabilidade, risco de recorrência, preferência e suporte. Combine acompanhamento e deixe claro quando procurar a equipe. A troca entre antidepressivos pode exigir intervalo sem medicação. Consulte as bulas de ambos.'],
 ['Reduzir por etapas','Reduza uma fração da dose atual a cada etapa, com reduções menores perto do fim. Adapte à meia-vida, tempo de uso, apresentação e retirada prévia. Espere sintomas se resolverem ou ficarem toleráveis antes de avançar. A retirada pode durar semanas ou meses.'],
 ['Retirada ou recaída?','Tontura, choques, náusea, sonhos vívidos e irritabilidade logo após reduzir sugerem retirada. Recaída costuma reproduzir o quadro original e pode surgir mais tarde. Considere ambas e reavalie segurança.'],
 ['Se os sintomas forem intensos','Reavaliar prontamente. Para retirada importante sem contraindicação, considerar retomar a última dose tolerada sob supervisão e depois reduzir mais devagar. Venlafaxina exige atenção especial.']
],refs:['ngD','ngA','ven','flu']};
export const monitoring:Record<Guide,Chapter[]>={
 depression:[first,{title:'Retorno e remissão',rows:[
 ['Primeira revisão','Em geral, em até duas semanas após iniciar antidepressivo. Dos 18 aos 25 anos ou se houver preocupação com risco de suicídio, rever em uma semana após iniciar ou aumentar a dose. Antecipar se houver piora.'],
 ['A cada retorno','Rever segurança, adesão, dose realmente tomada, efeitos adversos, energia, capacidade de sentir prazer e uma meta funcional. Comparar com o PHQ-9 inicial e explorar o item 9 diretamente. Melhora limitada pede revisão do tratamento.'],
 ['Depois da remissão','Em geral, manter antidepressivo por pelo menos seis meses após a remissão. Se o risco de recorrência justificar manutenção mais longa, discutir benefícios e efeitos adversos pelo menos a cada seis meses.']
 ],refs:['ngD','apsD']},adverse,taper],
 anxiety:[first,{title:'Retorno por diagnóstico',rows:[
 ['Segurança inicial','Para menores de 30 anos com TAG ou ansiedade social iniciando ISRS ou IRSN, rever em até uma semana e monitorar semanalmente risco de suicídio ou autoagressão no primeiro mês. Em qualquer idade, antecipar se houver piora ou risco.'],
 ['TAG','Avaliar a cada 2 a 4 semanas nos primeiros três meses e depois a cada três meses. Se o tratamento medicamentoso funcionar, orientar manutenção por pelo menos um ano.'],
 ['Pânico','Revisar em até 2 semanas e nas semanas 4, 6 e 12. Registrar crises inesperadas, ansiedade antecipatória e evitação. Se houver melhora, manter por pelo menos seis meses após atingir a dose ótima.'],
 ['Ansiedade social','Observar exposições realizadas e impacto funcional. Em adultos de 30 anos ou mais sem risco acrescido, rever em 1 a 2 semanas, depois a cada 2 a 4 semanas nos primeiros três meses e mensalmente a seguir. Se responder nos primeiros três meses, manter por pelo menos mais seis meses.']
 ],refs:['ngA','social','apsA']},adverse,taper],
};

export const response:Record<Guide,Chapter[]>={
 depression:[
 {title:'Sem melhora inicial',rows:[
 ['Quando rever','Se não houver resposta após quatro semanas de antidepressivo em dose terapêutica ou após quatro a seis semanas de psicoterapia ou tratamento combinado, procure barreiras. Este é um ponto de revisão, sem troca automática.'],
 ['Reconstruir o tratamento','Confirme as datas de início e ajuste, dose de fato utilizada, esquecimentos, acesso, tolerância, frequência à terapia e condições de aplicar o que foi combinado. Pergunte sobre mudança funcional antes de interpretar o PHQ-9.'],
 ['Reabrir o diagnóstico','Investigue bipolaridade, psicose, uso de álcool, dor, distúrbio do sono, doença clínica e violência. Se houver risco ou deterioração importante, antecipe o cuidado. Combine nova avaliação com prazo e responsável.']
 ],refs:['ngD','apsD','tb']},
 {title:'Resposta parcial',rows:[
 ['Benefício com boa tolerância','Se a dose ainda puder ser otimizada, discutir ajuste dentro da faixa indicada. Doses maiores nem sempre aumentam eficácia e podem piorar efeitos adversos. Monitorar de perto após qualquer aumento.'],
 ['Persistência de sintomas','Mapear o que melhorou e o que ainda impede a retomada da rotina. Considerar associar TCC ou outra psicoterapia estruturada. Se começou por psicoterapia, rever o método, discutir outra abordagem ou antidepressivo.'],
 ['Quando trocar','Se os efeitos adversos predominam ou o benefício permanece insuficiente após tentativa adequada, discutir troca dentro da classe ou entre classes. Planeje retirada, interações e eventual intervalo com base nos fármacos concretos.']
 ],refs:['ngD','apsD']},
 {title:'Falhas repetidas',rows:[
 ['Conferir tentativas','Documente para cada tratamento a indicação, dose, semanas em dose efetiva, resposta, adesão, tolerância e motivo da mudança. Não conte abandono precoce por intolerância como falha de eficácia.'],
 ['Compartilhar o caso','Após tentativas adequadas sem benefício, prejuízo persistente ou dúvida diagnóstica, articular matriciamento ou psiquiatria. Discutir combinações ou potencialização com lítio ou antipsicótico apenas após avaliação especializada dos riscos e da monitorização.'],
 ['Se houver gravidade','Depressão grave com necessidade de resposta rápida ou resistência importante pode justificar discussão de eletroconvulsoterapia com o serviço especializado. Risco atual exige cuidado imediato.']
 ],refs:['ngD','apsD']}],
 anxiety:[
 {title:'Resposta insuficiente no TAG',rows:[
 ['Antes de mudar','Confira duração e dose tolerada, uso diário, prejuízo funcional, cafeína, substâncias, privação de sono, sintomas de humor e acesso à psicoterapia. Investigue se o alvo é outro, como TOC ou trauma.'],
 ['Resposta parcial à medicação','Discuta acrescentar TCC de alta intensidade. Se a resposta à psicoterapia isolada for insuficiente, ofereça tratamento farmacológico conforme preferência.'],
 ['Sem resposta ou intolerância','Discuta TCC ou outro ISRS ou IRSN, considerando retirada, interações e risco em sobredose. Se houver intolerância a ambas as classes, o NICE admite considerar pregabalina. Rever potencial de dependência, função renal e risco gestacional antes de discutir essa opção com especialista.']
 ],refs:['ngA','apsA']},
 {title:'Pânico e evitação',rows:[
 ['O que mudou?','Diferencie redução das crises por melhora de redução porque a pessoa deixou de sair. Registre ansiedade antecipatória, deslocamentos e uso de acompanhantes. Verifique se a TCC incluiu exposição.'],
 ['Em 12 semanas','Se não houve melhora após curso medicamentoso adequado, reavalie e ofereça psicoterapia específica ou mudança de classe quando indicada. Evite prolongar um esquema sem benefício por inércia.'],
 ['Quando encaminhar','Se dois tratamentos adequados não resolveram sintomas significativos, discuta encaminhamento especializado. Avalie antes se houver risco, comorbidade complexa ou grave restrição funcional.']
 ],refs:['ngA','apsA']},
 {title:'Ansiedade social',rows:[
 ['Após TCC individual','Se houve resposta parcial a tratamento completo, discuta adicionar um ISRS à TCC. Verifique se o tratamento foi específico para ansiedade social e quais situações seguem evitadas.'],
 ['Após 10 a 12 semanas de ISRS','Se resposta parcial, ofereça TCC individual associada. Se não houve resposta ou houve intolerância, discuta outro ISRS ou venlafaxina conforme riscos, preferências e exposição anterior.'],
 ['Persistência','Revise sintomas depressivos, álcool usado para tolerar eventos sociais e barreiras para comparecer. Encaminhe casos complexos antes de associações ou esquemas com maior risco de interação.']
 ],refs:['social','apsA']}]
};
type ContextRow=[situation:string,priority:string,caution:string,action:string,sources:string[]];
const common:ContextRow[]=[
 ['Suspeita de bipolaridade','Reconstruir episódios de energia aumentada e menor necessidade de sono.','Evitar iniciar antidepressivo isolado se houver suspeita de mania ou quadro misto.','Rever história familiar e ativação prévia. Articular psiquiatria. Mania atual ou risco requer avaliação urgente.',['tb','ngD']],
 ['Gestação e amamentação','Avaliar gravidade, recaídas anteriores e tratamento que funcionou. Facilitar psicoterapia.','Evitar troca ou suspensão abrupta sem revisão individual.','Combinar decisão com obstetrícia e saúde mental. Se houver psicose puerperal, providenciar avaliação imediata.',['perinatal']],
 ['Pessoa idosa e quedas','Rever cognição, ortostatismo, sódio e polifarmácia conforme risco.','Sedação, hiponatremia, benzodiazepínicos e interações com diuréticos.','Ajustar pela função renal e hepática. Perguntar sobre quedas, confusão e dificuldades com o esquema em cada ajuste.',['ngD','ser','mir']],
 ['Cardiopatia ou hipertensão','Avaliar pressão arterial, síncope e história de arritmia.','Venlafaxina pode elevar a pressão. Escitalopram exige atenção a QT longo.','Controlar a pressão antes de IRSN. Considerar ECG na cardiopatia, corrigir distúrbios eletrolíticos e revisar outros medicamentos que prolongam QT.',['ven','qt']],
 ['Anticoagulante, antiagregante ou AINE','Revisar indicação, uso eventual e antecedente de sangramento.','ISRS e IRSN podem aumentar risco hemorrágico.','Revisar a combinação, avaliar necessidade de gastroproteção conforme risco e orientar sinais de sangramento.',['ngA','ser','ven']],
 ['Álcool e outras substâncias','Avaliar padrão, relação temporal dos sintomas, intoxicação e abstinência.','Evitar misturar álcool e sedativos. Rever duloxetina se consumo importante ou doença hepática.','Tratar em paralelo e avaliar necessidade de cuidado especializado. Abstinência grave ou delirium exige emergência.',['alcohol','dul','apsA']],
 ['Ideação suicida ou autoagressão','Perguntar diretamente sobre intenção, plano, meios, tentativas e possibilidade de se manter em segurança.','Não usar escores para definir alta. Considerar toxicidade e limitar quantidade dispensada.','Em risco imediato, garantir supervisão e acesso à emergência. Nos demais casos, pactuar segurança, suporte, responsável e retorno próximo, reavaliando se houver mudança.',['safe','ngD']]
];
export const contexts:Record<Guide,ContextRow[]>={
 depression:[
 ['Ansiedade associada','Distinguir sintoma do episódio de um transtorno ansioso independente.','Ativação inicial e piora do sono podem interferir na adesão.','Se a ansiedade acompanha o episódio, em geral priorizar a depressão. Se houver transtorno ansioso independente, avaliar qual quadro mais incapacita e combinar o foco terapêutico.',['ngD','ngA']],
 ['Insônia, baixo apetite ou ganho de peso','Documentar peso e padrão de sono antes de escolher tratamento.','Mirtazapina pode aumentar apetite, peso e sonolência. Fluoxetina pode piorar insônia.','Discutir os efeitos que a pessoa mais quer evitar. Avaliar sonolência durante o dia, ronco e pausas respiratórias. Investigar menor necessidade de sono com energia alta.',['mir','flu','tb']],
 ['Dor crônica','Estabelecer objetivos de humor e função separadamente.','Revisar tramadol e outros serotoninérgicos. Evitar inferir indicação pelo termo dor isoladamente.','Se a dor também tiver indicação específica para duloxetina, pesar benefício e riscos hepáticos, renais e pressóricos. Planejar reabilitação.',['dul','ser']],
 ...common],
 anxiety:[
 ['Depressão associada','Identificar o quadro principal e o maior prejuízo.','Investigar desesperança e risco, mesmo com queixa exclusivamente somática.','Perguntar qual problema começou antes e o que continuaria se o outro melhorasse. Combinar prioridades e acompanhar ambos.',['ngA','ngD','social']],
 ['Palpitações, dispneia e estimulantes','Rever cafeína, energéticos, medicamentos e uso de estimulantes.','Evitar atribuir sintomas novos a pânico sem investigar sinais clínicos.','Avaliar sinais vitais, exame e necessidade de ECG ou avaliação tireoidiana conforme história. Instabilidade, síncope ou dor torácica persistente exigem urgência.',['diagA','apsA']],
 ['Uso continuado de benzodiazepínico','Registrar dose, frequência, duração e tentativas anteriores de redução.','Dependência, quedas, prejuízo cognitivo e abstinência. Não interromper abruptamente após uso regular prolongado.','No TAG, restringir novos usos a crises excepcionais por curto prazo. Evitar como tratamento do pânico. Planejar retirada supervisionada e tratar o quadro de base.',['ngA','apsA','withdrawal']],
 ...common]
};
