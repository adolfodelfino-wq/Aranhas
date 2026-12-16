export type Row = [string,string];
export const links: Record<string, Row> = {
  apsA: ['Ministério da Saúde · Ansiedade','https://linhasdecuidado.saude.gov.br/portal/ansiedade/unidade-de-atencao-primaria/planejamento-terapeutico/'],
  apsD: ['Ministério da Saúde · Depressão','https://linhasdecuidado.saude.gov.br/portal/depressao/unidade-de-atencao-primaria/planejamento-terapeutico/'],
  ngD: ['NICE NG222 · Depressão','https://www.nice.org.uk/guidance/ng222/chapter/Recommendations'],
  ngA: ['NICE CG113 · TAG e pânico','https://www.nice.org.uk/guidance/cg113/chapter/Recommendations'],
  social: ['NICE CG159 · Ansiedade social','https://www.nice.org.uk/guidance/cg159/chapter/Recommendations'],
  ocd: ['NICE CG31 · TOC','https://www.nice.org.uk/guidance/cg31/chapter/Recommendations'],
  ptsd: ['NICE NG116 · Trauma','https://www.nice.org.uk/guidance/ng116/chapter/Recommendations'],
  tb: ['CANMAT/ISBD · 2023','https://doi.org/10.1176/appi.focus.20230009'],
  safe: ['NICE NG225 · Autoagressão','https://www.nice.org.uk/guidance/ng225/chapter/recommendations'],
  borderline: ['NICE CG78 · Personalidade borderline','https://www.nice.org.uk/guidance/cg78/chapter/Recommendations'],
  eating: ['NICE NG69 · Transtornos alimentares','https://www.nice.org.uk/guidance/ng69/chapter/Recommendations'],
  alcohol: ['NICE CG115 · Uso de álcool','https://www.nice.org.uk/guidance/cg115/chapter/Recommendations'],
  sleep: ['Harvey et al. · Insônia no TB, estudo piloto','https://pubmed.ncbi.nlm.nih.gov/25622197/'],
  withdrawal:['NICE NG215 · Dependência e retirada','https://www.nice.org.uk/guidance/ng215/chapter/Recommendations'],
  diagA:['Ministério da Saúde · Diagnóstico de ansiedade','https://linhasdecuidado.saude.gov.br/portal/ansiedade/unidade-de-atencao-primaria/rastreamento-diagnostico/'],
  perinatal:['NICE CG192 · Gestação e puerpério','https://www.nice.org.uk/guidance/cg192/chapter/Recommendations'],
  qt:['MHRA · Escitalopram e QT','https://www.gov.uk/drug-safety-update/citalopram-and-escitalopram-qt-interval-prolongation'],
  ser:['DailyMed · Sertralina (EUA)','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=fe9e8b7d-61ea-409d-84aa-3ebd79a046b5'],
  esc:['DailyMed · Escitalopram (EUA)','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=13bb8267-1cab-43e5-acae-55a4d957630a'],
  flu:['DailyMed · Fluoxetina (EUA)','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c88f33ed-6dfb-4c5e-bc01-d8e36dd97299'],
  ven:['DailyMed · Venlafaxina XR (EUA)','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c848a5d8-ba94-4c84-80e3-0bf35fb8e32e'],
  dul:['DailyMed · Duloxetina (EUA)','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2f7d4d67-10c1-4bf4-a7f2-c185fbad64ba'],
  mir:['DailyMed · Mirtazapina (EUA)','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=98ad1917-a094-44f5-a28f-a64a8cfcd887'],
  br: ['Anvisa · Bulário Eletrônico','https://consultas.anvisa.gov.br/#/bulario/']
};
export interface Chapter { title:string; rows:Row[]; refs:string[] }
export const paths:Record<'anxiety'|'depression', Chapter[]> = {
  anxiety:[
    {title:"Avaliação inicial",rows:[
      ["O que desencadeia a ansiedade?","Diferencie preocupação persistente em várias áreas da vida, crises inesperadas de medo intenso e receio de avaliação social. Pergunte o que a pessoa passou a evitar, há quanto tempo e como isso afeta trabalho, sono e relações."],
      ["Antes de concluir que é ansiedade","Diante de dor torácica nova, síncope, dispneia importante, alteração de consciência ou sinais vitais instáveis, priorize avaliação clínica urgente. Investigue estimulantes, cafeína, abstinência, medicamentos e causas clínicas conforme os achados."],
      ["Comorbidades","Pergunte sobre depressão, trauma, sintomas obsessivos, uso de substâncias e períodos de menor necessidade de sono com aumento de energia. O GAD-7 ajuda a acompanhar sintomas, mas não diferencia todos esses quadros."],
      ["Onde a ansiedade aparece?","Se predomina medo de novas crises, explore pânico e agorafobia. Se é medo de julgamento, explore ansiedade social. Preocupações em várias áreas sugerem TAG. Pergunte sobre intrusões com rituais e revivescências após trauma antes de definir o tratamento."],
      ["Medir o que importa","Registre a frequência das crises, o que a pessoa evita e uma atividade que gostaria de retomar. Use o GAD-7 para acompanhar sintomas, sem usá-lo para excluir pânico ou fobia social."]
    ],refs:["apsA","ngA","diagA"]},
    {title:"Ansiedade generalizada",rows:[
      ["Quando pensar em TAG","Preocupação excessiva, difícil de controlar, na maioria dos dias por pelo menos seis meses. Em adultos, investigue três ou mais entre inquietação, fadiga, dificuldade de concentração, irritabilidade, tensão muscular e sono ruim. Confirme sofrimento ou prejuízo e descarte outra explicação."],
      ["Preocupação difícil de controlar","Explore o tempo gasto com preocupações, a tensão muscular e a interferência nas atividades. Combine um objetivo funcional concreto e oriente sobre o ciclo de preocupação e evitação."],
      ["Prejuízo leve","Ofereça acompanhamento ativo e autoajuda guiada com técnicas cognitivo-comportamentais. Reavalie o que a pessoa conseguiu retomar desde a última consulta."],
      ["Prejuízo importante ou resposta insuficiente","Discuta terapia cognitivo-comportamental (TCC), relaxamento aplicado ou tratamento medicamentoso, conforme preferência e acesso. Se a resposta ao fármaco for parcial, considere associar TCC."],
      ["Se a pessoa preferir medicação","Discuta um ISRS, considerando resposta anterior e tolerabilidade. A sertralina é opção em diretriz britânica para TAG, mas essa indicação não consta na bula americana consultada. Confira a bula brasileira do produto. Escitalopram é outra opção. Revise risco de ativação e suicídio antes de iniciar."]
    ],refs:["ngA","apsA","diagA","ser","esc","br"]},
    {title:"Pânico e agorafobia",rows:[
      ["Uma crise isolada","Após afastar urgências clínicas, explique o que ocorreu, combine um plano para novas crises e organize seguimento. Uma única crise não basta para diagnosticar transtorno de pânico."],
      ["O que sustenta o diagnóstico?","Ataques recorrentes e inesperados que atingem o pico em minutos. Após pelo menos um deles, houve um mês ou mais de medo de recorrência ou mudança de comportamento? Explore fuga de transporte público, filas ou locais onde seria difícil obter ajuda. Avalie agorafobia separadamente."],
      ["Durante a crise","Confira sinais vitais e faça avaliação clínica dirigida. Reduza estímulos, permaneça com a pessoa e oriente respiração lenta e confortável, sem forçar inspirações profundas. Dor torácica persistente, hipoxemia ou síncope pedem atendimento clínico imediato."],
      ["Pânico recorrente e evitação","Investigue medo de novas crises e agorafobia. Encaminhe para TCC específica com exposição planejada às sensações e situações temidas. Considere antidepressivo nos quadros persistentes conforme preferência ou dificuldade de acesso à terapia."],
      ["Se optar por fármaco","Comece com dose baixa e suba gradualmente. Avise que a ansiedade pode aumentar no início. Evite benzodiazepínicos como tratamento do transtorno de pânico. Acompanhe o retorno às situações antes evitadas, além da contagem de crises."]
    ],refs:["diagA","apsA","ngA","ser"]},
    {title:"Ansiedade social",rows:[
      ["Medo de avaliação negativa","Pergunte se falar em reunião, comer em público ou iniciar conversas provoca medo de ser julgado. Descreva com a pessoa o que ela faz para não demonstrar ansiedade e quanto tempo passa revendo a situação depois. Avalie persistência, desproporção e prejuízo."],
      ["O que veio primeiro?","Diferencie evitação por medo de julgamento de isolamento por perda de interesse. Verifique se o humor melhoraria com a retomada das atividades sociais. Pergunte sobre álcool usado para enfrentar encontros."],
      ["Primeira escolha","Ofereça TCC individual específica para ansiedade social, com experimentos comportamentais, exposição gradual e revisão do foco excessivo em si. Se houver recusa, discuta autoajuda apoiada ou medicação conforme preferência."],
      ["Preferência por medicação","Sertralina ou escitalopram são opções do NICE. Confirme a indicação na bula local. Se houver resposta parcial após 10 a 12 semanas de ISRS, ofereça TCC individual associada. Combine uma meta observável, como voltar a participar de reuniões."]
    ],refs:["social","diagA","apsA"]},
    {title:"Fobia específica",rows:[
      ["Definir o estímulo","A ansiedade aparece quase sempre diante de determinado animal, altura, voo, agulha ou procedimento? Descreva a resposta imediata, persistência, esquiva e impacto na vida. Diferencie medo restrito do receio de ter outra crise inesperada."],
      ["Conduta","Priorize psicoterapia com exposição planejada e gradual ao estímulo, com consentimento e metas pactuadas. Não indique farmacoterapia de manutenção de rotina para uma fobia isolada."],
      ["Medo de sangue ou injeções","Pergunte sobre síncopes anteriores e combine com a equipe medidas para evitar quedas durante procedimentos. Encaminhe para manejo comportamental específico se a evitação estiver impedindo cuidados de saúde."]
    ],refs:["apsA","diagA"]},
    {title:"Quadros que mudam a conduta",rows:[
      ["Obsessões e compulsões","Investigue pensamentos intrusivos, rituais mentais, checagens e tempo consumido. Se houver suspeita de TOC, considere TCC com exposição e prevenção de resposta e avaliação específica da gravidade."],
      ["Após trauma","Investigue revivescências, esquiva, alerta persistente e impacto. Verifique se a ameaça continua. Na suspeita de TEPT, discuta psicoterapia focada no trauma com profissional capacitado. Evite exigir relato detalhado no primeiro contato."],
      ["Aceleração e inquietação","Menor necessidade de sono com energia aumentada, impulsividade ou irritabilidade episódica pede avaliação de bipolaridade. Se começou após mudança de psicofármaco, investigue acatisia e ativação. Evite aumentar automaticamente o antidepressivo."]
    ],refs:["ocd","ptsd","tb","apsA"]}
  ],
  depression:[
    {title:"Avaliação inicial",rows:[
      ["Humor, interesse e funcionamento","Nas últimas duas semanas, houve perda de interesse, tristeza ou queda de energia? Explore sono, apetite, culpa, concentração, mudanças psicomotoras e impacto no autocuidado. O PHQ-9 complementa a entrevista."],
      ["Antes de prescrever","Investigue episódios de aumento de energia e menor necessidade de sono, ativação com antidepressivos, sintomas mistos e história familiar de bipolaridade. Se houver suspeita, reavalie o diagnóstico antes de iniciar antidepressivo isolado."],
      ["Segurança","Pergunte diretamente sobre ideias de morte, autoagressão, intenção, plano, acesso a meios e tentativas anteriores. Uma resposta negativa no item 9 não exclui risco. Avalie rede de apoio e possibilidade de manter segurança."],
      ["Curso e contexto","Reconstrua a linha do tempo. Diferencie primeiro episódio, recorrência e sintomas persistentes. Avalie perdas, violência, dor, uso de álcool e mudanças de medicamentos. Oriente exames pela história e pelo exame físico, por exemplo hemograma se houver suspeita de anemia e TSH se houver sinais de disfunção tireoidiana."],
      ["Como estimar gravidade","Integre intensidade, duração, número de sintomas, autocuidado, trabalho, relações e história prévia. Pergunte o que a pessoa deixou de conseguir fazer. Um escore isolado não distingue depressão unipolar de bipolar nem determina a urgência."]
    ],refs:["apsD","ngD","safe","tb"]},
    {title:"Menor gravidade",rows:[
      ["Decisão compartilhada","Pondere duração, intensidade, funcionamento, contexto e preferência. Considere autoajuda guiada com TCC, ativação comportamental ou resolução de problemas. Combine uma atividade viável que tenha significado para a pessoa."],
      ["Quando acompanhar sem iniciar medicação","Se houver melhora espontânea ou preferência por monitoramento, combine nova avaliação em 2 a 4 semanas, mais cedo se houver piora. Não ofereça antidepressivo de rotina como primeira opção, salvo preferência informada."],
      ["O que acompanhar","Pergunte sobre retomada de tarefas, convívio e capacidade de sentir prazer. Registre a evolução e as barreiras ao tratamento."],
      ["Uma intervenção na própria consulta","Escolha com a pessoa uma atividade curta que costumava fazer bem. Definam quando e onde tentar, quem pode ajudar e como ajustar se faltar energia. Retome na próxima consulta o que facilitou ou impediu a tentativa."]
    ],refs:["ngD","apsD"]},
    {title:"Maior gravidade",rows:[
      ["Prejuízo funcional importante","Discuta TCC individual associada a antidepressivo, psicoterapia individual estruturada ou farmacoterapia conforme gravidade, história e preferência. Organize apoio e seguimento próximo."],
      ["Psicose, catatonia ou comprometimento físico","Solicite avaliação especializada urgente. Risco iminente, catatonia, recusa de líquidos ou incapacidade de manter cuidados básicos exigem atendimento de emergência. Discuta eletroconvulsoterapia com o serviço especializado se houver necessidade de resposta rápida."],
      ["Escolha inicial","Considere um ISRS quando houver indicação de antidepressivo. Reveja o que já funcionou, a possibilidade de gestação, as interações e o risco em sobredose. Defina uma meta funcional e data de retorno. A falta de acesso à psicoterapia exige acompanhamento ativo."]
    ],refs:["ngD","apsD"]},
    {title:"Sintomas psicóticos ou catatonia",rows:[
      ["Perguntar diretamente","Há convicção de culpa irreparável, ruína ou doença sem base nos fatos? A pessoa ouve acusações ou ordens? Verifique orientação, flutuação da atenção, uso de substâncias e condições clínicas. Procure sinais de mutismo, imobilidade e recusa de alimentos ou líquidos."],
      ["Destino hoje","Psicose associada à depressão requer avaliação especializada urgente. Catatonia, incapacidade de manter ingestão, delirium ou risco imediato exigem atendimento de emergência, com supervisão até a transferência."],
      ["Cuidado compartilhado","Na depressão psicótica, a equipe especializada pode discutir antidepressivo associado a antipsicótico. Considerar eletroconvulsoterapia em depressão grave com necessidade de resposta rápida, como risco à vida por recusa alimentar. Monitorar delírios, alucinações e função após a melhora inicial."]
    ],refs:["ngD","apsD","safe"]},
    {title:"Recorrência e sintomas persistentes",rows:[
      ["Separar persistência de recaída","Pergunte quando houve a última fase de bem-estar e quanto tempo durou. Investigue sintomas residuais, duração de dois anos ou mais, adesão, doses, psicoterapia realizada e prejuízo social. Revise bipolaridade e uso de substâncias."],
      ["Tratamento","Discuta TCC voltada à evitação, ruminação e dificuldades interpessoais, antidepressivo ou associação conforme histórico e preferência. Se o prejuízo persistir após intervenções adequadas, articule avaliação especializada."],
      ["Risco de novo episódio","Episódios repetidos ou graves, recuperação incompleta, comorbidades e estressores persistentes favorecem discutir prevenção prolongada. Pactue sinais iniciais pessoais, medidas práticas e contatos para antecipar o retorno."]
    ],refs:["ngD","apsD"]},
    {title:"Gestação e puerpério",rows:[
      ["O que perguntar","Investigue episódio bipolar, psicose perinatal prévia, história familiar grave, suporte, sono quando o bebê dorme, vínculo e segurança de ambos. A EPDS pode complementar a avaliação. Explore diretamente qualquer resposta positiva sobre autoagressão."],
      ["Decisão conjunta","Discuta gravidade, preferências, resposta anterior, estágio da gestação, amamentação e riscos de recaída. Facilite acesso à psicoterapia e articule com obstetrícia e saúde mental. Evite suspensão abrupta de medicação eficaz por conta da gestação."],
      ["Urgência puerperal","Confusão súbita, delírios, alucinações, agitação ou redução importante da necessidade de sono com aceleração levantam suspeita de psicose ou mania puerperal. Proteja mãe e bebê e providencie avaliação imediata. O NICE orienta avaliação em até quatro horas se houver suspeita de psicose puerperal."]
    ],refs:["perinatal","apsD","tb"]}
  ]
};

// O foco refina a seleção do encaminhamento, sem inferir diagnóstico pelo escore.
export const therapyOptions = [
  [
    "Depressão",
    "Retraimento e perda de rotina",
    "Ativação comportamental",
    "Planejar a retomada gradual de atividades significativas e acompanhar a evitação.",
    "ngD"
  ],
  [
    "Depressão",
    "Autocrítica e ruminação",
    "Terapia cognitivo-comportamental (TCC)",
    "Trabalhar padrões de pensamento, comportamento e resolução de problemas.",
    "ngD"
  ],
  [
    "Depressão",
    "Luto, conflitos ou mudança de papéis",
    "Psicoterapia interpessoal",
    "Explorar a ligação entre o episódio depressivo e mudanças ou conflitos nos relacionamentos. Diferencie luto esperado de episódio depressivo.",
    "ngD"
  ],
  [
    "Depressão",
    "Remissão com recaídas frequentes",
    "TCC para prevenção de recaídas ou terapia cognitiva baseada em mindfulness",
    "Reconhecer sinais precoces, ruminação e situações associadas às recaídas. Planejar respostas e seguimento.",
    "ngD"
  ],
  [
    "Ansiedade generalizada",
    "Preocupação persistente com prejuízo funcional",
    "TCC para ansiedade generalizada ou relaxamento aplicado",
    "Trabalhar preocupação, incerteza e tensão. Considerar o formato que a pessoa consegue praticar entre sessões.",
    "ngA"
  ],
  [
    "Ansiedade generalizada",
    "Sintomas leves e interesse em material estruturado",
    "Autoajuda guiada baseada em TCC",
    "Combinar exercícios de baixa intensidade com contatos de acompanhamento. Escalonar se persistir prejuízo.",
    "ngA"
  ],
  [
    "Pânico ou agorafobia",
    "Medo das sensações físicas ou de sair sozinho",
    "TCC para pânico com exposição interoceptiva e situacional",
    "Após avaliação clínica dos sintomas físicos, abordar o medo de novas crises e a evitação com exposição planejada e supervisionada.",
    "ngA"
  ],
  [
    "Ansiedade social",
    "Medo de julgamento e esquiva de interações",
    "TCC individual específica para ansiedade social",
    "Trabalhar atenção voltada para si, antecipação de ameaça e comportamentos de segurança com experimentos comportamentais.",
    "social"
  ],
  [
    "Transtorno bipolar",
    "Estabilidade e prevenção de recaídas",
    "Psicoeducação estruturada para transtorno bipolar",
    "Reconhecer sinais precoces e organizar um plano de prevenção em conjunto com o tratamento farmacológico.",
    "tb"
  ],
  [
    "Transtorno bipolar",
    "Conflitos ou dificuldades na rede de apoio",
    "Terapia focada na família",
    "Com o consentimento da pessoa, trabalhar comunicação, solução de problemas e identificação de recaídas.",
    "tb"
  ],
  [
    "Transtorno bipolar",
    "Rotina irregular e mudanças de horário",
    "Terapia interpessoal e de ritmos sociais",
    "Organizar horários e trabalhar transições interpessoais. É uma opção adjuvante na manutenção.",
    "tb"
  ],
  [
    "Transtorno bipolar",
    "Insônia persistente entre episódios",
    "TCC para insônia adaptada ao transtorno bipolar",
    "Distinguir insônia de redução da necessidade de sono. Monitorar ativação com a equipe assistente. A evidência específica ainda é limitada.",
    "sleep"
  ],
  [
    "TOC",
    "Obsessões, compulsões e rituais mentais",
    "TCC com exposição e prevenção de resposta",
    "Encaminhar para profissional com experiência em TOC. Incluir rituais mentais e busca de reasseguramento na avaliação.",
    "ocd"
  ],
  [
    "TEPT",
    "Revivescência, hipervigilância e evitação persistentes",
    "TCC focada no trauma",
    "Confirmar a relação temporal, a segurança atual e as condições de participação. Evitar exigir relato detalhado do trauma na triagem.",
    "ptsd"
  ],
  [
    "TEPT",
    "Trauma não relacionado a combate há mais de três meses e preferência por EMDR",
    "Dessensibilização e reprocessamento por movimentos oculares (EMDR)",
    "Discutir EMDR com profissional treinado, considerando preferência, dissociação e estabilidade clínica.",
    "ptsd"
  ],
  [
    "Personalidade borderline",
    "Autoagressão recorrente como alvo prioritário",
    "Terapia comportamental dialética (DBT) em programa estruturado",
    "Manter o plano de segurança e articular os profissionais. A recomendação específica do NICE para DBT foi formulada para mulheres com autoagressão recorrente. Individualize nos demais casos.",
    "borderline safe"
  ],
  [
    "Personalidade borderline",
    "Instabilidade afetiva e dificuldades relacionais",
    "Psicoterapia estruturada para personalidade borderline",
    "Avaliar objetivos, vínculo, frequência possível e coordenação da equipe. Pactuar manejo das crises e revisar progresso.",
    "borderline"
  ],
  [
    "Compulsão alimentar",
    "Primeira abordagem em adulto clinicamente estável",
    "Autoajuda guiada específica para compulsão alimentar",
    "Trabalhar padrões alimentares e episódios de perda de controle. Investigar compensação, purgação e risco clínico.",
    "eating"
  ],
  [
    "Compulsão alimentar",
    "Autoajuda inadequada, recusada ou sem efeito após quatro semanas",
    "TCC focada em transtornos alimentares",
    "Considerar grupo estruturado ou modalidade individual se o grupo não estiver disponível ou for recusado. Integrar acompanhamento clínico e nutricional.",
    "eating"
  ],
  [
    "Uso prejudicial de álcool",
    "Ambivalência em relação à mudança",
    "Intervenção motivacional",
    "Explorar metas e prontidão para mudança. Avaliar dependência e risco de abstinência antes de propor redução ou interrupção.",
    "alcohol"
  ],
  [
    "Uso prejudicial de álcool",
    "Prevenção de recaídas e situações de risco",
    "TCC orientada ao uso de álcool",
    "Reconhecer gatilhos, praticar alternativas e fortalecer apoio social. Integrar à atenção clínica e à rede de álcool e outras drogas.",
    "alcohol"
  ],
  [
    "Autoagressão em adultos",
    "Após avaliação inicial e estabilização",
    "Intervenção psicológica estruturada informada pela TCC",
    "Iniciar precocemente e adaptar às necessidades da pessoa. Incluir resolução de problemas, plano de segurança e seguimento.",
    "safe"
  ]
] as const;
