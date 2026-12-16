import type { ScaleResult } from '../types';

export const clinicianOnly = new Set(['meem','cssrs','ybocs','ham-a','snap-iv']);
export const canSelfFill = (id:string) => !clinicianOnly.has(id);

export function scaleNote(r: ScaleResult, acronym: string) {
  if (r.isComplete === false) return r.soapText;
  if (r.scaleId === 'cssrs') return 'Triagem de segurança · ' + r.classification + '. Avaliar diretamente a segurança e definir conduta clínica.';
  const safety = ({'phq-9':9,epds:10,'srq-20':17} as Record<string,number>)[r.scaleId];
  const positive = safety && ((r.answersArray?.[safety-1] ?? 0)>0 || r.hasCriticalAlert);
  const alert = positive ? ' Item ' + safety + ' positivo. Avaliar segurança diretamente.' :
    r.hasCriticalAlert ? ' Revisar alerta clínico do instrumento.' : '';
  return acronym + (r.isSelfAdministered ? ' (autoaplicado)' : '') + ' · ' +
    r.totalScore + '/' + r.maxScore + ' · ' + r.classification.replace(/[.]$/, '') + '.' + alert;
}
