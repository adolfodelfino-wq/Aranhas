import React, { useState } from "react";
import {
  ANTIDEPRESSANTS_DB,
  calculateAntidepressantTransition,
} from "../utils/antidepressantSwitching";
import {
  ANTIPSYCHOTIC_DATABASE,
  calculateAntipsychoticEquivalenceV2,
} from "../utils/antipsychoticEquivalence";
import {
  BZD_DATABASE,
  calculateDiazepamEquivalent,
} from "../utils/benzodiazepineTapering";
export const drugCalculators = [
  "Equivalência de antipsicóticos",
  "Equivalência de benzodiazepínicos",
  "Transição entre antidepressivos",
];
export function DrugCalculator({ kind }: { kind: string }) {
  const [drug, setDrug] = useState(""),
    [target, setTarget] = useState(""),
    [dose, setDose] = useState(""),
    [first, setFirst] = useState("");
  const antipsychotic = kind === drugCalculators[0],
    bzd = kind === drugCalculators[1],
    transition = kind === drugCalculators[2];
  const drugs = antipsychotic
    ? Object.values(ANTIPSYCHOTIC_DATABASE).filter((d) => d.route === "oral")
    : bzd
      ? Object.values(BZD_DATABASE).filter(
          (d) => d.category === "benzodiazepine",
        )
      : Object.values(ANTIDEPRESSANTS_DB);
  const n = Number(dose.replace(",", "."));
  function result() {
    if (!drug || !Number.isFinite(n) || n <= 0) return;
    if (antipsychotic) {
      if (!first) return;
      if (n > 2000)
        return <p>O valor excede o intervalo de entrada do método.</p>;
      const r = calculateAntipsychoticEquivalenceV2({
        drugId: drug,
        doseMg: n,
        isFirstEpisode: first === "sim",
      });
      return (
        <>
          <h3>Estimativa comparativa</h3>
          {[r.primaryResult, ...r.comparativeResults]
            .filter(Boolean)
            .map((m) => (
              <p key={m!.method}>
                {m!.methodName} · {m!.equivalentCpzeMg} mg de clorpromazina
                <br />
                <small>
                  {m!.referenceCitation} · {m!.limitations}
                </small>
              </p>
            ))}
          <p>
            {r.doseResponseCaveat} {r.firstEpisodeNotice} {r.clozapineNotice}
          </p>
        </>
      );
    }
    if (bzd) {
      const r = calculateDiazepamEquivalent(drug, n);
      return (
        <>
          <p className="result">
            Equivalente aproximado · {r.equivalentDiazepamMg} mg de diazepam
            oral
          </p>
          <p>
            A equivalência varia entre pessoas. Uma troca exige avaliar
            resposta, tolerabilidade e risco de abstinência.
          </p>
          <a
            href="https://sps.nhs.uk/articles/oral-benzodiazepines-and-choosing-equivalent-doses/"
            target="_blank"
            rel="noreferrer"
          >
            Equivalências orais · NHS SPS
          </a>
        </>
      );
    }
    if (!target || target === drug) return;
    const r = calculateAntidepressantTransition(drug, n, target);
    if (!r.isValidInput) return <p>{r.validationError}</p>;
    return (
      <>
        <h3>{r.strategyTitle}</h3>
        <p>{r.unsupportedReason || r.strategySummary}</p>
        <p>{r.clinicalRisks.serotoninSyndrome.note}</p>
        <small>Base do Nexus · {r.evidenceSource}</small>
      </>
    );
  }
  return (
    <>
      <p>
        Simulação farmacológica de referência. Uma alteração de prescrição
        precisa ser registrada pelo médico na consulta.
      </p>
      <label>
        Medicamento de origem
        <select value={drug} onChange={(e) => setDrug(e.target.value)}>
          <option value="">Selecionar fármaco</option>
          {drugs.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Dose oral em uso (mg/dia)
        <input
          inputMode="decimal"
          value={dose}
          onChange={(e) => setDose(e.target.value)}
        />
      </label>
      {antipsychotic && (
        <label>
          Primeiro episódio psicótico
          <select value={first} onChange={(e) => setFirst(e.target.value)}>
            <option value="">Selecionar</option>
            <option value="sim">Sim</option>
            <option value="não">Não</option>
          </select>
        </label>
      )}
      {transition && (
        <label>
          Medicamento de destino
          <select value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Selecionar fármaco</option>
            {drugs
              .filter((d) => d.id !== drug)
              .map((d) => (
                <option value={d.id} key={d.id}>
                  {d.name}
                </option>
              ))}
          </select>
        </label>
      )}
      {result()}
    </>
  );
}
