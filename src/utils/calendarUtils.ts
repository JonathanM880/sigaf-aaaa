import { CalendarDayOverride, CalendarDayType } from '../types';
import { DAY_SHORT } from '../data/catalogs';

export const CLASS_START_DATE = '2026-10-12';
export const CLASS_END_DATE = '2027-02-14';
export const TODAY_SIMULATED = '2026-12-19'; // Matches current local date for demo

export function parseDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function formatISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const d = parseDate(iso);
  d.setDate(d.getDate() + days);
  return formatISO(d);
}

export function getDayOfWeekMonFirst(iso: string): number {
  const d = parseDate(iso).getDay(); // 0=Sun..6=Sat
  return d === 0 ? 7 : d; // 1=Mon..7=Sun
}

export function formatShortDateES(iso: string): string {
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const d = parseDate(iso);
  const dow = DAY_SHORT[d.getDay()];
  return `${dow} ${d.getDate()} ${months[d.getMonth()]}`;
}

export function formatLongDateES(iso: string): string {
  const months = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
  ];
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const d = parseDate(iso);
  return `${days[d.getDay()]} ${d.getDate()} de ${months[d.getMonth()]} de ${d.getFullYear()}`;
}

export function getMondayOfWeek(iso: string): string {
  const dow = getDayOfWeekMonFirst(iso);
  return addDays(iso, -(dow - 1));
}

export interface WeekInfo {
  mondayIso: string;
  label: string;       // e.g. 'S1', 'S2', ..., 'S16', 'Vac.', 'Eval.', 'Pre.', ''
  syllabusWeek: number | null; // 1..16
  isVacationWeek: boolean;
}

/**
 * Computes universal syllabus week labels (S1..S16).
 * S1 starts on Monday 2026-10-12.
 * Vacation week 2026-12-28 .. 2027-01-03 shows "Vac." and does NOT consume a syllabus week.
 * Final evaluations week 2027-02-15 .. 2027-02-21 shows "Eval.".
 */
export function getWeekInfo(mondayIso: string): WeekInfo {
  const startMon = '2026-10-12';
  const vacMon = '2026-12-28';
  const endClassMon = '2027-02-08'; // Week containing Feb 14 (Carnaval 8-9 feb)
  const finalsMon = '2027-02-15';

  if (mondayIso < startMon) {
    return { mondayIso, label: 'Pre.', syllabusWeek: null, isVacationWeek: false };
  }
  if (mondayIso === vacMon) {
    return { mondayIso, label: 'Vac.', syllabusWeek: null, isVacationWeek: true };
  }
  if (mondayIso === finalsMon) {
    return { mondayIso, label: 'Final', syllabusWeek: null, isVacationWeek: false };
  }
  if (mondayIso > finalsMon) {
    return { mondayIso, label: '', syllabusWeek: null, isVacationWeek: false };
  }
  if (mondayIso === endClassMon) {
    return { mondayIso, label: 'Cierre', syllabusWeek: 16, isVacationWeek: false };
  }

  // Count weeks since startMon excluding vacMon
  let count = 0;
  let cursor = startMon;
  while (cursor <= mondayIso) {
    if (cursor !== vacMon) {
      count++;
    }
    if (cursor === mondayIso) break;
    cursor = addDays(cursor, 7);
    if (count > 25) break;
  }

  const clamped = Math.min(16, count);
  return {
    mondayIso,
    label: `S${clamped}`,
    syllabusWeek: clamped,
    isVacationWeek: false,
  };
}

export function getSyllabusWeekForDate(iso: string): number {
  const mon = getMondayOfWeek(iso);
  const info = getWeekInfo(mon);
  if (info.syllabusWeek !== null) return info.syllabusWeek;
  if (iso < CLASS_START_DATE) return 1;
  return 16;
}

export interface MonthWeekRow {
  mondayIso: string;
  weekInfo: WeekInfo;
  days: {
    iso: string;
    dayNumber: number;
    inCurrentMonth: boolean;
  }[];
}

export function buildMonthGrid(monthKey: string): MonthWeekRow[] {
  const [y, m] = monthKey.split('-').map(Number);
  const firstDayIso = `${y}-${String(m).padStart(2, '0')}-01`;
  const lastDayDate = new Date(y, m, 0, 12, 0, 0);
  const lastDayIso = formatISO(lastDayDate);

  const gridStart = getMondayOfWeek(firstDayIso);
  const lastDow = getDayOfWeekMonFirst(lastDayIso);
  const gridEnd = addDays(lastDayIso, 7 - lastDow);

  const rows: MonthWeekRow[] = [];
  let cursor = gridStart;
  while (cursor <= gridEnd) {
    const mon = cursor;
    const days = [];
    for (let i = 0; i < 7; i++) {
      const iso = addDays(mon, i);
      const d = parseDate(iso);
      days.push({
        iso,
        dayNumber: d.getDate(),
        inCurrentMonth: iso.startsWith(monthKey),
      });
    }
    rows.push({
      mondayIso: mon,
      weekInfo: getWeekInfo(mon),
      days,
    });
    cursor = addDays(cursor, 7);
  }
  return rows;
}

export function resolveDayOverride(
  iso: string,
  overrides: Record<string, CalendarDayOverride>
): CalendarDayOverride {
  if (overrides[iso]) {
    return overrides[iso];
  }
  return { date: iso, type: 'normal' };
}

export function getDayCellStyle(ov: CalendarDayOverride, inCurrentMonth: boolean): {
  bg: string;
  border: string;
  text: string;
  topStripe?: string;
} {
  if (!inCurrentMonth) {
    return {
      bg: '#FAFAFA',
      border: '#F3F4F6',
      text: '#9CA3AF',
    };
  }

  switch (ov.type) {
    case 'feriado':
      return {
        bg: '#FEE2E2',
        border: '#FCA5A5',
        text: '#991B1B',
        topStripe: ov.hasEvaluation ? '#D97706' : undefined,
      };
    case 'vacaciones':
      return {
        bg: '#F3E8FF',
        border: '#D8B4FE',
        text: '#6B21A8',
      };
    case 'evaluacion':
      return {
        bg: '#FEF3C7',
        border: '#FCD34D',
        text: '#92400E',
      };
    case 'clases':
      return {
        bg: '#DCFCE7',
        border: '#86EFAC',
        text: '#14532D',
      };
    case 'prelectivo':
      return {
        bg: '#F3F4F6',
        border: '#E5E7EB',
        text: '#4B5563',
      };
    default:
      return {
        bg: '#FFFFFF',
        border: '#E5E7EB',
        text: '#111827',
      };
  }
}

export function isDateRangeValid(start: string, end: string): [string, string] {
  return start <= end ? [start, end] : [end, start];
}

export function expandDateRange(start: string, end: string): string[] {
  const [s, e] = isDateRangeValid(start, end);
  const result: string[] = [];
  let cursor = s;
  let guard = 0;
  while (cursor <= e && guard < 400) {
    result.push(cursor);
    cursor = addDays(cursor, 1);
    guard++;
  }
  return result;
}

export function getDayTypeLabel(type: CalendarDayType): string {
  switch (type) {
    case 'clases':
      return 'Período de clases';
    case 'feriado':
      return 'Feriado';
    case 'evaluacion':
      return 'Evaluación';
    case 'vacaciones':
      return 'Vacaciones';
    case 'prelectivo':
      return 'Pre-lectivo';
    default:
      return 'Día normal';
  }
}

