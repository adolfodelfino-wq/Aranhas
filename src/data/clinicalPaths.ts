export type Row = [string,string];
export const links: Record<string, Row> = {
  apsA: ['Ministério da Saúde · Ansiedade','https://linhasdecuidado.saude.gov.br/portal/ansiedade/unidade-de-atencao-primaria/planejamento-terapeutico/'],
  apsD: ['Ministério da Saúde · Depressão','https://linhasdecuidado.saude.gov.br/portal/depressao/unidade-de-atencao-primaria/planejamento-terapeutico/'],
  ngD: ['NICE NG222 · Depressão','https://www.nice.org.uk/guidance/ng222/chapter/recommendations'],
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
  ser: ['DailyMed · Sertralina, bula dos EUA','https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=455c8416-c878-4283-a42f-4df896870a4e'],
  br: ['Anvisa · Bulário Eletrônico','https://consultas.anvisa.gov.br/#/bulario/']
};
interface Chapter { title:string; rows:Row[]; refs:string[] }
export const paths:Record<'anxiety'|'depression', Chapter[]> = {
  anxiety:[
    {title:'Avaliação inicial', rows:[
      ['O que desencadeia a ansiedade?', 'Diferencie preocupação persistente em várias áreas da vida, crises inesperadas de medo intenso e receio de avaliação social. Pergunte o que a pessoa passou a evitar, há quanto tempo e como isso afeta trabalho, sono e relações.'],
      ['Antes de concluir que é ansiedade','Diante de dor torácica nova, síncope, dispneia importante, alteração de consciência ou sinais vitais instáveis, priorize avaliação clínica urgente. Investigue estimulantes, cafeína, abstinência, medicamentos e causas clínicas conforme os achados.'],
      ['Comorbidades','Pergunte sobre depressão, trauma, sintomas obsessivos, uso de substâncias e períodos de menor necessidade de sono com aumento de energia. O GAD-7 ajuda a acompanhar sintomas, mas não diferencia todos esses quadros.']
    ],refs:['apsA','ngA']},
    {title:'Ansiedade generalizada',rows:[
      ['Preocupação difícil de controlar','Explore o tempo gasto com preocupações, a tensão muscular e a interferência nas atividades. Combine um objetivo funcional concreto e oriente sobre o ciclo de preocupação e evitação.'],
      ['Prejuízo leve','Ofereça acompanhamento ativo e autoajuda guiada com técnicas cognitivo-comportamentais. Reavalie o que a pessoa conseguiu retomar desde a última consulta.'],
      ['Prejuízo importante ou resposta insuficiente','Discuta terapia cognitivo-comportamental (TCC), relaxamento aplicado ou tratamento medicamentoso, conforme preferência e acesso. Se a resposta ao fármaco for parcial, considere associar TCC.']
    ],refs:['ngA','apsA']},
    {title:'Pânico e ansiedade social',rows:[
      ['Uma crise isolada','Após afastar urgências clínicas, explique o que ocorreu, combine um plano para novas crises e organize seguimento. Uma única crise não basta para diagnosticar transtorno de pânico.'],
      ['Pânico recorrente e evitação','Investigue medo de novas crises e agorafobia. Encaminhe para TCC específica com exposição planejada às sensações e situações temidas. Considere antidepressivo nos quadros persistentes conforme preferência ou dificuldade de acesso à terapia.'],
      ['Medo de exposição social','Pergunte sobre situações evitadas e comportamentos usados para disfarçar a ansiedade. Priorize TCC individual específica para ansiedade social. Discuta ISRS se a pessoa preferir medicação.']
    ],refs:['ngA','social','apsA']},
    {title:'Medicação e retorno',rows:[
      ['Escolha inicial','Quando indicado, considere um inibidor seletivo da recaptação de serotonina (ISRS). Revise história de mania, gestação, interações e resposta anterior. Explique a possibilidade de ativação inicial e o tempo até a melhora.'],
      ['Exemplo para pânico ou ansiedade social','Sertralina oral em adultos, 25 mg/dia inicialmente. Se tolerada, passar a 50 mg/dia após uma semana. Ajustes posteriores de 25 a 50 mg com intervalo mínimo de uma semana, conforme resposta, até 200 mg/dia. Confira a bula brasileira e a função hepática. Essa dose inicial é específica dessas indicações.'],
      ['Benzodiazepínicos','Evite no tratamento do pânico. No TAG, restrinja a situações excepcionais de crise e por curto prazo, com plano de retirada.'],
      ['Reavaliar','Programe contato em uma semana ao iniciar medicação. Revise segurança, tolerabilidade, adesão e funcionamento. No pânico, acompanhe também em 2, 4, 6 e 12 semanas. Reavalie hipótese e adequação do tratamento se não houver resposta.']
    ],refs:['apsA','ngA','ser','br']}
  ],
  depression:[
    {title:'Avaliação inicial',rows:[
      ['Humor, interesse e funcionamento','Nas últimas duas semanas, houve perda de interesse, tristeza ou queda de energia? Explore sono, apetite, culpa, concentração, mudanças psicomotoras e impacto no autocuidado. O PHQ-9 complementa a entrevista.'],
      ['Antes de prescrever','Investigue episódios de aumento de energia e menor necessidade de sono, ativação com antidepressivos, sintomas mistos e história familiar de bipolaridade. Se houver suspeita, reavalie o diagnóstico antes de iniciar antidepressivo isolado.'],
      ['Segurança','Pergunte diretamente sobre ideias de morte, autoagressão, intenção, plano, acesso a meios e tentativas anteriores. Uma resposta negativa no item 9 não exclui risco. Avalie rede de apoio e possibilidade de manter segurança.']
    ],refs:['apsD','ngD','safe','tb']},
    {title:'Menor gravidade',rows:[
      ['Decisão compartilhada','Pondere duração, intensidade, funcionamento, contexto e preferência. Considere autoajuda guiada com TCC, ativação comportamental ou resolução de problemas. Combine uma atividade viável que tenha significado para a pessoa.'],
      ['Quando acompanhar sem iniciar medicação','Se houver melhora espontânea ou preferência por monitoramento, combine nova avaliação em 2 a 4 semanas, mais cedo se houver piora. Não ofereça antidepressivo de rotina como primeira opção, salvo preferência informada.'],
      ['O que acompanhar','Pergunte sobre retomada de tarefas, convívio e capacidade de sentir prazer. Registre a evolução e as barreiras ao tratamento.']
    ],refs:['ngD','apsD']},
    {title:'Maior gravidade',rows:[
      ['Prejuízo funcional importante','Discuta TCC individual associada a antidepressivo, psicoterapia individual estruturada ou farmacoterapia conforme gravidade, história e preferência. Organize apoio e seguimento próximo.'],
      ['Psicose, catatonia ou comprometimento físico','Solicite avaliação especializada urgente. Risco iminente, catatonia, recusa de líquidos ou incapacidade de manter cuidados básicos exigem atendimento de emergência. Discuta eletroconvulsoterapia com o serviço especializado se houver necessidade de resposta rápida.'],
      ['Se a resposta for insuficiente','Reavalie diagnóstico, adesão, dose, tempo, álcool e outras substâncias, comorbidades e estressores. Discuta ajuste, troca ou associação com psicoterapia. Articule com a saúde mental antes de combinações farmacológicas complexas.']
    ],refs:['ngD','apsD']},
    {title:'Medicação e retorno',rows:[
      ['Tratamento farmacológico','Um ISRS costuma ser a primeira opção quando há indicação. Discuta resposta prévia, efeitos sexuais e gastrointestinais, interações, possibilidade de gestação e risco de intoxicação.'],
      ['Exemplo para depressão maior unipolar','Sertralina oral em adultos, início usual de 50 mg/dia. Se necessário, ajustar em 25 a 50 mg, com intervalo mínimo de uma semana e máximo de 200 mg/dia. Individualize conforme tolerância e função hepática. Confirme a apresentação e a bula brasileira.'],
      ['Primeira revisão','Em geral, reavalie em até duas semanas. Entre 18 e 25 anos ou se houver preocupação com suicídio, reavalie em uma semana após iniciar ou aumentar a dose. Se surgir agitação importante, redução da necessidade de sono ou piora do risco, antecipe o contato.'],
      ['Depois da remissão','Em geral, manter por pelo menos seis meses após remissão e reavaliar o risco de recorrência. Discuta prevenção de recaídas e retirada gradual.']
    ],refs:['ngD','apsD','ser','br']}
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
