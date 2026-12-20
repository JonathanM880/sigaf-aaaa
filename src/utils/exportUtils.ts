import {
  ACTIVITIES,
  COMPONENTS,
  OCTOBER_WEEK_COLUMNS,
  activityRequiresCourse,
  formatHoursDecimal,
  getOctoberWeekKey,
} from '../data/catalogs';
import { AppState, PlanningRow, User } from '../types';

export function downloadCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (val: string | number): string => {
    const s = String(val ?? '');
    if (/[",\n\r;]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  // Semicolon separator + UTF-8 BOM opens cleanly in Spanish/Latin-American Excel
  const csvBody = [
    headers.map(escapeCell).join(';'),
    ...rows.map((r) => r.map(escapeCell).join(';')),
  ].join('\r\n');

  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function formatPctES(pct: number): string {
  const safe = Number.isFinite(pct) ? pct : 0;
  return `${safe.toFixed(1).replace('.', ',')}%`;
}

export interface ActivityMatrixRow {
  componentCode: string;
  componentLabel: string;
  activityCode: string;
  activityLabel: string;
  isTotalRow: boolean;
  values: {
    prev1: number;
    prev2: number;
    w1: number;
    w2: number;
    w3: number;
    total: number;
  };
}

export interface TeacherMatrixSummary {
  rows: ActivityMatrixRow[];
  weekTotals: { prev1: number; prev2: number; w1: number; w2: number; w3: number; total: number };
  expectedByWeek: { prev1: number; prev2: number; w1: number; w2: number; w3: number; total: number };
  diffByWeek: { prev1: number; prev2: number; w1: number; w2: number; w3: number; total: number };
  controlText: { prev1: string; prev2: string; w1: string; w2: string; w3: string };
  registeredTotal: number;
  dedicationMonthlyTarget: number; // 3 teaching weeks in Oct: 120 TC / 60 MT / 36 TP
  fullFourWeekMonth: number; // 160 TC / 80 MT / 48 TP
  balanceToFulfill: number;
  compliancePct: number;
}

export function computeTeacherMatrix(docenteRows: PlanningRow[], weeklyHours: number): TeacherMatrixSummary {
  const byAct: Record<string, { prev1: number; prev2: number; w1: number; w2: number; w3: number }> = {};
  ACTIVITIES.forEach((a) => {
    byAct[a.code] = { prev1: 0, prev2: 0, w1: 0, w2: 0, w3: 0 };
  });

  docenteRows.forEach((r) => {
    if (!r.activityCode || r.isHolidayRow || r.isPrelectivoPlaceholder) return;
    const wk = r.weekKey || getOctoberWeekKey(r.date);
    if (!byAct[r.activityCode]) {
      byAct[r.activityCode] = { prev1: 0, prev2: 0, w1: 0, w2: 0, w3: 0 };
    }
    byAct[r.activityCode][wk] += Number.isFinite(r.hours) ? r.hours : 0;
  });

  const rows: ActivityMatrixRow[] = [];
  const weekTotals = { prev1: 0, prev2: 0, w1: 0, w2: 0, w3: 0, total: 0 };

  COMPONENTS.forEach((comp) => {
    const compActs = ACTIVITIES.filter((a) => a.componentCode === comp.code);
    const compSum = { prev1: 0, prev2: 0, w1: 0, w2: 0, w3: 0, total: 0 };

    compActs.forEach((act) => {
      const v = byAct[act.code] || { prev1: 0, prev2: 0, w1: 0, w2: 0, w3: 0 };
      compSum.prev1 += v.prev1;
      compSum.prev2 += v.prev2;
      compSum.w1 += v.w1;
      compSum.w2 += v.w2;
      compSum.w3 += v.w3;
    });
    compSum.total = compSum.prev1 + compSum.prev2 + compSum.w1 + compSum.w2 + compSum.w3;

    // FIRST: highlighted bold TOTAL DEL COMPONENTE row
    rows.push({
      componentCode: comp.code,
      componentLabel: comp.label,
      activityCode: `${comp.code}.0`,
      activityLabel: 'TOTAL DEL COMPONENTE',
      isTotalRow: true,
      values: { ...compSum },
    });

    compActs.forEach((act) => {
      const v = byAct[act.code] || { prev1: 0, prev2: 0, w1: 0, w2: 0, w3: 0 };
      const tot = v.prev1 + v.prev2 + v.w1 + v.w2 + v.w3;
      rows.push({
        componentCode: comp.code,
        componentLabel: comp.label,
        activityCode: act.code,
        activityLabel: act.matrixLabel,
        isTotalRow: false,
        values: { ...v, total: tot },
      });
    });

    // Exclude holiday hours (component 6) from worked hours? Wait: holidays are 0h in October unless user logs them,
    // sum all components per exact Excel matrix footer.
    weekTotals.prev1 += compSum.prev1;
    weekTotals.prev2 += compSum.prev2;
    weekTotals.w1 += compSum.w1;
    weekTotals.w2 += compSum.w2;
    weekTotals.w3 += compSum.w3;
  });
  weekTotals.total = weekTotals.prev1 + weekTotals.prev2 + weekTotals.w1 + weekTotals.w2 + weekTotals.w3;

  const expectedByWeek = {
    prev1: 0,
    prev2: 0,
    w1: weeklyHours,
    w2: weeklyHours,
    w3: weeklyHours,
    total: weeklyHours * 3,
  };

  const diffByWeek = {
    prev1: Math.round((weekTotals.prev1 - expectedByWeek.prev1) * 100) / 100,
    prev2: Math.round((weekTotals.prev2 - expectedByWeek.prev2) * 100) / 100,
    w1: Math.round((weekTotals.w1 - expectedByWeek.w1) * 100) / 100,
    w2: Math.round((weekTotals.w2 - expectedByWeek.w2) * 100) / 100,
    w3: Math.round((weekTotals.w3 - expectedByWeek.w3) * 100) / 100,
    total: Math.round((weekTotals.total - expectedByWeek.total) * 100) / 100,
  };

  const formatWeekControl = (diff: number) => {
    if (Math.abs(diff) < 0.01) return 'CUADRA';
    if (diff < 0) return `Faltan ${formatHoursDecimal(Math.abs(diff))} h`;
    return `Sobran ${formatHoursDecimal(diff)} h`;
  };

  const controlText = {
    prev1: 'Previo al 12/10: sin exigencia',
    prev2: 'Previo al 12/10: sin exigencia',
    w1: formatWeekControl(diffByWeek.w1),
    w2: formatWeekControl(diffByWeek.w2),
    w3: formatWeekControl(diffByWeek.w3),
  };

  const registeredTotal = weekTotals.total;
  const dedicationMonthlyTarget = expectedByWeek.total;
  const fullFourWeekMonth = weeklyHours * 4;
  const balanceToFulfill = Math.round((dedicationMonthlyTarget - registeredTotal) * 100) / 100;
  const compliancePct = dedicationMonthlyTarget > 0 ? (registeredTotal / dedicationMonthlyTarget) * 100 : 0;

  return {
    rows,
    weekTotals,
    expectedByWeek,
    diffByWeek,
    controlText,
    registeredTotal,
    dedicationMonthlyTarget,
    fullFourWeekMonth,
    balanceToFulfill,
    compliancePct,
  };
}

export function buildMatrixCSVRows(matrix: TeacherMatrixSummary): { headers: string[]; rows: (string | number)[][] } {
  const headers = [
    'COMPONENTE',
    'ACTIVIDAD',
    ...OCTOBER_WEEK_COLUMNS.map((w) => `${w.label} (${w.desde}-${w.hasta})`),
    'TOTAL DEL MES (horas)',
  ];
  const rows: (string | number)[][] = matrix.rows.map((r) => [
    r.isTotalRow ? r.componentLabel : '',
    r.activityLabel,
    formatHoursDecimal(r.values.prev1),
    formatHoursDecimal(r.values.prev2),
    formatHoursDecimal(r.values.w1),
    formatHoursDecimal(r.values.w2),
    formatHoursDecimal(r.values.w3),
    formatHoursDecimal(r.values.total),
  ]);
  rows.push([
    'TOTAL DE HORAS',
    '',
    formatHoursDecimal(matrix.weekTotals.prev1),
    formatHoursDecimal(matrix.weekTotals.prev2),
    formatHoursDecimal(matrix.weekTotals.w1),
    formatHoursDecimal(matrix.weekTotals.w2),
    formatHoursDecimal(matrix.weekTotals.w3),
    formatHoursDecimal(matrix.weekTotals.total),
  ]);
  rows.push([
    'HORAS ESPERADAS',
    '',
    formatHoursDecimal(matrix.expectedByWeek.prev1),
    formatHoursDecimal(matrix.expectedByWeek.prev2),
    formatHoursDecimal(matrix.expectedByWeek.w1),
    formatHoursDecimal(matrix.expectedByWeek.w2),
    formatHoursDecimal(matrix.expectedByWeek.w3),
    formatHoursDecimal(matrix.expectedByWeek.total),
  ]);
  rows.push([
    'DIFERENCIA',
    '',
    formatHoursDecimal(matrix.diffByWeek.prev1),
    formatHoursDecimal(matrix.diffByWeek.prev2),
    formatHoursDecimal(matrix.diffByWeek.w1),
    formatHoursDecimal(matrix.diffByWeek.w2),
    formatHoursDecimal(matrix.diffByWeek.w3),
    formatHoursDecimal(matrix.diffByWeek.total),
  ]);
  rows.push([
    'CONTROL SEMANAL',
    '',
    matrix.controlText.prev1,
    matrix.controlText.prev2,
    matrix.controlText.w1,
    matrix.controlText.w2,
    matrix.controlText.w3,
    `${formatPctES(matrix.compliancePct)} cumplimiento`,
  ]);
  return { headers, rows };
}

export interface NormalizedDocenteStats {
  user: User;
  dedication: 'TC' | 'MT' | 'TP';
  weeklyHours: number;
  expectedMonthlyHours: number;
  registeredHours: number;
  hoursCompliancePct: number;
  classSessionsCount: number;
  verifiedCount: number;
  verifiedCoveragePct: number;
  expectedTopicCount: number;
  expectedTopicPct: number;
  discrepancyCount: number;
  discrepancyPct: number;
  absenceCount: number;
  absencePct: number;
  lowSample: boolean;
  completeManualCount: number;
  completeManualPct: number;
  syllabusProgressPct: number;
  integralScorePct: number;
  hasAlert: boolean;
}

export function isRowManuallyComplete(row: PlanningRow): boolean {
  if (!activityRequiresCourse(row.activityCode)) return false;
  return (
    row.teachingMethods.length > 0 &&
    row.softSkills.length > 0 &&
    row.didacticTechniques.length > 0 &&
    row.observations.trim().length > 0 &&
    row.evidenceUrl.trim().length > 0
  );
}

export function computeNormalizedDocenteStats(state: AppState): NormalizedDocenteStats[] {
  const docentes = state.users.filter((u) => u.roles.includes('docente'));

  return docentes.map((user) => {
    const weeklyHours = user.weeklyHours ?? 40;
    const expectedMonthlyHours = weeklyHours * 3; // 3 teaching weeks in Oct 2026
    const rows = state.planningRows.filter((r) => r.docenteCedula === user.cedula);
    const registeredHours = rows
      .filter((r) => !r.isHolidayRow && !r.isPrelectivoPlaceholder)
      .reduce((s, r) => s + (Number.isFinite(r.hours) ? r.hours : 0), 0);

    const hoursCompliancePct =
      expectedMonthlyHours > 0 ? (registeredHours / expectedMonthlyHours) * 100 : 0;

    const classRows = rows.filter(
      (r) => !r.isHolidayRow && !r.isPrelectivoPlaceholder && activityRequiresCourse(r.activityCode)
    );
    const classSessionsCount = classRows.length;

    const completeManualCount = classRows.filter(isRowManuallyComplete).length;
    const completeManualPct =
      classSessionsCount > 0 ? (completeManualCount / classSessionsCount) * 100 : 0;

    const verifications = state.verifications.filter((v) => v.docenteCedula === user.cedula);
    const verifiedCount = verifications.length;
    const expectedTopicCount = verifications.filter((v) => v.status === 'tema_esperado').length;
    const discrepancyCount = verifications.filter((v) => v.status === 'otro_tema').length;
    const absenceCount = verifications.filter((v) => v.status === 'no_hubo_clase').length;

    const verifiedCoveragePct =
      classSessionsCount > 0 ? Math.min(100, (verifiedCount / classSessionsCount) * 100) : 0;
    const expectedTopicPct = verifiedCount > 0 ? (expectedTopicCount / verifiedCount) * 100 : 0;
    const discrepancyPct = verifiedCount > 0 ? (discrepancyCount / verifiedCount) * 100 : 0;
    const absencePct = verifiedCount > 0 ? (absenceCount / verifiedCount) * 100 : 0;
    const lowSample = verifiedCount < 3;

    // Syllabus progress per parallel (units covered out of 4)
    const parallels = state.parallels.filter((p) => p.docenteCedula === user.cedula);
    let syllabusProgressPct = 0;
    if (parallels.length > 0) {
      const perParallel = parallels.map((p) => {
        const pRows = classRows.filter((r) => r.parallelId === p.id);
        const units = new Set<number>();
        pRows.forEach((r) => r.selectedUnits.forEach((u) => units.add(u)));
        const maxU = units.size > 0 ? Math.max(...Array.from(units)) : 0;
        return Math.min(100, (maxU / 4) * 100);
      });
      syllabusProgressPct = perParallel.reduce((s, v) => s + v, 0) / perParallel.length;
    }

    // Weighted integral compliance: 40% hours (capped at 100), 35% expected topic, 25% manual plan complete
    const cappedHoursPct = Math.min(100, hoursCompliancePct);
    const integralScorePct =
      verifiedCount > 0
        ? cappedHoursPct * 0.4 + expectedTopicPct * 0.35 + completeManualPct * 0.25
        : cappedHoursPct * 0.6 + completeManualPct * 0.4;

    const hasAlert =
      hoursCompliancePct < 90 || absencePct > 0 || discrepancyPct >= 25;

    return {
      user,
      dedication: (user.dedication || 'TC') as 'TC' | 'MT' | 'TP',
      weeklyHours,
      expectedMonthlyHours,
      registeredHours,
      hoursCompliancePct,
      classSessionsCount,
      verifiedCount,
      verifiedCoveragePct,
      expectedTopicCount,
      expectedTopicPct,
      discrepancyCount,
      discrepancyPct,
      absenceCount,
      absencePct,
      lowSample,
      completeManualCount,
      completeManualPct,
      syllabusProgressPct,
      integralScorePct,
      hasAlert,
    };
  });
}

export function printHtmlReport(title: string, innerHtml: string): void {
  const win = window.open('', '_blank', 'width=1100,height=800');
  if (!win) {
    window.print();
    return;
  }
  win.document.write(`<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  @page { size: landscape; margin: 12mm; }
  body { font-family: Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #111827; margin: 0; padding: 16px; font-size: 11px; }
  h1, h2, h3 { margin: 0; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; }
  th, td { border: 1px solid #D1D5DB; padding: 5px 7px; text-align: left; vertical-align: top; }
  th { background: #F3F4F6; font-weight: 600; }
  .navy { background: #1E3A5F; color: #FFFFFF; text-align: center; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .total-row { background: #F3F4F6; font-weight: 600; }
  .holiday-row { background: #FEE2E2; color: #991B1B; }
  .header-box { border: 1px solid #D1D5DB; padding: 10px 12px; margin-bottom: 12px; background: #F9FAFB; }
  .sig-box { margin-top: 28px; display: inline-block; min-width: 260px; text-align: center; border-top: 1px solid #111827; padding-top: 6px; }
</style>
</head>
<body>
${innerHtml}
<script>window.onload = function(){ setTimeout(function(){ window.print(); }, 250); };</script>
</body>
</html>`);
  win.document.close();
}
