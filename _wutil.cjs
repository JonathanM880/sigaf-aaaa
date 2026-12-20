const fs=require('fs');
fs.mkdirSync('C:/Users/user/Downloads/sigaf beta 1/src/utils', {recursive:true});
const content = `import { getOctoberWeekKey } from '../data/catalogs';

export type WeekFilterId = 'todos' | 'previa' | 's1' | 's2' | 's3';

export interface OctoberWeekGroup {
  id: 'previa' | 'w1' | 'w2' | 'w3';
  label: string;
  shortLabel: string;
  isPrelectivo: boolean;
  weekNumber: number; // 0 for previa, 1-3 for teaching
}

export const OCTOBER_WEEK_GROUPS: OctoberWeekGroup[] = [
  { id: 'previa', label: 'Sem. Previa (01–10 oct) — antes del 12/10', shortLabel: 'Sem. Previa', isPrelectivo: true, weekNumber: 0 },
  { id: 'w1', label: 'Semana 1 (12–17 oct) — S1 del sílabo', shortLabel: 'Semana 1', isPrelectivo: false, weekNumber: 1 },
  { id: 'w2', label: 'Semana 2 (19–24 oct) — S2 del sílabo', shortLabel: 'Semana 2', isPrelectivo: false, weekNumber: 2 },
  { id: 'w3', label: 'Semana 3 (26–31 oct) — S3 del sílabo', shortLabel: 'Semana 3', isPrelectivo: false, weekNumber: 3 },
];

export function getWeekGroupForDate(iso: string): OctoberWeekGroup {
  const k = getOctoberWeekKey(iso);
  if (k === 'prev1' || k === 'prev2') return OCTOBER_WEEK_GROUPS[0];
  if (k === 'w1') return OCTOBER_WEEK_GROUPS[1];
  if (k === 'w2') return OCTOBER_WEEK_GROUPS[2];
  return OCTOBER_WEEK_GROUPS[3];
}

export function formatHoursHHMM(val: number): string {
  const safe = Number.isFinite(val) ? Math.max(0, val) : 0;
  const totalMinutes = Math.round(safe * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return String(h) + ':' + String(m).padStart(2, '0');
}

export function formatOneDecimal(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return safe.toFixed(1).replace('.', ',');
}

export function getWeeklyControlLabel(isPrelectivo: boolean, total: number, expected: number): { text: string; tone: 'neutral' | 'ok' | 'warn' } {
  if (isPrelectivo) return { text: 'Previo al 12/10: sin exigencia', tone: 'neutral' };
  const diff = Math.round((total - expected) * 10) / 10;
  if (Math.abs(diff) < 0.05) return { text: 'CUADRA', tone: 'ok' };
  if (diff < 0) return { text: 'Faltan ' + formatOneDecimal(Math.abs(diff)) + ' h', tone: 'warn' };
  return { text: 'Sobran ' + formatOneDecimal(diff) + ' h', tone: 'warn' };
}
`;
fs.writeFileSync('C:/Users/user/Downloads/sigaf beta 1/src/utils/octoberWeeks.ts', content, 'utf8');
console.log('ok');
