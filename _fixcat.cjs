const fs=require('fs');
let s=fs.readFileSync('src/data/catalogs.ts','utf8');
if(!s.includes('OCTOBER_WEEK_COLUMNS')){
  const add = `

export const OCTOBER_WEEK_COLUMNS = [
  { key: 'prev1', label: 'SEM. PREVIA', desde: '01/10/2026', hasta: '03/10/2026', startIso: '2026-10-01', endIso: '2026-10-03', isTeaching: false },
  { key: 'prev2', label: 'SEM. PREVIA', desde: '05/10/2026', hasta: '10/10/2026', startIso: '2026-10-05', endIso: '2026-10-10', isTeaching: false },
  { key: 'w1', label: 'SEMANA 1', desde: '12/10/2026', hasta: '17/10/2026', startIso: '2026-10-12', endIso: '2026-10-17', isTeaching: true },
  { key: 'w2', label: 'SEMANA 2', desde: '19/10/2026', hasta: '24/10/2026', startIso: '2026-10-19', endIso: '2026-10-24', isTeaching: true },
  { key: 'w3', label: 'SEMANA 3', desde: '26/10/2026', hasta: '31/10/2026', startIso: '2026-10-26', endIso: '2026-10-31', isTeaching: true },
] as const;

export function getOctoberWeekKey(iso: string): 'prev1' | 'prev2' | 'w1' | 'w2' | 'w3' {
  if (iso <= '2026-10-04') return 'prev1';
  if (iso <= '2026-10-11') return 'prev2';
  if (iso <= '2026-10-18') return 'w1';
  if (iso <= '2026-10-25') return 'w2';
  return 'w3';
}
export function getOctoberWeekGroup(iso: string): 'previa' | 'w1' | 'w2' | 'w3' {
  if (iso < '2026-10-12') return 'previa';
  if (iso <= '2026-10-18') return 'w1';
  if (iso <= '2026-10-25') return 'w2';
  return 'w3';
}
export function formatHoursDecimal(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return safe.toFixed(1).replace('.', ',');
}
export function formatHoursHHMM(val: number): string {
  const safe = Number.isFinite(val) ? Math.max(0, val) : 0;
  const totalMinutes = Math.round(safe * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return String(h) + ':' + String(m).padStart(2, '0');
}
`;
  s = s + add;
  fs.writeFileSync('src/data/catalogs.ts', s, 'utf8');
  console.log('added');
} else console.log('exists');
