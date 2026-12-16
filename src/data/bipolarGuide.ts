// Referência clínica para adultos. Revisão em 16/12/2026.
// Cada ficha aponta para as diretrizes e as apresentações de referência.
export type Paragraph = [heading: string, text: string];
export interface Sheet {
  title: string;
  subtitle: string;
  sections: Paragraph[];
  warning: string;
  refs: string[];
  aliases?: string;
  key?: string;
}
export interface Phase extends Sheet {
  intro: string;
  drugs: string[];
}

export const sources: Record<string, [string, string, string]> = {
  "can": [
    "CANMAT/ISBD 2023",
    "Keramatian, Chithra e Yatham. Tratamento por fase, quadros 1 a 4 e monitorização. Focus, 2023.",
    "https://doi.org/10.1176/appi.focus.20230009"
  ],
  "c18": [
    "CANMAT/ISBD 2018",
    "Yatham et al. Diretriz completa, incluindo comorbidades, segurança e abordagem psicossocial.",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC5947163/"
  ],
  "mi": [
    "CANMAT/ISBD 2021",
    "Yatham et al. Recomendações específicas para apresentações mistas.",
    "https://pubmed.ncbi.nlm.nih.gov/34599629/"
  ],
  "nice": [
    "NICE CG185",
    "Transtorno bipolar. Avaliação, manejo em atenção primária e seguimento.",
    "https://www.nice.org.uk/guidance/cg185/chapter/Recommendations"
  ],
  "br": [
    "Ministério da Saúde",
    "PCDT de transtorno afetivo bipolar tipo I. Consultar também o fluxo local do SUS.",
    "https://www.gov.br/saude/pt-br/assuntos/pcdt/t/transtorno-afetivo-bipolar-do-tipo-i/view"
  ],
  "bula": [
    "Anvisa",
    "Bulário Eletrônico. Localizar a apresentação comercial e selecionar a bula do profissional.",
    "https://consultas.anvisa.gov.br/#/bulario/"
  ],
  "oms": [
    "OMS 2023",
    "Segurança do valproato em quem pode engravidar.",
    "https://www.who.int/news/item/02-05-2023-use-of-valproic-acid-in-women-and-girls-of-childbearing-potential"
  ],
  "per": [
    "NICE CG192",
    "Planejamento reprodutivo, gravidez e puerpério.",
    "https://www.nice.org.uk/guidance/cg192/chapter/recommendations"
  ],
  "safe": [
    "NICE NG225",
    "Autoagressão, plano de segurança e prescrição mais segura.",
    "https://www.nice.org.uk/guidance/ng225/chapter/recommendations"
  ],
  "su": [
    "Nabi et al., 2022",
    "Revisão sistemática de ensaios randomizados sobre lítio e suicídio.",
    "https://pubmed.ncbi.nlm.nih.gov/36111461/"
  ],
  "bl": [
    "NICE CG78",
    "Transtorno de personalidade borderline. Limites da farmacoterapia.",
    "https://www.nice.org.uk/guidance/cg78/chapter/Recommendations"
  ],
  "eat": [
    "NICE NG69",
    "Transtornos alimentares. Tratamento da compulsão alimentar.",
    "https://www.nice.org.uk/guidance/ng69/chapter/recommendations"
  ],
  "sps": [
    "SPS • Lítio",
    "NHS Specialist Pharmacy Service. Coleta, seguimento e suspeita de intoxicação.",
    "https://sps.nhs.uk/monitorings/lithium-monitoring/"
  ],
  "carb": [
    "SPS • Carbamazepina",
    "NHS Specialist Pharmacy Service. Exames e indicações para dosagem sérica.",
    "https://sps.nhs.uk/monitorings/carbamazepine-monitoring/"
  ],
  "li": [
    "Carbonato de lítio • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1c320bff-b4d5-42f2-b2b5-238564fe9589"
  ],
  "q": [
    "Quetiapina • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=32bc1ecb-7285-4013-b266-ca783a62d617"
  ],
  "lam": [
    "Lamictal • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d7e3572d-56fe-4727-2bb4-013ccca22678"
  ],
  "dv": [
    "Depakote DR • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=08a65cf4-7749-4ceb-6895-8f4805e2b01f"
  ],
  "er": [
    "Depakote ER • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0dc024ce-efc8-4690-7cb5-639c728fccac"
  ],
  "lu": [
    "Lurasidona • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=672d22f6-fad5-49db-9206-f924d02af181"
  ],
  "ar": [
    "Abilify • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=c040bd1d-45b7-49f2-93ea-aed7220b30ac"
  ],
  "ris": [
    "Risperdal • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=7e117c7e-02fc-4343-92a1-230061dfc5e0"
  ],
  "cb": [
    "Equetro • EUA",
    "DailyMed, National Library of Medicine. Bula profissional dos Estados Unidos.",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=be478f3c-40f6-47cc-8ab9-f420a9372b1c"
  ],
  "sleep": [
    "Harvey et al., 2015",
    "Ensaio piloto de terapia cognitivo-comportamental para insônia adaptada ao transtorno bipolar.",
    "https://pubmed.ncbi.nlm.nih.gov/25622197/"
  ]
};

export const phases: Phase[] = [
  {
    "title": "Mania aguda",
    "subtitle": "Avaliação urgente",
    "intro": "A mania exige avaliação psiquiátrica urgente. Defina se há condições para cuidado ambulatorial. Verifique psicose, agitação, impulsividade, autocuidado e suporte disponível.",
    "sections": [
      [
        "Primeira linha",
        "Lítio, quetiapina, divalproato, aripiprazol ou risperidona são opções em monoterapia. Evite valproato em quem pode engravidar."
      ],
      [
        "Quando associar desde o início",
        "Se o quadro for grave ou exigir controle mais rápido, considere lítio ou divalproato associado a quetiapina, aripiprazol ou risperidona. Pondere a maior carga de efeitos adversos."
      ],
      [
        "Na reavaliação",
        "Se não houver melhora em até duas semanas com dose terapêutica, confira adesão, níveis quando indicados e uso de substâncias antes de trocar ou associar. Antecipe a avaliação se houver piora."
      ]
    ],
    "warning": "Suspenda o antidepressivo na mania e reveja estimulantes e substâncias. Lamotrigina, topiramato e gabapentina não tratam a mania aguda.",
    "drugs": [
      "li",
      "q",
      "dv",
      "ar",
      "ris"
    ],
    "refs": [
      "can",
      "c18",
      "nice",
      "oms"
    ]
  },
  {
    "title": "Hipomania",
    "subtitle": "TB II",
    "intro": "Avalie a mudança em relação ao funcionamento habitual, a necessidade de sono e as consequências para a rotina. Psicose ou prejuízo funcional acentuado exigem reavaliar a hipótese de mania.",
    "sections": [
      [
        "Intervenção inicial",
        "Reveja antidepressivos, estimulantes e substâncias. Considere suspender o antidepressivo. Reduza estímulos, proteja o sono e combine uma reavaliação próxima com a pessoa e sua rede de apoio."
      ],
      [
        "Quando considerar medicação",
        "Em episódios frequentes, prolongados ou com repercussão funcional, discuta lítio ou antipsicótico atípico com a psiquiatria. Divalproato é outra opção se não houver risco reprodutivo e o perfil clínico permitir."
      ]
    ],
    "warning": "A evidência direta para hipomania é limitada. As condutas se apoiam em parte na experiência clínica com mania.",
    "drugs": [
      "li",
      "q",
      "dv"
    ],
    "refs": [
      "can",
      "nice",
      "oms"
    ]
  },
  {
    "title": "Depressão no TB I",
    "subtitle": "Episódio depressivo",
    "intro": "Procure sintomas mistos, psicose e risco de suicídio. Depressão grave exige avaliação urgente. Se já houver tratamento, confira adesão, dose, duração e resposta prévia.",
    "sections": [
      [
        "Primeira linha",
        "Quetiapina, lítio, lamotrigina, lurasidona ou cariprazina. A lurasidona pode ser associada ao lítio ou divalproato. A titulação lenta da lamotrigina limita seu uso quando é preciso resposta rápida."
      ],
      [
        "Antidepressivos",
        "Não usar antidepressivo isolado. Em casos selecionados, ISRS ou bupropiona podem ser considerados como adjuvantes de segunda linha. Evite se houver sintomas mistos, ciclagem rápida recente ou virada prévia com antidepressivo."
      ],
      [
        "Resposta insuficiente",
        "Ajuste a opção atual se tolerada. Considere outra primeira linha se não houve benefício ou associação se houve resposta parcial. Inclua psicoterapia e monitoramento do sono."
      ]
    ],
    "warning": "Em depressão psicótica, catatonia, risco iminente ou necessidade de resposta rápida, encaminhe para avaliação hospitalar e discuta eletroconvulsoterapia (ECT).",
    "drugs": [
      "q",
      "li",
      "lam",
      "lu"
    ],
    "refs": [
      "can",
      "nice",
      "mi"
    ]
  },
  {
    "title": "Depressão no TB II",
    "subtitle": "Episódio depressivo",
    "intro": "Confirme história de hipomania e ausência de mania. Reavalie a presença de sintomas mistos, prejuízo funcional e risco de suicídio.",
    "sections": [
      [
        "Primeira linha",
        "Quetiapina é a única opção de primeira linha para a fase depressiva do TB II na CANMAT/ISBD 2023. O alvo estudado é 300 mg à noite."
      ],
      [
        "Segunda linha",
        "Lítio e lamotrigina são opções. Considere ECT se houver refratariedade ou necessidade de resposta rápida."
      ],
      [
        "Depressão sem sintomas mistos",
        "Sertralina ou venlafaxina aparecem como segunda linha em casos selecionados de depressão pura. A decisão exige seguimento próximo e avaliação do risco de virada. Evite extrapolar essa indicação para o TB I."
      ]
    ],
    "warning": "A posição da lamotrigina muda com a fase. No TB II, ela é de primeira linha para manutenção e de segunda para depressão aguda.",
    "drugs": [
      "q",
      "li",
      "lam"
    ],
    "refs": [
      "can",
      "c18"
    ]
  },
  {
    "title": "Sintomas mistos",
    "subtitle": "Reavaliar segurança",
    "intro": "Diferencie sintomas dos dois polos no mesmo episódio da alternância entre episódios ao longo da vida. Avalie de novo o risco de suicídio, a agitação e o sono.",
    "sections": [
      [
        "Mania com sintomas depressivos",
        "Priorize o manejo da mania. Na diretriz específica para características mistas do DSM-5, asenapina, cariprazina, divalproato e aripiprazol aparecem em segunda linha."
      ],
      [
        "Depressão com sintomas de ativação",
        "Lurasidona e cariprazina aparecem em segunda linha para depressão com características mistas. Evite antidepressivos e discuta a estratégia com a psiquiatria."
      ]
    ],
    "warning": "Nenhum agente atingiu os critérios de primeira linha nessa diretriz específica. A definição de episódio misto do DSM-IV era diferente.",
    "drugs": [
      "ar",
      "dv",
      "lu"
    ],
    "refs": [
      "mi",
      "can"
    ]
  },
  {
    "title": "Manutenção",
    "subtitle": "Prevenção de recaídas",
    "intro": "Se o tratamento agudo foi eficaz e tem indicação de manutenção, considere mantê-lo. Leve em conta os episódios prévios, a polaridade predominante, a tolerabilidade e a preferência da pessoa.",
    "sections": [
      [
        "TB I",
        "Entre as opções de primeira linha estão lítio, quetiapina, divalproato, lamotrigina, asenapina e aripiprazol. Se predominam manias, a lamotrigina isolada oferece proteção antimaníaca limitada."
      ],
      [
        "TB II",
        "Quetiapina, lítio e lamotrigina são opções de primeira linha. Considere o que funcionou durante o episódio depressivo."
      ],
      [
        "Após mania tratada com associação",
        "Quando um antipsicótico foi associado a lítio ou divalproato, manter a combinação nos primeiros seis meses após a resposta pode reduzir recaídas. Reavalie o balanço entre benefício e efeitos adversos ao fim desse período."
      ]
    ],
    "warning": "Pactue sinais precoces, rotina de sono, contatos em caso de crise e data do retorno. Ofereça psicoeducação e envolva a rede de apoio com consentimento.",
    "drugs": [
      "li",
      "q",
      "lam",
      "dv",
      "ar"
    ],
    "refs": [
      "can",
      "c18",
      "nice"
    ]
  }
];

export const drugs: Sheet[] = [
  {
    "title": "Lítio",
    "subtitle": "Carbonato de lítio • Mania e manutenção",
    "sections": [
      [
        "Início conforme a bula dos EUA",
        "Na mania do TB I, em adulto com função renal preservada, a bula das cápsulas de liberação imediata descreve 300 mg 3 vezes ao dia, com aumentos possíveis de 300 mg/dia a cada 3 dias, guiados pela litemia, resposta e tolerância. Não é uma sequência automática nem um esquema para apresentações de liberação prolongada."
      ],
      [
        "Alvos de litemia",
        "Na mania aguda, 0,8 a 1,2 mEq/L. Para manutenção, a bula americana indica 0,8 a 1,0 mEq/L. A CANMAT/ISBD adota 0,6 a 1,0 mEq/L e o NICE sugere inicialmente 0,6 a 0,8 mEq/L em quem começa lítio. Individualize, sobretudo em idosos."
      ],
      [
        "Quando coletar",
        "Registre o horário da última dose e colha 12 horas depois, antes da próxima tomada. A bula dos EUA prevê uma coleta inicial após 3 dias. Para interpretar o nível após ajuste, a CANMAT/ISBD recomenda aguardar pelo menos 5 dias. Na rotina do NICE, colha em uma semana e repita semanalmente até estabilizar."
      ],
      [
        "Função renal e interações",
        "Com ClCr de 30 a 89 mL/min, inicie abaixo da dose usual, titule lentamente e monitore mais. Evite com ClCr abaixo de 30 mL/min. AINEs, IECA, BRA, diuréticos tiazídicos, desidratação e redução abrupta de sal podem elevar a litemia."
      ]
    ],
    "warning": "Suspeita de intoxicação exige suspender as tomadas e solicitar avaliação e exames imediatos, sem aguardar o horário de vale.",
    "refs": [
      "li",
      "can",
      "nice",
      "sps"
    ],
    "key": "li",
    "aliases": "carbolitium litemia"
  },
  {
    "title": "Quetiapina",
    "subtitle": "Liberação imediata • Esquemas distintos por fase",
    "sections": [
      [
        "Depressão bipolar",
        "Uma tomada à noite. No dia 1, 50 mg. No dia 2, 100 mg. No dia 3, 200 mg. No dia 4, 300 mg, se tolerado. O alvo da bula é 300 mg/dia."
      ],
      [
        "Mania aguda",
        "Divida a dose diária em duas tomadas. Os totais diários dos dias 1 a 4 são 100, 200, 300 e 400 mg, respectivamente. Conforme resposta e tolerância, a faixa usual é 400 a 800 mg/dia. A partir do dia 5, incrementos de até 200 mg/dia, sem ultrapassar 800 mg/dia."
      ],
      [
        "Tolerabilidade",
        "Avalie sonolência diurna, hipotensão postural, quedas e alterações metabólicas. Idosos e pessoas com disfunção hepática exigem início mais cauteloso."
      ]
    ],
    "warning": "A melhora do sono com 25 ou 50 mg não demonstra tratamento adequado do episódio depressivo. Não transponha o esquema para XR.",
    "refs": [
      "q",
      "can"
    ],
    "key": "q",
    "aliases": "seroquel"
  },
  {
    "title": "Lamotrigina",
    "subtitle": "Titulação semanal • Esquema com e sem valproato",
    "sections": [
      [
        "Titulação de referência no TB I",
        "Esquema oral da bula americana para manutenção. Valores em mg/dia, exceto quando indicado. Escolha a coluna pela medicação em uso. A coluna com indutor pressupõe ausência de valproato."
      ],
      [
        "tabela",
        "lamotrigina"
      ],
      [
        "* Indutores",
        "Carbamazepina, fenitoína, fenobarbital ou primidona. Nessa coluna, divida as doses a partir da terceira semana. Consulte a bula para outras combinações. Começar ou interromper anticoncepcional com estrogênio pode exigir ajuste da manutenção."
      ],
      [
        "Após uma pausa",
        "Se a interrupção superar cinco meias-vidas, reinicie a titulação desde a dose inicial apropriada. A duração varia com os medicamentos associados. Não adote cinco dias como regra fixa."
      ]
    ],
    "warning": "Suspenda ao primeiro exantema, salvo se a causa for claramente outra, e avalie de imediato. Febre, bolhas ou lesões de mucosa exigem emergência. Não reinicie após exantema sem avaliação especializada.",
    "refs": [
      "lam",
      "can"
    ],
    "key": "lam",
    "aliases": "lamictal"
  },
  {
    "title": "Divalproato",
    "subtitle": "Valproato • Liberação retardada ou prolongada",
    "sections": [
      [
        "Mania aguda • liberação retardada (DR)",
        "A bula americana de Depakote DR orienta iniciar com 750 mg/dia em doses divididas. Ajuste à menor dose eficaz e tolerada. Nos ensaios de mania, foram usados níveis de vale de 50 a 125 µg/mL."
      ],
      [
        "Mania aguda • liberação prolongada (ER)",
        "A bula americana de Depakote ER descreve 25 mg/kg uma vez ao dia no início da mania aguda. O ensaio utilizou valores de vale de 85 a 125 µg/mL. Esse esquema de fase aguda não é uma indicação de início ambulatorial rotineiro."
      ],
      [
        "Interpretação",
        "A CANMAT/ISBD cita 50 a 100 µg/mL e controle 3 a 5 dias após ajuste. Colha antes da dose seguinte, registrando formulação e intervalo. As faixas dos estudos não são metas universais. Para ambas as apresentações, a bula limita a 60 mg/kg/dia. Não converta DR e ER automaticamente mg por mg."
      ],
      [
        "Segurança",
        "Evite na doença hepática significativa. Verifique hemograma, plaquetas, função hepática, peso e possibilidade de gestação. Valproato aumenta a exposição à lamotrigina."
      ]
    ],
    "warning": "Não usar na gestação para TB. A OMS orienta não prescrever em quem pode engravidar. Se já estiver em uso, providencie revisão especializada e orientação contraceptiva. Evite interrupção abrupta por conta própria.",
    "refs": [
      "dv",
      "er",
      "can",
      "oms",
      "per"
    ],
    "key": "dv",
    "aliases": "depakote ácido valproico valproato de sódio"
  },
  {
    "title": "Lurasidona",
    "subtitle": "Depressão bipolar tipo I • Com alimento",
    "sections": [
      [
        "Dose oral",
        "Inicie com 20 mg uma vez ao dia, junto de refeição com pelo menos 350 kcal. Faixa de 20 a 120 mg/dia em adultos, conforme resposta e tolerância. A titulação inicial não é obrigatória."
      ],
      [
        "Antes de aumentar",
        "Confira se a tomada ocorre com alimento e examine acatisia, náusea e sintomas extrapiramidais. Ajuste os limites na insuficiência renal ou hepática conforme bula."
      ]
    ],
    "warning": "Não combinar com indutores ou inibidores fortes de CYP3A4, como carbamazepina ou claritromicina. Não é tratamento estabelecido para mania.",
    "refs": [
      "lu",
      "can"
    ],
    "key": "lu",
    "aliases": "latuda"
  },
  {
    "title": "Aripiprazol",
    "subtitle": "Mania no TB I • Via oral",
    "sections": [
      [
        "Monoterapia ou associação",
        "Na mania aguda, a dose inicial em monoterapia é 15 mg/dia. Com lítio ou valproato, 10 a 15 mg/dia. Alvo de 15 mg/dia, máximo de 30 mg/dia conforme resposta, interações e tolerância."
      ],
      [
        "Seguimento",
        "Pergunte sobre acatisia, insônia e impulsos novos ou difíceis de controlar, inclusive jogo, compras e compulsão alimentar. Reveja interações com CYP2D6 e CYP3A4."
      ]
    ],
    "warning": "Não usar como monoterapia para a depressão bipolar aguda.",
    "refs": [
      "ar",
      "can"
    ],
    "key": "ar",
    "aliases": "abilify"
  },
  {
    "title": "Risperidona",
    "subtitle": "Mania no TB I • Via oral",
    "sections": [
      [
        "Dose oral",
        "Início com 2 a 3 mg/dia em uma tomada. Se necessário, ajuste em 1 mg/dia com intervalo mínimo de 24 horas. Faixa estudada de 1 a 6 mg/dia."
      ],
      [
        "Seguimento",
        "Observe acatisia, parkinsonismo, hipotensão postural e sintomas de hiperprolactinemia. Na disfunção renal ou hepática grave, consulte o esquema específico de início e ajuste."
      ]
    ],
    "warning": "Na mania, pode ser usada isoladamente ou em associação com lítio ou divalproato.",
    "refs": [
      "ris",
      "can"
    ],
    "key": "ris",
    "aliases": "risperdal"
  },
  {
    "title": "Carbamazepina",
    "subtitle": "Segunda linha na mania • Interações frequentes",
    "sections": [
      [
        "Apresentação de referência",
        "Equetro, cápsula de liberação prolongada dos EUA. Início com 200 mg duas vezes ao dia e incrementos de 200 mg na dose diária conforme resposta e tolerância. A bula informa que doses acima de 1.600 mg/dia não foram estudadas na mania. Verifique a apresentação disponível no Brasil."
      ],
      [
        "Nível sérico",
        "A faixa de referência de 4 a 12 µg/mL ajuda na avaliação de exposição e toxicidade. Não há alvo de eficácia específico validado para o TB. Considere a autoindução e as interações."
      ],
      [
        "Antes de iniciar",
        "Verifique sódio, hemograma, função hepática e risco genético para HLA-B*15:02 conforme ancestralidade e protocolo. A indução enzimática pode reduzir a eficácia de contraceptivos hormonais e a exposição à lamotrigina."
      ]
    ],
    "warning": "Evite ao planejar gestação ou durante a gravidez. Febre, lesões de mucosa, exantema ou sangramento exigem avaliação imediata.",
    "refs": [
      "cb",
      "carb",
      "can",
      "per"
    ],
    "key": "cb",
    "aliases": "tegretol equetro"
  }
];

export const monitor: Sheet[] = [
  {
    "title": "Lítio",
    "subtitle": "Função renal, tireoide, cálcio e litemia",
    "sections": [
      [
        "Antes de iniciar",
        "Peso ou IMC, creatinina e TFG estimada, ureia, eletrólitos, cálcio, TSH, hemograma e avaliação de gestação. ECG se houver risco cardiovascular. Combine quem solicitará e revisará os exames."
      ],
      [
        "Após iniciar ou ajustar",
        "Registre dose, formulação, horários e data do último ajuste. Colha 12 horas após a última dose. Para a rotina ambulatorial, programe a litemia em 5 a 7 dias e semanalmente até estabilizar, individualizando na disfunção renal. A coleta inicial após 3 dias é a da bula americana."
      ],
      [
        "Na manutenção",
        "Litemia trimestral no primeiro ano. Depois, a cada 6 meses, mantendo controle pelo menos trimestral em idosos, uso de fármacos que interagem, risco renal ou tireoidiano, baixa adesão, sintomas persistentes ou última litemia ≥ 0,8 mEq/L. A cada 6 meses, reavalie IMC, função renal, eletrólitos, cálcio e tireoide."
      ],
      [
        "Se houver intercorrência",
        "Oriente hidratação regular e consumo estável de sal. Vômitos, diarreia, febre, mudança de função renal ou introdução de fármaco que interage exigem revisão antecipada."
      ]
    ],
    "warning": "Se houver tremor grosseiro, ataxia ou confusão, não aguarde o exame programado.",
    "refs": [
      "sps",
      "li",
      "can",
      "nice"
    ]
  },
  {
    "title": "Divalproato",
    "subtitle": "Hemograma, função hepática e peso",
    "sections": [
      [
        "Antes e nos primeiros meses",
        "Avalie gestação e planos reprodutivos, IMC, hemograma com plaquetas, coagulação e função hepática. Monitore a função hepática com frequência nos primeiros 6 meses."
      ],
      [
        "Após estabilização",
        "Reavalie peso, hemograma e função hepática em 6 meses e depois anualmente, ou antes se houver sintomas. O NICE reserva o nível sérico para suspeita de toxicidade, falta de resposta ou adesão incerta. A CANMAT sugere controle periódico a cada 3 a 6 meses após estabilização."
      ],
      [
        "Se houver alteração de consciência",
        "Considere hiperamonemia mesmo com enzimas hepáticas normais, especialmente com topiramato. Solicite amônia e avalie com urgência."
      ]
    ],
    "warning": "",
    "refs": [
      "dv",
      "er",
      "nice",
      "can",
      "oms"
    ]
  },
  {
    "title": "Lamotrigina",
    "subtitle": "Pele, interações e reinício",
    "sections": [
      [
        "Antes e durante a titulação",
        "Verifique hemograma, eletrólitos e função hepática. Confirme uso de valproato, indutores e estrogênios. Registre a semana da titulação e interrupções. Não é necessário nível sérico de rotina."
      ],
      [
        "Primeiras semanas",
        "Oriente sobre exantema, lesão em mucosas, febre e edema facial. O maior risco de reação cutânea grave ocorre nas primeiras 2 a 8 semanas, mas pode ocorrer depois."
      ]
    ],
    "warning": "Não espere febre ou lesões de mucosa para agir diante de exantema novo.",
    "refs": [
      "lam",
      "nice"
    ]
  },
  {
    "title": "Carbamazepina",
    "subtitle": "Sódio, hemograma e interações",
    "sections": [
      [
        "Antes de iniciar",
        "Hemograma, sódio, função renal e hepática, peso e revisão da contracepção. Rastreie HLA-B*15:02 em pessoas com ancestralidade chinesa Han ou tailandesa e considere outras populações de risco."
      ],
      [
        "Seguimento",
        "Monitore eletrólitos e função hepática periodicamente. Antecipe sódio em doença renal ou uso de diuréticos. Reavalie hemograma se surgirem febre, odinofagia, equimoses ou úlceras orais. Considere nível sérico diante de interações, toxicidade ou dúvida sobre adesão."
      ]
    ],
    "warning": "",
    "refs": [
      "carb",
      "cb",
      "can"
    ]
  },
  {
    "title": "Antipsicóticos",
    "subtitle": "Peso, pressão arterial, glicemia e lipídios",
    "sections": [
      [
        "Antes de iniciar",
        "Registre peso, IMC, circunferência abdominal, pressão, pulso, glicemia de jejum ou HbA1c e perfil lipídico. Considere ECG conforme risco cardiovascular, internação e bula."
      ],
      [
        "Após iniciar",
        "Pelo NICE, monitore peso ou IMC semanalmente nas primeiras 6 semanas e de novo na 12ª semana. Verifique pulso e pressão após ajustes. Repita glicemia ou HbA1c e lipídios em 12 semanas."
      ],
      [
        "Manutenção",
        "Reavalie o peso ao menos a cada 3 meses e o perfil cardiometabólico anualmente, antecipando se houver alterações. Pergunte sobre sedação, acatisia, outros sintomas motores e efeitos sexuais."
      ]
    ],
    "warning": "",
    "refs": [
      "nice",
      "can",
      "c18"
    ]
  }
];

export const comorbidities: Sheet[] = [
  {
    "title": "Insônia",
    "subtitle": "Diferenciar privação de sono de ativação",
    "sections": [
      [
        "Pergunta útil",
        "“Quando dorme menos, você fica cansado no dia seguinte ou continua com energia?” Menor necessidade de sono associada a aceleração ou impulsividade exige reavaliar hipomania ou mania."
      ],
      [
        "Conduta",
        "Combine horários regulares e reduza estimulantes. Na estabilidade do humor, considere TCC para insônia adaptada ao TB, com evidência ainda limitada. Evite usar quetiapina apenas pelo efeito sedativo ou manter benzodiazepínicos por tempo prolongado."
      ]
    ],
    "warning": "",
    "refs": [
      "sleep",
      "c18",
      "nice"
    ]
  },
  {
    "title": "Ansiedade e pânico",
    "subtitle": "Avaliar fase, acatisia e substâncias",
    "sections": [
      [
        "Conduta",
        "Verifique se a ansiedade acompanha um episódio misto, privação de sono, abstinência ou acatisia. Priorize estabilização do humor e TCC. Reavalie sintomas persistentes no período de estabilidade."
      ],
      [
        "Limites da evidência",
        "Gabapentina tem evidência limitada nesse cenário. Não a adote como estratégia de rotina para pânico associado ao TB. Evite antidepressivo isolado no TB I."
      ]
    ],
    "warning": "",
    "refs": [
      "c18",
      "can"
    ]
  },
  {
    "title": "Compulsão alimentar",
    "subtitle": "Psicoterapia e revisão de efeitos adversos",
    "sections": [
      [
        "Conduta",
        "Caracterize a perda de controle, a frequência e a presença de comportamentos compensatórios. Ofereça autoajuda guiada específica ou TCC para transtornos alimentares conforme resposta e acesso."
      ],
      [
        "Medicações",
        "Reavalie aumento de apetite e ganho de peso. Com aripiprazol, pergunte se surgiram impulsos novos. Topiramato não substitui o tratamento do TB. Evite tratar a compulsão apenas com medicação."
      ]
    ],
    "warning": "",
    "refs": [
      "eat",
      "can",
      "ar"
    ]
  },
  {
    "title": "Obesidade e risco metabólico",
    "subtitle": "Rever ganho ponderal e alterações metabólicas",
    "sections": [
      [
        "Conduta",
        "Discuta peso, alimentação, atividade física e o efeito da medicação. Olanzapina, quetiapina e divalproato podem favorecer ganho de peso. Lítio também pode contribuir. Lamotrigina e lurasidona têm, em geral, menor impacto no peso, quando indicadas para a fase."
      ]
    ],
    "warning": "",
    "refs": [
      "c18",
      "can"
    ]
  },
  {
    "title": "Álcool e outras substâncias",
    "subtitle": "Tratar em paralelo",
    "sections": [
      [
        "Conduta",
        "Reconstrua a cronologia do uso, da abstinência e dos episódios de humor. Avalie risco de abstinência grave, intoxicação e necessidade de cuidado hospitalar. Articule o tratamento do uso de substâncias com o da bipolaridade."
      ],
      [
        "Segurança",
        "Desidratação eleva o risco de toxicidade por lítio. Investigue doença hepática antes de considerar valproato. Não há preferência automática por carbamazepina ou valproato apenas pela presença de uso de álcool."
      ]
    ],
    "warning": "",
    "refs": [
      "c18",
      "nice",
      "dv",
      "sps"
    ]
  },
  {
    "title": "Personalidade borderline",
    "subtitle": "Distinguir reatividade e episódios de humor",
    "sections": [
      [
        "Conduta",
        "Explore duração das mudanças, relação com eventos interpessoais, sono, energia e funcionamento entre episódios. Os dois diagnósticos podem coexistir. Priorize psicoterapia estruturada, como terapia comportamental dialética quando indicada."
      ],
      [
        "Prescrição",
        "Trate o TB confirmado conforme a fase. Evite prescrever estabilizadores para sintomas centrais do transtorno de personalidade borderline ou acumular medicamentos sem alvo definido."
      ]
    ],
    "warning": "",
    "refs": [
      "bl",
      "can"
    ]
  },
  {
    "title": "Risco de suicídio",
    "subtitle": "Avaliar em todos os contatos",
    "sections": [
      [
        "Conduta",
        "Pergunte diretamente sobre pensamentos de morte, intenção, plano, acesso a meios e tentativas prévias. Avalie agitação, intoxicação e capacidade de manter segurança. Em risco iminente, acompanhe a pessoa até a transferência ao serviço de emergência."
      ],
      [
        "Seguimento",
        "Pactue plano de segurança, contatos, restrição do acesso a meios e retorno. Avalie dispensação de pequenas quantidades. Há sinais de benefício do lítio no longo prazo, mas a evidência dos ensaios randomizados é inconclusiva. Ele não substitui a intervenção na crise."
      ]
    ],
    "warning": "",
    "refs": [
      "safe",
      "su",
      "can"
    ]
  },
  {
    "title": "Gestação, contracepção e puerpério",
    "subtitle": "Revisar antes de prescrever ou modificar",
    "sections": [
      [
        "Planejamento",
        "Pergunte sobre intenção de engravidar e contracepção. A OMS orienta evitar valproato em quem pode engravidar. Evite carbamazepina na gestação ou planejamento. Lítio e lamotrigina exigem decisão individualizada e seguimento especializado."
      ],
      [
        "Gestação em uso de estabilizador",
        "Organize revisão rápida com psiquiatria e obstetrícia. Evite suspensão abrupta sem plano. Considere mudanças de níveis de lítio e lamotrigina na gestação e após o parto."
      ],
      [
        "Puerpério",
        "Planeje proteção do sono e reconhecimento de recaídas com a rede de apoio. Início súbito de confusão, delírios, alucinações ou desorganização no pós-parto exige avaliação imediata."
      ]
    ],
    "warning": "",
    "refs": [
      "oms",
      "per",
      "lam"
    ]
  }
];

export const alerts: Paragraph[] = [
  [
    "Risco imediato",
    "Se houver intenção suicida iminente, agressividade com perigo, agitação grave, catatonia, psicose com perda de segurança ou incapacidade de autocuidado, encaminhe à emergência. Garanta acompanhamento até a transferência. Psicose no puerpério é emergência."
  ],
  [
    "Mania ou depressão grave",
    "Solicite avaliação psiquiátrica urgente, mesmo sem risco iminente. Investigue substâncias, causas clínicas e mudanças recentes de tratamento."
  ],
  [
    "Suspeita de intoxicação por lítio",
    "Tremor grosseiro, vômitos, diarreia, ataxia, disartria ou confusão exigem suspender o lítio e avaliar com urgência. Solicite litemia, eletrólitos e função renal imediatamente. Não aguarde 12 horas. Um valor aparentemente terapêutico não afasta toxicidade."
  ],
  [
    "Exantema com lamotrigina",
    "Suspenda ao primeiro sinal de exantema, exceto se for claramente alheio à medicação. Avalie imediatamente. Bolhas, febre, edema facial ou acometimento de mucosas exigem emergência."
  ],
  [
    "Valproato",
    "Dor abdominal intensa ou persistente, vômitos, icterícia, sangramento ou rebaixamento de consciência exigem avaliação urgente por possível pancreatite, lesão hepática, alteração hematológica ou hiperamonemia."
  ],
  [
    "Carbamazepina",
    "Febre, odinofagia, úlceras orais, exantema ou equimoses exigem avaliação imediata. Investigue reação cutânea grave e discrasia sanguínea."
  ]
];
