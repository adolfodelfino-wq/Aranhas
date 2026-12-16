import { z } from "zod";
import { ALL_SCALES } from "../data/scalesData";
import { validateScaleAnswers } from "../utils/scaleValidation";

export const certainty = ["A verificar", "Confirmado", "Hipótese"] as const;
export const eem = [
  "Consciência",
  "Atenção",
  "Sensopercepção",
  "Orientação",
  "Memória",
  "Inteligência",
  "Afetividade",
  "Pensamento",
  "Juízo crítico",
  "Conduta",
  "Linguagem",
];
export const groups = {
  Subjetivo: [
    "Queixas e objetivos",
    "Evolução desde a última consulta",
    "Medicações em uso",
    "Psicoterapia em curso",
  ],
  SIFE: ["Sentimentos", "Ideias", "Funcionalidade", "Expectativas"],
  MCCP: [
    "Experiência de adoecimento",
    "Contexto pessoal e familiar",
    "Plano comum e responsabilidades",
    "Relação médico-pessoa",
  ],
  Objetivo: ["Achados clínicos", "Exames e resultados"],
  EEM: eem,
  Avaliação: ["Avaliação clínica", "Avaliação de risco", "Fatores de proteção"],
  Plano: [
    "Plano terapêutico",
    "Ajustes de medicação",
    "Exames solicitados",
    "Plano de segurança",
    "Psicoterapia proposta",
    "Encaminhamentos",
  ],
};
export const situations = [
  "Em acompanhamento",
  "Em reavaliação",
  "Seguimento encerrado",
];
const note = z.object({
  text: z.string(),
  status: z.enum(certainty),
  origin: z.string().optional(),
});
const task = z.object({ id: z.string(), text: z.string(), done: z.boolean() });
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const visitSchema = z.object({
  date: isoDate.or(z.literal("")),
  next: isoDate.or(z.literal("")),
  situation: z.string(),
  guidance: z.string(),
  fields: z.record(z.string(), note),
  tasks: z.array(task),
  scales: z.record(z.string(), z.record(z.string(), z.number())),
});
export type Visit = z.infer<typeof visitSchema>;
const revision = z.object({
  at: z.string(),
  approved: z.boolean(),
  value: visitSchema,
  reviewer: z.string(),
});
const encounter = z.object({
  id: z.string(),
  versions: z.array(revision).min(1),
});
const patient = z.object({
  id: z.string(),
  name: z.string().min(1),
  created: z.string(),
  encounters: z.array(encounter),
});
export const ledger = z.object({
  format: z.literal(1),
  patients: z.array(patient),
});
export type Ledger = z.infer<typeof ledger>;
export type Patient = z.infer<typeof patient>;
export type Encounter = z.infer<typeof encounter>;
export const blank = (): Visit => ({
  date: "",
  next: "",
  situation: "",
  guidance: "",
  fields: {},
  tasks: [],
  scales: {},
});
export const latest = (e: Encounter) => e.versions[e.versions.length - 1];
export const fmt = (date: string) =>
  date ? date.split("-").reverse().join("/") : "";
export function ordered(p: Patient) {
  return [...p.encounters].sort(
    (a, b) =>
      latest(b).value.date.localeCompare(latest(a).value.date) ||
      latest(b).at.localeCompare(latest(a).at),
  );
}
export function scaleText(v: Visit) {
  return ALL_SCALES.flatMap((s) => {
    const a = v.scales[s.id];
    if (!a || !Object.keys(a).length) return [];
    const check = validateScaleAnswers(s, a);
    const result = check.isComplete ? s.calculateResult(a) : null;
    const score = result
      ? s.id === "cssrs"
        ? [result.ideationSeverityText, result.behaviorText]
            .filter(Boolean)
            .join(" · ") || result.classification
        : s.id === "mdq"
          ? result.totalScore +
            " / 13 itens afirmativos. A interpretação requer verificar simultaneidade e prejuízo funcional."
          : s.id === "whoqol-srpb"
            ? "Respostas registradas"
            : result.totalScore +
              " / " +
              result.maxScore +
              (["phq-9", "gad-7"].includes(s.id)
                ? " · " + result.classification
                : "")
      : s.id === "mdq"
        ? "incompleta. Verificar sintomas, simultaneidade e prejuízo funcional."
        : "incompleta";
    return [s.acronym + " · " + score, ...check.individualAlerts];
  });
}
export function summary(v: Visit) {
  const section = (name: keyof typeof groups) =>
    groups[name].flatMap((k) => {
      const f = v.fields[k];
      return f?.text.trim()
        ? [
            k +
              " (" +
              f.status.toLowerCase() +
              ") — " +
              f.text.trim() +
              (f.origin ? " [consulta de " + fmt(f.origin) + "]" : ""),
          ]
        : [];
    });
  const blocks = [
    ["S", [...section("Subjetivo"), ...section("SIFE"), ...section("MCCP")]],
    ["O", [...section("Objetivo"), ...section("EEM"), ...scaleText(v)]],
    [
      "A",
      [
        ...section("Avaliação"),
        ...(v.situation ? ["Situação clínica · " + v.situation] : []),
      ],
    ],
    [
      "P",
      [
        ...section("Plano"),
        ...v.tasks
          .filter((t) => t.text.trim())
          .map(
            (t) =>
              (t.done ? "Pendência concluída · " : "Pendência aberta · ") +
              t.text,
          ),
        ...(v.next ? ["Retorno · " + fmt(v.next)] : []),
        ...(v.guidance.trim()
          ? ["Orientação ao paciente · " + v.guidance.trim()]
          : []),
      ],
    ],
  ] as const;
  return blocks
    .filter(([, lines]) => lines.length)
    .map(([label, lines]) => label + "\n" + lines.join("\n"))
    .join("\n\n");
}
export function saveVisit(
  db: Ledger,
  pid: string,
  eid: string,
  v: Visit,
  approved: boolean,
  reviewer: string,
): Ledger {
  if (!v.date) throw Error("Informe a data da consulta na aba SOAP.");
  if (!summary(v))
    throw Error("Registre o conteúdo da consulta antes de salvar.");
  if (approved && !reviewer.trim())
    throw Error("Identifique o médico responsável pela revisão.");
  if (v.next && v.next < v.date)
    throw Error("O retorno deve ser na data da consulta ou depois dela.");
  const copy = structuredClone(db),
    p = copy.patients.find((p) => p.id === pid);
  if (!p) throw Error("Paciente indisponível.");
  const version = {
    at: new Date().toISOString(),
    value: structuredClone(v),
    approved,
    reviewer: approved ? reviewer.trim() : "",
  };
  const e = p.encounters.find((e) => e.id === eid);
  if (e) e.versions.push(version);
  else p.encounters.push({ id: eid, versions: [version] });
  return copy;
}
