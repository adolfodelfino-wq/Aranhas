import React, { useState, useEffect } from "react";
import {
  Check,
  ClipboardCopy,
  FileCheck2,
  History,
  Plus,
  Save,
  X,
} from "lucide-react";
import {
  blank,
  certainty,
  fmt,
  groups,
  latest,
  ordered,
  situations,
  summary,
  type Encounter,
  type Patient,
  type Visit,
} from "./model";
import { ALL_SCALES } from "../data/scalesData";
import { Resources, ScaleForm, type Resource } from "./Resources";
type Props = {
  patient: Patient;
  encounter?: Encounter;
  save: (v: Visit, approved: boolean, reviewer: string) => Promise<void>;
  close: () => void;
  dirty: (v: boolean) => void;
};
const tabs = [
  "SOAP",
  "EEM",
  "Escalas",
  "Seguimento",
  "Apoio clínico",
  "Revisão",
  "Histórico",
];
export function Editor({ patient, encounter, save, close, dirty }: Props) {
  const last = encounter && latest(encounter);
  const [v, setV] = useState<Visit>(() =>
      structuredClone(last?.value || blank()),
    ),
    [tab, setTab] = useState("SOAP"),
    [scale, setScale] = useState(""),
    [resource, setResource] = useState<Resource>("Farmacologia"),
    [reviewer, setReviewer] = useState(""),
    [checked, setChecked] = useState(false),
    [working, setWorking] = useState(false),
    [msg, setMsg] = useState("");
  const modified = JSON.stringify(v) !== JSON.stringify(last?.value || blank()),
    approved = Boolean(last?.approved && !modified);
  useEffect(() => {
    dirty(modified);
    return () => dirty(false);
  }, [modified, dirty]);
  const update = (next: Visit) => {
    setV(next);
    setChecked(false);
    setMsg("");
  };
  const prior = ordered(patient).find(
    (e) =>
      e.id !== encounter?.id &&
      latest(e).approved &&
      (!v.date || latest(e).value.date <= v.date),
  );
  const lines = summary(v);
  const guidanceOptions = groups.Plano.flatMap((key) => {
    const note = v.fields[key];
    return note?.status === "Confirmado" && note.text.trim()
      ? [[key, note.text.trim()]]
      : [];
  });
  if (v.next)
    guidanceOptions.push([
      "Data de retorno",
      "Retorno em " + fmt(v.next) + ".",
    ]);

  const field = (key: string) => {
    const f = v.fields[key] || { text: "", status: "A verificar" as const };
    return (
      <div className="field" key={key}>
        <label>
          {key}
          <textarea
            rows={2}
            value={f.text}
            onChange={(e) =>
              update({
                ...v,
                fields: { ...v.fields, [key]: { ...f, text: e.target.value } },
              })
            }
          />
        </label>
        {(f.text || f.origin) && (
          <div className="source">
            <select
              aria-label={"Qualificação de " + key}
              value={f.status}
              onChange={(e) =>
                update({
                  ...v,
                  fields: {
                    ...v.fields,
                    [key]: { ...f, status: e.target.value as typeof f.status },
                  },
                })
              }
            >
              {certainty.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            {f.origin && <small>Origem · {fmt(f.origin)}</small>}
          </div>
        )}
      </div>
    );
  };
  async function commit(approve: boolean) {
    setWorking(true);
    setMsg("");
    try {
      await save(v, approve, reviewer);
      setChecked(false);
      setMsg(
        approve
          ? "Versão aprovada. Os textos estão disponíveis para copiar."
          : "Rascunho salvo.",
      );
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setWorking(false);
    }
  }
  async function copy(s: string) {
    if (!approved || !s) return;
    try {
      await navigator.clipboard.writeText(s);
      setMsg("Texto copiado.");
    } catch {
      setMsg(
        "A cópia automática foi bloqueada. Selecione o texto aprovado e copie manualmente.",
      );
    }
  }
  return (
    <>
      <div className="breadcrumb">
        <button onClick={close}>Consultas</button> / {patient.name}
      </div>
      <div className="titleRow">
        <div>
          <h1>{encounter ? "Consulta de seguimento" : "Nova consulta"}</h1>
          <p>{patient.name}</p>
        </div>
        <span className="badge">
          {approved
            ? "Aprovada"
            : modified
              ? "Alterações por salvar"
              : "Rascunho"}
        </span>
      </div>
      <div className="tabs">
        {tabs.map((t) => (
          <button
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "SOAP" && (
        <>
          <section className="panel">
            <div className="grid2">
              <label>
                Data da consulta
                <input
                  type="date"
                  value={v.date}
                  onChange={(e) => update({ ...v, date: e.target.value })}
                />
              </label>
              <label>
                Situação clínica
                <select
                  value={v.situation}
                  onChange={(e) => update({ ...v, situation: e.target.value })}
                >
                  <option value="">Sem classificação</option>
                  {situations.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            {prior && (
              <details>
                <summary>
                  Preparar com a consulta de {fmt(latest(prior).value.date)}
                </summary>
                <pre>{summary(latest(prior).value)}</pre>
                <p>Traga apenas os dados que deseja conferir hoje.</p>
                {[
                  "Medicações em uso",
                  "Psicoterapia em curso",
                  "Plano terapêutico",
                  "Encaminhamentos",
                ]
                  .filter((k) => latest(prior).value.fields[k]?.text.trim())
                  .map((k) => (
                    <button
                      className="outline"
                      disabled={!!v.fields[k]?.text}
                      key={k}
                      onClick={() =>
                        update({
                          ...v,
                          fields: {
                            ...v.fields,
                            [k]: {
                              text: latest(prior).value.fields[k].text,
                              status: "A verificar",
                              origin: latest(prior).value.date,
                            },
                          },
                        })
                      }
                    >
                      Reutilizar · {k}
                    </button>
                  ))}
              </details>
            )}
          </section>
          {(["Subjetivo", "Objetivo", "Avaliação", "Plano"] as const).map(
            (name, i) => (
              <section className="panel" key={name}>
                <h2>
                  <span className="letter">{"SOAP"[i]}</span>
                  {name}
                </h2>
                <div className="grid2">{groups[name].map(field)}</div>
                {name === "Subjetivo" &&
                  (["SIFE", "MCCP"] as const).map((g) => (
                    <details key={g}>
                      <summary>
                        {g === "SIFE"
                          ? "SIFE · experiência da pessoa"
                          : "MCCP · consulta centrada na pessoa"}
                      </summary>
                      <div className="grid2">{groups[g].map(field)}</div>
                    </details>
                  ))}
              </section>
            ),
          )}
        </>
      )}
      {tab === "EEM" && (
        <section className="panel">
          <h2>Exame do Estado Mental</h2>
          <p>CASOMIAPeJUCOL · Registre os domínios avaliados nesta consulta.</p>
          <div className="grid2">{groups.EEM.map(field)}</div>
        </section>
      )}
      {tab === "Escalas" && (
        <section className="panel">
          <h2>Escalas desta consulta</h2>
          <label>
            Instrumento
            <select value={scale} onChange={(e) => setScale(e.target.value)}>
              <option value="">Selecionar instrumento</option>
              {ALL_SCALES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.acronym}
                  {Object.keys(v.scales[s.id] || {}).length
                    ? " · com respostas"
                    : ""}{" "}
                  — {s.title}
                </option>
              ))}
            </select>
          </label>
          {scale && (
            <ScaleForm
              id={scale}
              answers={v.scales[scale] || {}}
              change={(a) =>
                update({ ...v, scales: { ...v.scales, [scale]: a } })
              }
            />
          )}
        </section>
      )}
      {tab === "Apoio clínico" && (
        <Resources tab={resource} select={setResource} />
      )}
      {tab === "Seguimento" && (
        <section className="panel">
          <h2>Preparar o retorno</h2>
          <label>
            Data de retorno pactuada
            <input
              type="date"
              value={v.next}
              onChange={(e) => update({ ...v, next: e.target.value })}
            />
          </label>
          <h3>Pendências da consulta</h3>
          {v.tasks.map((t) => (
            <div className="task" key={t.id}>
              <input
                aria-label="Marcar pendência concluída"
                type="checkbox"
                checked={t.done}
                onChange={(e) =>
                  update({
                    ...v,
                    tasks: v.tasks.map((x) =>
                      x.id === t.id ? { ...x, done: e.target.checked } : x,
                    ),
                  })
                }
              />
              <input
                aria-label="Descrição da pendência"
                value={t.text}
                onChange={(e) =>
                  update({
                    ...v,
                    tasks: v.tasks.map((x) =>
                      x.id === t.id ? { ...x, text: e.target.value } : x,
                    ),
                  })
                }
              />
              <button
                className="iconbtn"
                aria-label="Remover pendência"
                onClick={() =>
                  update({ ...v, tasks: v.tasks.filter((x) => x.id !== t.id) })
                }
              >
                <X size={16} />
              </button>
            </div>
          ))}
          <button
            className="outline"
            onClick={() =>
              update({
                ...v,
                tasks: [
                  ...v.tasks,
                  { id: crypto.randomUUID(), text: "", done: false },
                ],
              })
            }
          >
            <Plus /> Adicionar pendência
          </button>
          <details>
            <summary>Preparar orientação a partir do plano</summary>
            <p>
              Selecione os itens confirmados que deseja incluir e ajuste a
              linguagem da mensagem antes da aprovação.
            </p>
            {guidanceOptions.length ? (
              guidanceOptions.map(([key, text]) => (
                <button
                  className="outline"
                  disabled={v.guidance.split("\n").includes(text)}
                  key={key}
                  onClick={() =>
                    update({
                      ...v,
                      guidance: [v.guidance.trim(), text]
                        .filter(Boolean)
                        .join("\n"),
                    })
                  }
                >
                  <Plus />
                  {key}
                </button>
              ))
            ) : (
              <small>
                Os itens marcados como confirmados no plano e a data de retorno
                aparecem aqui.
              </small>
            )}
          </details>
          <label>
            Orientação ao paciente
            <textarea
              rows={6}
              value={v.guidance}
              onChange={(e) => update({ ...v, guidance: e.target.value })}
            />
          </label>
          <small>
            Escreva a mensagem que o paciente deve receber. Hipóteses, anotações
            internas e escalas ficam no registro clínico.
          </small>
        </section>
      )}
      {tab === "Revisão" && (
        <section className="panel">
          <h2>Evolução para o prontuário</h2>
          <pre>{lines || "Os campos preenchidos aparecerão aqui."}</pre>
          <button
            className="outline"
            disabled={!approved}
            onClick={() =>
              copy(
                "Consulta de " +
                  fmt(v.date) +
                  " · " +
                  patient.name +
                  "\n\n" +
                  lines,
              )
            }
          >
            <ClipboardCopy />
            Copiar evolução
          </button>
          <h3>Orientação ao paciente</h3>
          <pre>{v.guidance || "Orientação ainda não registrada."}</pre>
          <button
            className="outline"
            disabled={!approved || !v.guidance.trim()}
            onClick={() => copy(v.guidance.trim())}
          >
            <ClipboardCopy />
            Copiar orientação
          </button>
          {!approved && (
            <div className="approve">
              <h3>Revisão médica</h3>
              <label>
                Identificação do médico revisor
                <input
                  value={reviewer}
                  onChange={(e) => setReviewer(e.target.value)}
                  placeholder="Nome e CRM"
                />
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setChecked(e.target.checked)}
                />
                Revisei a evolução, a origem dos dados e a orientação destinada
                ao paciente.
              </label>
              <button
                className="primary"
                disabled={!checked || !reviewer.trim() || working || !lines}
                onClick={() => commit(true)}
              >
                <FileCheck2 />
                Aprovar esta versão
              </button>
            </div>
          )}
        </section>
      )}
      {tab === "Histórico" && (
        <section className="panel">
          <h2>
            <History /> Histórico de alterações
          </h2>
          {!encounter && (
            <p>As versões aparecerão após o primeiro salvamento.</p>
          )}
          {encounter?.versions
            .map((r, i) => (
              <details key={i}>
                <summary>
                  Versão {i + 1} · {r.approved ? "Aprovada" : "Rascunho"}{" "}
                  <small>{new Date(r.at).toLocaleString("pt-BR")}</small>
                </summary>
                <p>{r.reviewer && "Revisão médica · " + r.reviewer}</p>
                <p>Consulta de {fmt(r.value.date)}</p>
                <pre>{summary(r.value)}</pre>
                {Object.entries(r.value.scales)
                  .filter(([, a]) => Object.keys(a).length)
                  .map(([id, a]) => (
                    <p key={id}>
                      {ALL_SCALES.find((s) => s.id === id)?.acronym} ·{" "}
                      {Object.entries(a)
                        .map(([q, n]) => q + " = " + n)
                        .join(" | ")}
                    </p>
                  ))}
              </details>
            ))
            .reverse()}
        </section>
      )}
      <div className="savebar">
        <span role="status">{msg || "Salve o rascunho antes de sair."}</span>
        <button
          className="outline"
          disabled={working || (!modified && !!last)}
          onClick={() => commit(false)}
        >
          <Save />
          Salvar rascunho
        </button>
        {tab !== "Revisão" && (
          <button className="primary" onClick={() => setTab("Revisão")}>
            <Check />
            Revisar evolução
          </button>
        )}
      </div>
    </>
  );
}
