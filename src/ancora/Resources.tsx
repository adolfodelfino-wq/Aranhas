import React, { useState } from "react";
import {
  BookOpen,
  Calculator,
  ClipboardList,
  ExternalLink,
  Pill,
  Search,
} from "lucide-react";
import { ALL_SCALES } from "../data/scalesData";
import { ANTIDEPRESSANTS_DB } from "../utils/antidepressantSwitching";
import { ANTIPSYCHOTIC_DATABASE } from "../utils/antipsychoticEquivalence";
import { BZD_DATABASE } from "../utils/benzodiazepineTapering";
import { calculateEgfr } from "../utils/calculators";
import { validateScaleAnswers } from "../utils/scaleValidation";
import { scaleText, blank } from "./model";
export const resources = [
  "Escalas",
  "Farmacologia",
  "Calculadoras",
  "Recomendações",
] as const;
export type Resource = (typeof resources)[number];
export const resIcons = [ClipboardList, Pill, Calculator, BookOpen];
export const resDetails = [
  "Instrumentos de saúde mental",
  "Consulta por princípio ativo",
  "Medidas e estimativas clínicas",
  "Diretrizes para o seguimento",
];
import { DrugCalculator, drugCalculators } from "./DrugCalculator";
const official = "https://www.gov.br/anvisa/pt-br/sistemas/bulario-eletronico";
const guidelines = [
  [
    "Depressão em adultos",
    "Revisar resposta, efeitos adversos e preferências da pessoa ao decidir a continuidade do tratamento.",
    "NICE · NG222",
    "https://www.nice.org.uk/guidance/ng222/chapter/recommendations",
  ],
  [
    "Depressão maior",
    "Consultar as opções por fase do tratamento e pela resposta às intervenções anteriores.",
    "CANMAT · atualização de 2023",
    "https://doi.org/10.1177/07067437241245384",
  ],
  [
    "TAG e transtorno de pânico",
    "Discutir intervenções psicológicas e farmacológicas conforme prejuízo funcional, resposta prévia e preferência.",
    "NICE · CG113",
    "https://www.nice.org.uk/guidance/cg113/chapter/Recommendations",
  ],
  [
    "Transtorno bipolar",
    "Consultar a orientação correspondente à fase clínica, incluindo manutenção e monitoramento.",
    "CANMAT e ISBD · atualização de 2023",
    "https://doi.org/10.1176/appi.focus.20230009",
  ],
  [
    "Retirada de benzodiazepínicos",
    "Reavaliar riscos, benefícios e sintomas a cada mudança do plano de retirada.",
    "ASAM · diretriz conjunta de 2025",
    "https://www.asam.org/quality-care/clinical-guidelines/benzodiazepine-tapering",
  ],
];
export function LinkOut({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className="external"
      target="_blank"
      rel="noopener noreferrer"
      href={href}
    >
      {children} <ExternalLink size={14} />
    </a>
  );
}
export function ScaleForm({
  id,
  answers,
  change,
}: {
  id: string;
  answers: Record<string, number>;
  change: (answers: Record<string, number>) => void;
}) {
  const s = ALL_SCALES.find((s) => s.id === id)!;
  const check = validateScaleAnswers(s, answers);
  return (
    <div className="scalebox">
      <p>{s.instructions}</p>
      {s.questions.map((q) => (
        <label key={q.id}>
          {q.text}
          {q.instruction && <small>{q.instruction}</small>}
          <select
            value={answers[q.id] ?? ""}
            onChange={(e) => {
              const next = { ...answers };
              if (e.target.value === "") delete next[q.id];
              else next[q.id] = Number(e.target.value);
              change(next);
            }}
          >
            <option value="">Sem resposta</option>
            {q.options.map((o, i) => (
              <option key={i} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      {check.individualAlerts.map((a) => (
        <p className="alarm" role="alert" key={a}>
          {a}
        </p>
      ))}
      <strong>
        {check.isComplete
          ? scaleText({ ...blank(), scales: { [id]: answers } })[0]
          : "Preenchimento parcial · sem escore"}
      </strong>
      <small>{s.referenceCitation}</small>
    </div>
  );
}
const drugs = [
  ...Object.values(ANTIDEPRESSANTS_DB).map((d) => ({
    name: d.name,
    type: d.class,
    info: "Meia-vida informada no Nexus · " + d.halfLifeHours,
  })),
  ...Object.values(ANTIPSYCHOTIC_DATABASE).map((d) => ({
    name: d.name,
    type: "Antipsicótico",
    info:
      "Métodos de equivalência no Nexus · " +
      Object.values(d.methods)
        .map((m) => m.methodName)
        .join(", "),
  })),
  ...Object.values(BZD_DATABASE).map((d) => ({
    name: d.name,
    type: d.category === "z_drug" ? "Hipnótico Z" : "Benzodiazepínico",
    info: "Meia-vida informada no Nexus · " + d.halfLifeHours,
  })),
].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
export function Resources({
  tab,
  select,
}: {
  tab: Resource;
  select: (r: Resource) => void;
}) {
  const [search, setSearch] = useState(""),
    [scale, setScale] = useState(""),
    [answers, setAnswers] = useState<Record<string, number>>({});
  const [calc, setCalc] = useState("IMC"),
    [a, setA] = useState(""),
    [b, setB] = useState(""),
    [sex, setSex] = useState("");
  const renal = calc === "TFG estimada",
    n = Number(a.replace(",", ".")),
    m = Number(b.replace(",", "."));
  const valid =
    Number.isFinite(n) &&
    Number.isFinite(m) &&
    n > 0 &&
    m > 0 &&
    (!renal || (m >= 18 && Number.isInteger(m) && sex));
  return (
    <>
      <div className="tabs">
        {resources.map((r) => (
          <button
            className={r === tab ? "selected" : ""}
            onClick={() => {
              select(r);
              setSearch("");
            }}
            key={r}
          >
            {r}
          </button>
        ))}
      </div>
      {tab === "Escalas" && (
        <section className="panel">
          <h2>Instrumentos do Nexus</h2>
          <p>
            Explore o instrumento aqui. Para acompanhar resultados ao longo do
            tempo, aplique a escala dentro da consulta.
          </p>
          <label>
            Instrumento
            <select
              value={scale}
              onChange={(e) => {
                setScale(e.target.value);
                setAnswers({});
              }}
            >
              <option value="">Selecionar escala</option>
              {ALL_SCALES.map((s) => (
                <option value={s.id} key={s.id}>
                  {s.acronym} · {s.title}
                </option>
              ))}
            </select>
          </label>
          {scale && (
            <ScaleForm id={scale} answers={answers} change={setAnswers} />
          )}
        </section>
      )}
      {tab === "Farmacologia" && (
        <section className="panel">
          <h2>Consulta farmacológica</h2>
          <p>
            Catálogo do Nexus Clínico. Consulte a bula profissional para a
            indicação, apresentação e dose em análise.
          </p>
          <label className="search">
            <Search />
            <input
              placeholder="Buscar fármaco ou classe"
              aria-label="Buscar fármaco ou classe"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          {drugs
            .filter((d) =>
              (d.name + " " + d.type)
                .toLocaleLowerCase()
                .includes(search.toLocaleLowerCase()),
            )
            .map((d) => (
              <details key={d.name}>
                <summary>
                  {d.name} <small>{d.type}</small>
                </summary>
                <p>{d.info}</p>
                <LinkOut href={official}>Bulário da Anvisa</LinkOut>
              </details>
            ))}
          {!drugs.some((d) =>
            (d.name + " " + d.type)
              .toLowerCase()
              .includes(search.toLowerCase()),
          ) && <p>Nenhum medicamento encontrado.</p>}
        </section>
      )}
      {tab === "Calculadoras" && (
        <section className="panel">
          <h2>Calcular uma medida</h2>
          <label>
            Calculadora
            <select
              value={calc}
              onChange={(e) => {
                setCalc(e.target.value);
                setA("");
                setB("");
                setSex("");
              }}
            >
              <option>IMC</option>
              <option>TFG estimada</option>
              {drugCalculators.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {drugCalculators.includes(calc) ? (
            <DrugCalculator key={calc} kind={calc} />
          ) : (
            <>
              <div className="grid2">
                {[
                  [renal ? "Creatinina (mg/dL)" : "Peso (kg)", a, setA],
                  [renal ? "Idade (anos completos)" : "Altura (cm)", b, setB],
                ].map(([l, v, set]) => (
                  <label key={String(l)}>
                    {String(l)}
                    <input
                      inputMode="decimal"
                      value={v as string}
                      onChange={(e) =>
                        (set as (x: string) => void)(e.target.value)
                      }
                    />
                  </label>
                ))}
              </div>
              {renal && (
                <label>
                  Sexo utilizado na equação
                  <select value={sex} onChange={(e) => setSex(e.target.value)}>
                    <option value="">Selecionar</option>
                    <option value="female">Feminino</option>
                    <option value="male">Masculino</option>
                  </select>
                </label>
              )}
              {valid && (
                <p className="result">
                  {renal
                    ? calculateEgfr(n, m, sex as "male" | "female").value +
                      " mL/min/1,73 m²"
                    : (n / (m / 100) ** 2).toLocaleString("pt-BR", {
                        maximumFractionDigits: 1,
                      }) + " kg/m²"}
                </p>
              )}
              {renal && (
                <LinkOut href="https://www.kidney.org/professionals/ckd-epi-creatinine-equation-2021">
                  CKD-EPI 2021 · adultos
                </LinkOut>
              )}
            </>
          )}
          <h3>Ferramentas do Nexus original</h3>
          <p>
            Abrem sem dados do paciente. Confira os campos do simulador antes de
            interpretar o resultado.
          </p>
          {[
            ["antidepressant", "Troca de antidepressivos"],
            ["benzodiazepine", "Retirada de benzodiazepínicos"],
            ["antipsychotic", "Equivalência de antipsicóticos"],
            ["cv", "Risco cardiovascular"],
          ].map(([id, title]) => (
            <div className="linkrow" key={id}>
              <LinkOut
                href={"https://nexusclinico.ai.studio/calculadoras/" + id}
              >
                {title}
              </LinkOut>
            </div>
          ))}
        </section>
      )}
      {tab === "Recomendações" && (
        <section className="panel">
          <h2>Diretrizes de consulta</h2>
          <p>
            Para incorporar uma orientação, registre no plano a decisão pactuada
            com o paciente.
          </p>
          {guidelines.map(([title, desc, source, url]) => (
            <article className="reference" key={title}>
              <h3>{title}</h3>
              <p>{desc}</p>
              <LinkOut href={url}>{source}</LinkOut>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
