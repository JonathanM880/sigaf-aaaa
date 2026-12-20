import { PlanningRow, StudentVerification, User, CourseParallel } from '../types';

export interface OctoberWeekDef {
  id: 'prev1' | 'prev2' | 's1' | 's2' | 's3';
  group: 'previa' | 's1' | 's2' | 's3';
  shortTitle: string;
  rangeLabel: string;
  bannerTitle: string;
  desde: string; // DD/MM
  hasta: string; // DD/MM
  startIso: string;
  endIso: string;
  isPrelectivo: boolean;
  weekNumber: number; // 0 for prelectivo, 1..3 for lectivo
}

export const OCTOBER_COLUMNS: OctoberWeekDef[] = [
  {
    id: 'prev1',
    group: 'previa',
    shortTitle: 'SEM. PREVIA',
    rangeLabel: '01–03 oct',
    bannerTitle: 'Sem. Previa (01–10 oct)',
    desde: '01/10',
    hasta: '03/10',
    startIso: '2026-10-01',
    endIso: '2026-10-03',
    isPrelectivo: true,
    weekNumber: 0,
  },
  {
    id: 'prev2',
    group: 'previa',
    shortTitle: 'SEM. PREVIA',
    rangeLabel: '05–10 oct',
    bannerTitle: 'Sem. Previa (01–10 oct)',
    desde: '05/10',
    hasta: '10/10',
    startIso: '2026-10-05',
    endIso: '2026-10-10',
    isPrelectivo: true,
    weekNumber: 0,
  },
  {
    id: 's1',
    group: 's1',
    shortTitle: 'SEMANA 1',
    rangeLabel: '12–17 oct',
    bannerTitle: 'Semana 1 (12–17 oct)',
    desde: '12/10',
    hasta: '17/10',
    startIso: '2026-10-12',
    endIso: '2026-10-17',
    isPrelectivo: false,
    weekNumber: 1,
  },
  {
    id: 's2',
    group: 's2',
    shortTitle: 'SEMANA 2',
    rangeLabel: '19–24 oct',
    bannerTitle: 'Semana 2 (19–24 oct)',
    desde: '19/10',
    hasta: '24/10',
    startIso: '2026-10-19',
    endIso: '2026-10-24',
    isPrelectivo: false,
    weekNumber: 2,
  },
  {
    id: 's3',
    group: 's3',
    shortTitle: 'SEMANA 3',
    rangeLabel: '26–31 oct',
    bannerTitle: 'Semana 3 (26–31 oct)',
    desde: '26/10',
    hasta: '31/10',
    startIso: '2026-10-26',
    endIso: '2026-10-31',
    isPrelectivo: false,
    weekNumber: 3,
  },
];

export type WeekFilterId = 'todos' | 'previa' | 's1' | 's2' | 's3';

export interface WeekGroupDef {
  id: 'previa' | 's1' | 's2' | 's3';
  label: string;
  shortLabel: string;
  startIso: string;
  endIso: string;
  isPrelectivo: boolean;
  weekNumber: number;
}

export const OCTOBER_WEEK_GROUPS: WeekGroupDef[] = [
  {
    id: 'previa',
    label: 'Sem. Previa (01–10 oct)',
    shortLabel: 'Sem. Previa',
    startIso: '2026-10-01',
    endIso: '2026-10-10',
    isPrelectivo: true,
    weekNumber: 0,
  },
  {
    id: 's1',
    label: 'Semana 1 (12–17 oct)',
    shortLabel: 'Semana 1 (12–17 oct)',
    startIso: '2026-10-12',
    endIso: '2026-10-17',
    isPrelectivo: false,
    weekNumber: 1,
  },
  {
    id: 's2',
    label: 'Semana 2 (19–24 oct)',
    shortLabel: 'Semana 2 (19–24 oct)',
    startIso: '2026-10-19',
    endIso: '2026-10-24',
    isPrelectivo: false,
    weekNumber: 2,
  },
  {
    id: 's3',
    label: 'Semana 3 (26–31 oct)',
    shortLabel: 'Semana 3 (26–31 oct)',
    startIso: '2026-10-26',
    endIso: '2026-10-31',
    isPrelectivo: false,
    weekNumber: 3,
  },
];

export function getWeekGroupForDate(iso: string): WeekGroupDef {
  if (iso <= '2026-10-10') return OCTOBER_WEEK_GROUPS[0];
  if (iso <= '2026-10-17') return OCTOBER_WEEK_GROUPS[1];
  if (iso <= '2026-10-24') return OCTOBER_WEEK_GROUPS[2];
  return OCTOBER_WEEK_GROUPS[3];
}

export function getOctoberColIdForDate(iso: string): OctoberWeekDef['id'] | null {
  for (const col of OCTOBER_COLUMNS) {
    if (iso >= col.startIso && iso <= col.endIso) return col.id;
  }
  return null;
}

export function formatOneDecimal(n: number): string {
  if (!Number.isFinite(n)) return '0.0';
  return (Math.round(n * 10) / 10).toFixed(1);
}

export function formatHoursHHMM(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '0:00';
  const totalMinutes = Math.round(hours * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function getComplianceTone(pct: number): 'green' | 'yellow' | 'red' {
  if (pct >= 100) return 'green';
  if (pct >= 90) return 'yellow';
  return 'red';
}

export function getWeeklyControlLabel(
  isPrelectivo: boolean,
  actual: number,
  expected: number
): { text: string; tone: 'muted' | 'ok' | 'warn' } {
  if (isPrelectivo) {
    return { text: 'Previo al 12/10: sin exigencia', tone: 'muted' };
  }
  const diff = Math.round((actual - expected) * 10) / 10;
  if (Math.abs(diff) < 0.05) {
    return { text: 'CUADRA', tone: 'ok' };
  }
  if (diff < 0) {
    return { text: `Faltan ${formatOneDecimal(Math.abs(diff))} h`, tone: 'warn' };
  }
  return { text: `Sobran ${formatOneDecimal(diff)} h`, tone: 'warn' };
}

export interface TeacherStatRow {
  docente: User;
  dedication: string;
  weeklyExpected: number;
  monthlyExpected: number;
  plannedHours: number;
  hoursPct: number;
  // Verifications (ONLY anonymous aggregates)
  totalVerifiableClasses: number;
  verifiedCount: number;
  verifiedPct: number;
  matchCount: number;
  matchPct: number;
  discrepancyCount: number;
  discrepancyPct: number;
  noClassCount: number;
  noClassPct: number;
  lowSample: boolean;
  // Syllabus & manual completion
  syllabusPct: number;
  manualFilled: number;
  manualTotal: number;
  manualPct: number;
  // Composite integral score (%)
  integralPct: number;
  statusLabel: string;
}

export function computeTeacherStats(
  docente: User,
  allRows: PlanningRow[],
  allVerifications: StudentVerification[],
  allParallels: CourseParallel[]
): TeacherStatRow {
  const weeklyExpected = docente.weeklyHours ?? 40;
  const monthlyExpected = weeklyExpected * 3; // 3 lective weeks in October 2026

  const docRows = allRows.filter(
    (r) => r.docenteCedula === docente.cedula && !r.isHoliday
  );
  const plannedHours = Math.round(docRows.reduce((s, r) => s + (Number(r.hours) || 0), 0) * 10) / 10;
  const hoursPct = monthlyExpected > 0 ? Math.round((plannedHours / monthlyExpected) * 1000) / 10 : 0;

  // Class rows (1.1 / 1.5) in S1–S3
  const classRows = docRows.filter(
    (r) => !r.isPrelectivoPlaceholder && (r.activityCode === '1.1' || r.activityCode === '1.5')
  );
  // Verifiable sessions (S1 and S2 occurred; S3 pending)
  const s1s2Classes = classRows.filter((r) => r.weekNumber === 1 || r.weekNumber === 2);

  const docVer = allVerifications.filter((v) => v.docenteCedula === docente.cedula);
  const verifiedCount = docVer.length;
  const matchCount = docVer.filter((v) => v.status === 'tema_esperado').length;
  const discrepancyCount = docVer.filter((v) => v.status === 'otro_tema').length;
  const noClassCount = docVer.filter((v) => v.status === 'no_hubo_clase').length;

  const totalVerifiableClasses = Math.max(s1s2Classes.length, verifiedCount);
  const verifiedPct =
    totalVerifiableClasses > 0 ? Math.round((verifiedCount / totalVerifiableClasses) * 1000) / 10 : 0;
  const matchPct = verifiedCount > 0 ? Math.round((matchCount / verifiedCount) * 1000) / 10 : 0;
  const discrepancyPct =
    verifiedCount > 0 ? Math.round((discrepancyCount / verifiedCount) * 1000) / 10 : 0;
  const noClassPct = verifiedCount > 0 ? Math.round((noClassCount / verifiedCount) * 1000) / 10 : 0;
  const lowSample = verifiedCount < 3;

  // Manual fields filled across active rows
  // For class rows (1.1 / 1.5): teachingMethods, softSkills, didacticTechniques, observations, evidenceUrl (5 fields)
  // For non-class rows (with hours > 0): observations, evidenceUrl (2 fields)
  let manualFilled = 0;
  let manualTotal = 0;
  docRows
    .filter((r) => !r.isPrelectivoPlaceholder && r.activityCode)
    .forEach((r) => {
      const isClass = r.activityCode === '1.1' || r.activityCode === '1.5';
      if (isClass) {
        manualTotal += 5;
        if (r.teachingMethods && r.teachingMethods.length > 0) manualFilled++;
        if (r.softSkills && r.softSkills.length > 0) manualFilled++;
        if (r.didacticTechniques && r.didacticTechniques.length > 0) manualFilled++;
        if (r.observations && r.observations.trim().length > 0) manualFilled++;
        if (r.evidenceUrl && r.evidenceUrl.trim().length > 0) manualFilled++;
      } else {
        manualTotal += 2;
        if (r.observations && r.observations.trim().length > 0) manualFilled++;
        if (r.evidenceUrl && r.evidenceUrl.trim().length > 0) manualFilled++;
      }
    });
  const manualPct = manualTotal > 0 ? Math.round((manualFilled / manualTotal) * 1000) / 10 : 0;

  // Syllabus progress by parallel
  const docParallels = allParallels.filter((p) => p.docenteCedula === docente.cedula);
  let syllabusPct = 0;
  if (docParallels.length > 0) {
    const perParallel = docParallels.map((p) => {
      const pRows = classRows.filter((r) => r.parallelId === p.id);
      const uniqueUnits = new Set<number>();
      pRows.forEach((r) => r.selectedUnits.forEach((u) => uniqueUnits.add(u)));
      const maxU = uniqueUnits.size > 0 ? Math.max(...Array.from(uniqueUnits)) : 0;
      return Math.min(100, Math.round((maxU / 4) * 100));
    });
    syllabusPct = Math.round((perParallel.reduce((a, b) => a + b, 0) / perParallel.length) * 10) / 10;
  }

  // Integral compliance score (weighted % — never absolute hours)
  const clampedHours = Math.min(100, hoursPct);
  const verificationScore = verifiedCount > 0 ? matchPct : 0;
  const integralPct =
    Math.round((clampedHours * 0.4 + verificationScore * 0.35 + syllabusPct * 0.15 + manualPct * 0.1) * 10) /
    10;

  const statusLabel =
    hoursPct >= 100 && noClassPct === 0
      ? 'Al día'
      : hoursPct < 90 || noClassPct > 20
      ? 'Atención'
      : 'En seguimiento';

  return {
    docente,
    dedication: docente.dedication || 'TC',
    weeklyExpected,
    monthlyExpected,
    plannedHours,
    hoursPct,
    totalVerifiableClasses,
    verifiedCount,
    verifiedPct,
    matchCount,
    matchPct,
    discrepancyCount,
    discrepancyPct,
    noClassCount,
    noClassPct,
    lowSample,
    syllabusPct,
    manualFilled,
    manualTotal,
    manualPct,
    integralPct,
    statusLabel,
  };
}

