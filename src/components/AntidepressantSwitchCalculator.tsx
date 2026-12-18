import './antidepressant-switch.css';
import React, { useState } from 'react';
import {
  ANTIDEPRESSANTS_DB,
  calculateAntidepressantTransition,
  EQUIVALENCE_REFERENCE_TABLE,
  AntidepressantSwitchPlan,
} from '../utils/antidepressantSwitching';
import {
  Pill,
  ArrowRight,
  ArrowLeftRight,
  ShieldAlert,
  Calendar,
  AlertTriangle,
  Info,
  Copy,
  FileCheck,
  BookOpen,
  Activity,
  Table as TableIcon,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react';

interface AntidepressantSwitchCalculatorProps {
  onImportToSoap?: (text: string, title: string) => void;
  onOpenEvidenceModal?: () => void;
}

export const AntidepressantSwitchCalculator: React.FC<AntidepressantSwitchCalculatorProps> = ({
  onImportToSoap,
  onOpenEvidenceModal,
}) => {
  const drugKeys = Object.keys(ANTIDEPRESSANTS_DB);

  const [sourceDrugId, setSourceDrugId] = useState<string>('sertralina');
  const [sourceDose, setSourceDose] = useState<number>(100);
  const [targetDrugId, setTargetDrugId] = useState<string>('desvenlafaxina');
  const [copied, setCopied] = useState(false);
  const [imported, setImported] = useState(false);
  const [showFullEquivalenceTable, setShowFullEquivalenceTable] = useState(false);

  const plan: AntidepressantSwitchPlan = calculateAntidepressantTransition(
    sourceDrugId,
    sourceDose,
    targetDrugId
  );

  const handleSwap = () => {
    const prevSource = sourceDrugId;
    const prevTarget = targetDrugId;
    setSourceDrugId(prevTarget);
    setTargetDrugId(prevSource);
    setSourceDose(plan.recommendedTargetDoseMg);
  };

  const handleCopyPlan = () => {
    navigator.clipboard.writeText(plan.soapPrescriptionText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleExportSoap = () => {
    if (onImportToSoap) {
      onImportToSoap(
        plan.soapPrescriptionText,
        `Transição: ${plan.sourceDrug.name} -> ${plan.targetDrug.name}`
      );
      setImported(true);
      setTimeout(() => setImported(false), 3000);
    }
  };

  const critical = plan.clinicalRisks.serotoninSyndrome.risk === 'Crítico';
  return (
    <div className="nx-switch">
      <section className="sw-panel sw-intro">
        <div>
          <h2><Pill size={21}/>Troca de antidepressivos</h2>
          <p>Maudsley, 15ª ed. · Hayasaka (2015) · CANMAT 2023 · NHS SPS 2024</p>
        </div>
        <button type="button" className="sw-btn" aria-expanded={showFullEquivalenceTable}
          aria-controls={showFullEquivalenceTable ? 'sw-equivalences' : undefined}
          onClick={()=>setShowFullEquivalenceTable(!showFullEquivalenceTable)}>
          <TableIcon size={18}/>{showFullEquivalenceTable?'Ocultar equivalências':'Ver equivalências'}
          {showFullEquivalenceTable?<ChevronUp size={16}/>:<ChevronDown size={16}/>}
        </button>
      </section>
      {showFullEquivalenceTable && (
        <section id="sw-equivalences" className="sw-panel">
          <h3><BookOpen size={18}/>Equivalências de referência</h3>
          <p>Comparação com fluoxetina 40 mg/dia. As estimativas de Hayasaka et al. (2015) não definem a dose de início.</p>
          <table className="sw-table sw-equivalence" aria-label="Equivalências de antidepressivos">
            <thead><tr>
              <th scope="col">Antidepressivo</th><th scope="col">Classe</th><th scope="col">Equivalência</th>
              <th scope="col">Meia-vida</th><th scope="col">Hayasaka (2015)</th>
            </tr></thead>
            <tbody>{EQUIVALENCE_REFERENCE_TABLE.map(row=>(
              <tr key={row.drug}>
                <th scope="row">{row.drug}</th>
                <td><b>Classe</b>{row.class}</td>
                <td><b>Equivalência</b>{row.dose40Eq}</td>
                <td><b>Meia-vida</b>{row.halfLife}</td>
                <td><b>Hayasaka (2015)</b>{row.isPrimaryHayasaka?'Análise primária':'Não avaliado'}</td>
              </tr>
            ))}</tbody>
          </table>
          <button type="button" className="sw-btn" onClick={()=>{
            setShowFullEquivalenceTable(false);
            document.getElementById('sw-current')?.scrollIntoView({block:'start'});
          }}>Fechar e voltar à troca</button>
        </section>
      )}
      <section className="sw-inputs" aria-label="Seleção de medicamentos">
        <div className="sw-panel">
          <div className="sw-label"><label htmlFor="sw-current">1. Medicação atual</label><span>{plan.sourceDrug.class}</span></div>
          <select id="sw-current"
                value={sourceDrugId}
                onChange={(e) => {
                  const newId = e.target.value;
                  setSourceDrugId(newId);
                  const newDrug = ANTIDEPRESSANTS_DB[newId];
                  if (newDrug && Array.isArray(newDrug.standardDoses) && !newDrug.standardDoses.includes(sourceDose)) {
                    setSourceDose(newDrug.standardDoses[1] || newDrug.standardDoses[0] || 20);
                  }
                }}
          >
            {drugKeys.map(key=><option key={key} value={key}>{ANTIDEPRESSANTS_DB[key].name}</option>)}
          </select>
          <div className="sw-dose">
            <label htmlFor="sw-dose">Dose atual (mg/dia)</label>
            <input id="sw-dose" inputMode="decimal" step="any"
                  type="number"
                  min={1}
                  max={600}
                  value={sourceDose || ''}
                  aria-invalid={!plan.isValidInput}
                  aria-describedby={plan.isValidInput ? undefined : 'sw-error'}
                  onChange={(e) => setSourceDose(parseFloat(e.target.value) || 0)}
            />
          </div>
          <div className="sw-quick" role="group" aria-label="Doses usuais">
            {plan.sourceDrug.standardDoses.map(d=>(
              <button key={d} type="button" aria-pressed={sourceDose===d} onClick={()=>setSourceDose(d)}>{d} mg</button>
            ))}
          </div>
          <p>Faixa de referência de {plan.sourceDrug.minTherapeuticDose} a {plan.sourceDrug.maxRecommendedDose} mg/dia</p>
        </div>
        <button className="sw-btn sw-swap" type="button" disabled={!plan.isValidInput} onClick={handleSwap} aria-label="Inverter medicamentos" title="Inverter medicamentos">
          <ArrowLeftRight size={18}/><span>Inverter medicamentos</span>
        </button>
        <div className="sw-panel">
          <div className="sw-label"><label htmlFor="sw-target">2. Nova medicação</label><span>{plan.targetDrug.class}</span></div>
          <select id="sw-target" value={targetDrugId} onChange={event=>setTargetDrugId(event.target.value)}>
            {drugKeys.map(key=><option key={key} value={key} disabled={key===sourceDrugId}>{ANTIDEPRESSANTS_DB[key].name}</option>)}
          </select>
          <dl className="sw-details">
            <div><dt>Apresentações</dt><dd>{plan.targetDrug.standardDoses.join(', ')} mg</dd></div>
            <div><dt>Meia-vida</dt><dd>{plan.targetDrug.halfLifeHours}</dd></div>
          </dl>
        </div>
      </section>
      {!plan.isValidInput ? (
        <div id="sw-error" role="alert" className="sw-risk" data-warning="true">
          <h4><AlertTriangle size={18}/>Confira a dose atual</h4>
          <p>{plan.strategySummary}</p>
        </div>
      ) : (
        <>
          <section className="sw-panel sw-summary">
            <div className="sw-heading">
              <h3 className="sw-pair"><span>{plan.sourceDrug.name} · {plan.sourceDoseMg} mg/dia</span>
                <ArrowRight size={18} aria-label="para"/><span>{plan.targetDrug.name}</span></h3>
              {onOpenEvidenceModal&&<button type="button" className="sw-btn" onClick={onOpenEvidenceModal}><BookOpen size={17}/>Evidências</button>}
            </div>
            <div className="sw-risk" data-critical={critical} data-warning={!plan.hasValidatedProtocol||plan.strategyType==='washout'}>
              <div className="sw-label">
                <h4>{critical?<ShieldAlert size={19}/>:!plan.hasValidatedProtocol?<AlertTriangle size={19}/>:<Info size={18}/>}
                  {plan.hasValidatedProtocol?plan.strategyTitle:'Transição individualizada'}</h4>
                {plan.hasValidatedProtocol&&plan.durationWeeks>0&&<span>≈ {plan.durationWeeks} {plan.durationWeeks===1?'semana':'semanas'}</span>}
              </div>
              {critical&&<strong>Risco crítico de síndrome serotoninérgica</strong>}
              <p>{plan.strategySummary}</p>
            </div>
            <div className="sw-metrics">
              <div><h4>Dose de introdução</h4><strong>{plan.recommendedStartingDoseMg} mg/dia</strong>
                <p>Confira o momento de início e os alertas da transição.</p></div>
              <div><h4>Faixa terapêutica de referência</h4>
                <strong>{plan.referenceTherapeuticRange.min} a {plan.referenceTherapeuticRange.max} {plan.referenceTherapeuticRange.unit}</strong>
                <p>{plan.referenceTherapeuticRange.clinicalNotes||'Referência em adultos (Maudsley).'}</p></div>
              <div><h4>Equivalência nos ensaios</h4>
                <strong>{plan.estimatedEquivalence.available?plan.estimatedEquivalence.valueText:'Não disponível'}</strong>
                <p>{plan.estimatedEquivalence.available?'Estimativa descritiva. Não use como dose inicial automática.':'Sem estimativa na análise primária de Hayasaka (2015).'}</p></div>
            </div>
          </section>
          <section className="sw-panel sw-plan">
            <div className="sw-heading">
              <h3><Calendar size={19}/>{plan.hasValidatedProtocol?'Cronograma de transição':'Planejamento individual'}</h3>
              <div className="sw-actions">
                <button type="button" className="sw-btn" onClick={handleCopyPlan}>
                  {copied?<Check size={17}/>:<Copy size={17}/>}{copied?'Copiado':'Copiar registro'}
                </button>
                {onImportToSoap&&<button type="button" className="sw-btn sw-primary" onClick={handleExportSoap}>
                  <FileCheck size={17}/>{imported?'Inserido no SOAP':'Inserir no plano SOAP'}
                </button>}
              </div>
            </div>
            {plan.hasValidatedProtocol?(
              <table className="sw-table sw-timeline" aria-label="Etapas da transição">
                <thead><tr>
                  <th scope="col">Período</th>
                  <th scope="col">Desmame · {plan.sourceDrug.name}</th>
                  <th scope="col">Introdução · {plan.targetDrug.name}</th>
                  <th scope="col">Conduta clínica</th>
                  <th scope="col">O que monitorar</th>
                </tr></thead>
                <tbody>{plan.timelineSteps.map(step=>(
                  <tr key={step.stepNumber}>
                    <th scope="row">{step.periodLabel}</th>
                    <td className="sw-from"><b>Desmame · {plan.sourceDrug.name}</b>{step.sourceDose}</td>
                    <td className="sw-to"><b>Introdução · {plan.targetDrug.name}</b>{step.targetDose}</td>
                    <td><b>Conduta clínica</b>{step.clinicalAction}</td>
                    <td><b>O que monitorar</b>{step.symptomsToMonitor}</td>
                  </tr>
                ))}</tbody>
              </table>
            ):(
              <div className="sw-risk" data-warning="true" data-critical={critical}>
                <h4><AlertTriangle size={18}/>Sem cronograma automático para esta combinação</h4>
                <p>O planejamento exige avaliação individualizada pelo médico assistente ou psiquiatra, considerando meias-vidas, interações e gravidade dos sintomas prévios.</p>
              </div>
            )}
          </section>
          <div className="sw-notes">
            {/* Racional */}
            <div className="sw-panel">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <Activity className="w-4 h-4 text-teal-700" />
                <h3 className="font-semibold text-slate-900 text-xs uppercase tabular-nums">
                  Fundamentos farmacológicos
                </h3>
              </div>
              <ul className="space-y-2 text-xs text-slate-700 leading-relaxed">
                {plan.pharmacologicalRationale.map((rat, i) => (
                  <li key={`rat-${i}`} className="flex items-start gap-2">
                    <span className="text-teal-700 font-bold">•</span>
                    <span>{rat}</span>
                  </li>
                ))}
                {plan.clinicalRisks.cypInteractions.map((cyp, i) => (
                  <li key={`cyp-${i}`} className="flex items-start gap-2 text-amber-900 bg-amber-50 p-2.5 rounded border border-amber-200">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span><strong>Interação CYP450:</strong> {cyp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Alertas */}
            <div className="sw-panel">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <h3 className="font-bold text-slate-900 text-xs uppercase tabular-nums">
                  Alertas e monitoramento
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 space-y-1">
                  <div className="sw-label">
                    <strong className="text-slate-800">Síndrome de descontinuação (FINISH)</strong>
                    <span className="text-xs px-2 py-0.5 rounded font-bold bg-amber-100 text-amber-900 border border-amber-300">
                      {plan.clinicalRisks.discontinuationSyndrome.risk}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {plan.clinicalRisks.discontinuationSyndrome.note}
                  </p>
                </div>

                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 space-y-1">
                  <div className="sw-label">
                    <strong className="text-slate-800">Síndrome serotoninérgica</strong>
                    <span data-critical={critical}>
                      {plan.clinicalRisks.serotoninSyndrome.risk}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {plan.clinicalRisks.serotoninSyndrome.note}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
