import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Printer,
  FileText,
  FileSpreadsheet,
  RotateCcw,
  Save,
  ExternalLink,
  ChevronDown,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACTIVITIES,
  COMPONENTS,
  DIDACTIC_TECHNIQUES,
  OBSERVATION_PRESETS,
  SOFT_SKILLS,
  TEACHING_METHODS,
  TIME_SLOTS,
  activityRequiresCourse,
  calcHours,
  getActivitiesByComponent,
} from '../data/catalogs';
import { CareerCode, PlanningRow } from '../types';
import { MultiSelectPopover } from './MultiSelectPopover';
import {
  OCTOBER_COLUMNS,
  OCTOBER_WEEK_GROUPS,
  WeekFilterId,
  formatHoursHHMM,
  formatOneDecimal,
  getOctoberColIdForDate,
  getWeekGroupForDate,
  getWeeklyControlLabel,
} from '../utils/octoberWeeks';
import {
  ExportReportModal,
  ExportReportPayload,
  downloadCSV,
} from './ExportReportModal';

interface MonthlyPlanTableProps {
  docenteCedula: string;
  readOnly?: boolean;
}

const AutoGrowTextarea: React.FC<{
  value: string;
  disabled?: boolean;
  onChange: (val: string) => void;
  placeholder?: string;
}> = ({ value, disabled, onChange, placeholder }) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(64, el.scrollHeight)}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full min-h-[64px] px-2.5 py-2 text-xs border border-[#E5E7EB] rounded-lg bg-white text-[#111827] disabled:bg-[#F3F4F6] disabled:text-[#6B7280] leading-relaxed resize-none overflow-hidden no-char-break"
    />
  );
};

const TopicCombobox: React.FC<{
  value: string;
  options: string[];
  disabled?: boolean;
  onChange: (val: string) => void;
}> = ({ value, options, disabled, onChange }) => {
  const listId = useRef(`topic-dl-${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <div className="w-full">
      <input
        type="text"
        list={listId}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={disabled ? '—' : 'Escribir o elegir tema...'}
        className="w-full px-2.5 py-2 text-xs border border-[#E5E7EB] rounded-lg bg-white text-[#111827] disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
      />
      <datalist id={listId}>
        {options.map((opt) => (
          <option key={opt} value={opt} />
        ))}
      </datalist>
    </div>
  );
};

const ColTag: React.FC<{ label: string }> = ({ label }) => (
  <span className="mt-0.5 block text-[10px] font-normal normal-case tracking-normal text-[#6B7280]">
    {label}
  </span>
);

const STICKY_LEFT = {
  semana: 0,
  fecha: 132,
  horario: 234,
  hrs: 374,
};

const START_SLOTS = TIME_SLOTS.slice(0, -1); // 07:00..21:00 (15 slots)
const END_SLOTS = TIME_SLOTS.slice(1); // 08:00..22:00 (15 slots)

export const MonthlyPlanTable: React.FC<MonthlyPlanTableProps> = ({
  docenteCedula,
  readOnly = false,
}) => {
  const { state, replacePlanningRows, notify } = useApp();
  const [weekFilter, setWeekFilter] = useState<WeekFilterId>('todos');
  const [collapsedWeeks, setCollapsedWeeks] = useState<Record<string, boolean>>({});
  const [exportPayload, setExportPayload] = useState<ExportReportPayload | null>(null);

  const docentes = useMemo(
    () => state.users.filter((u) => u.roles.includes('docente')),
    [state.users]
  );

  const docente = docentes.find((u) => u.cedula === docenteCedula) || docentes[0];
  const expectedWeekly = docente?.weeklyHours ?? 40;
  const expectedMonthly = expectedWeekly * 3; // 120 / 60 / 36

  const persistedRows = useMemo(
    () =>
      state.planningRows
        .filter((r) => r.docenteCedula === docente?.cedula)
        .sort((a, b) =>
          a.date !== b.date ? a.date.localeCompare(b.date) : a.startTime.localeCompare(b.startTime)
        ),
    [state.planningRows, docente?.cedula]
  );

  const [draftRows, setDraftRows] = useState<PlanningRow[]>(persistedRows);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    setDraftRows(persistedRows);
    setIsDirty(false);
  }, [persistedRows]);

  const activeRows = readOnly ? persistedRows : draftRows;

  // Monthly totals (all October rows excluding holidays)
  const totalOctHours = useMemo(
    () =>
      Math.round(
        activeRows
          .filter((r) => !r.isHoliday)
          .reduce((sum, r) => sum + (Number(r.hours) || 0), 0) * 10
      ) / 10,
    [activeRows]
  );
  const diffMonthly = Math.round((totalOctHours - expectedMonthly) * 10) / 10;
  const isMonthBalanced = Math.abs(diffMonthly) < 0.05;

  const hoursByComponent = useMemo(() => {
    const map: Record<string, number> = {};
    COMPONENTS.forEach((c) => {
      map[c.code] = 0;
    });
    activeRows
      .filter((r) => !r.isHoliday && r.componentCode)
      .forEach((r) => {
        map[r.componentCode] = (map[r.componentCode] || 0) + (Number(r.hours) || 0);
      });
    return map;
  }, [activeRows]);

  // Visible week groups
  const visibleGroups = useMemo(() => {
    if (weekFilter === 'todos') return OCTOBER_WEEK_GROUPS;
    return OCTOBER_WEEK_GROUPS.filter((g) => g.id === weekFilter);
  }, [weekFilter]);

  const toggleWeekCollapse = (groupId: string) => {
    setCollapsedWeeks((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const patchRow = (rowId: string, patch: Partial<PlanningRow>) => {
    if (readOnly) return;
    setDraftRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r)));
    setIsDirty(true);
  };

  const handleSave = () => {
    replacePlanningRows(draftRows);
    setIsDirty(false);
  };

  const handleTimeChange = (row: PlanningRow, field: 'startTime' | 'endTime', value: string) => {
    const nextStart = field === 'startTime' ? value : row.startTime || '08:00';
    let nextEnd = field === 'endTime' ? value : row.endTime || '10:00';

    if (nextEnd <= nextStart) {
      // Automatically bump endTime to next valid slot if user pushes start past end
      if (field === 'startTime') {
        const startIdx = START_SLOTS.indexOf(nextStart);
        nextEnd = END_SLOTS[Math.min(startIdx, END_SLOTS.length - 1)] || '22:00';
      } else {
        notify('La hora de fin debe ser posterior a la hora de inicio.', 'warning');
        return;
      }
    }
    const hrs = calcHours(nextStart, nextEnd);
    patchRow(row.id, {
      startTime: nextStart,
      endTime: nextEnd,
      hours: hrs,
      isPrelectivoPlaceholder: false,
      ...(row.isPrelectivoPlaceholder && !row.componentCode
        ? { componentCode: '2', activityCode: '2.1' }
        : {}),
    });
  };

  const handleComponentChange = (row: PlanningRow, nextComp: string) => {
    if (!nextComp) {
      patchRow(row.id, {
        componentCode: '',
        activityCode: '',
        hours: row.weekNumber === 0 ? 0 : row.hours,
        startTime: row.weekNumber === 0 ? '' : row.startTime,
        endTime: row.weekNumber === 0 ? '' : row.endTime,
        isPrelectivoPlaceholder: row.weekNumber === 0,
      });
      return;
    }
    const acts = getActivitiesByComponent(nextComp);
    const nextAct = acts[0]?.code || `${nextComp}.1`;
    const reqCourse = activityRequiresCourse(nextAct);
    const backup =
      !reqCourse && activityRequiresCourse(row.activityCode)
        ? {
            careerCode: row.careerCode,
            modality: row.modality,
            syllabusCode: row.syllabusCode,
            subjectName: row.subjectName,
            parallelId: row.parallelId,
            suggestedUnits: row.suggestedUnits,
            selectedUnits: row.selectedUnits,
            unitAdjusted: row.unitAdjusted,
            topics: row.topics,
            weeklyContent: row.weeklyContent,
            learningOutcome: row.learningOutcome,
          }
        : row.preloadBackup;

    patchRow(row.id, {
      componentCode: nextComp,
      activityCode: nextAct,
      isPrelectivoPlaceholder: false,
      preloadBackup: backup,
      ...(reqCourse && backup
        ? { ...backup }
        : !reqCourse
        ? {
            careerCode: '',
            modality: '',
            syllabusCode: '',
            subjectName: '',
            parallelId: '',
            suggestedUnits: [],
            selectedUnits: [],
            unitAdjusted: false,
            topics: [],
            weeklyContent: [],
            learningOutcome: '',
            teachingMethods: [],
            softSkills: [],
            didacticTechniques: [],
          }
        : {}),
    });
  };

  const handleActivityChange = (row: PlanningRow, nextAct: string) => {
    const reqCourse = activityRequiresCourse(nextAct);
    const wasCourse = activityRequiresCourse(row.activityCode);

    if (!reqCourse) {
      const backup = wasCourse
        ? {
            careerCode: row.careerCode,
            modality: row.modality,
            syllabusCode: row.syllabusCode,
            subjectName: row.subjectName,
            parallelId: row.parallelId,
            suggestedUnits: row.suggestedUnits,
            selectedUnits: row.selectedUnits,
            unitAdjusted: row.unitAdjusted,
            topics: row.topics,
            weeklyContent: row.weeklyContent,
            learningOutcome: row.learningOutcome,
          }
        : row.preloadBackup;

      patchRow(row.id, {
        activityCode: nextAct,
        isPrelectivoPlaceholder: false,
        preloadBackup: backup,
        careerCode: '',
        modality: '',
        syllabusCode: '',
        subjectName: '',
        parallelId: '',
        suggestedUnits: [],
        selectedUnits: [],
        unitAdjusted: false,
        topics: [],
        weeklyContent: [],
        learningOutcome: '',
        teachingMethods: [],
        softSkills: [],
        didacticTechniques: [],
      });
    } else {
      // Returning to 1.1 or 1.5 restores preloaded course data!
      const restored = row.preloadBackup;
      patchRow(row.id, {
        activityCode: nextAct,
        isPrelectivoPlaceholder: false,
        ...(restored ? { ...restored } : {}),
      });
    }
  };

  const handleParallelChange = (row: PlanningRow, nextParallelId: string) => {
    const par = state.parallels.find((p) => p.id === nextParallelId);
    if (!par) return;
    const syl = state.syllabi.find((s) => s.code === par.syllabusCode);
    const weekNum = row.weekNumber > 0 ? row.weekNumber : 1;
    const weekObj = syl?.weekMap.find((w) => w.week === weekNum);
    const nextSnap = {
      parallelId: par.id,
      careerCode: par.careerCode,
      modality: par.modality,
      syllabusCode: par.syllabusCode,
      subjectName: par.subjectName,
      suggestedUnits: weekObj ? [weekObj.unitNumber] : [1],
      selectedUnits: weekObj ? [weekObj.unitNumber] : [1],
      unitAdjusted: false,
      topics: weekObj ? [weekObj.topic] : [],
      weeklyContent: weekObj ? weekObj.subtopics.slice(0, 4) : [],
      learningOutcome: weekObj ? weekObj.learningOutcome : '',
    };
    patchRow(row.id, {
      ...nextSnap,
      preloadBackup: nextSnap,
    });
  };

  const handleUnitsChange = (row: PlanningRow, unitLabels: string[]) => {
    const unitNums = unitLabels
      .map((l) => Number(l.replace(/\D/g, '')))
      .filter((n) => n >= 1 && n <= 4)
      .sort((a, b) => a - b);
    const syl = state.syllabi.find((s) => s.code === row.syllabusCode);
    const matchedUnits = syl ? syl.units.filter((u) => unitNums.includes(u.number)) : [];

    const nextTopics: string[] = [];
    const nextSubs: string[] = [];
    const nextOutcomes: string[] = [];

    matchedUnits.forEach((u) => {
      if (u.topics[0]) {
        nextTopics.push(`${u.topics[0].code} ${u.topics[0].title}`);
        nextSubs.push(...u.topics[0].subtopics.slice(0, 4));
      }
      nextOutcomes.push(u.learningOutcome);
    });

    const isSameAsSuggested =
      unitNums.length === row.suggestedUnits.length &&
      unitNums.every((v, i) => v === row.suggestedUnits[i]);

    patchRow(row.id, {
      selectedUnits: unitNums,
      unitAdjusted: !isSameAsSuggested,
      topics: nextTopics.length > 0 ? [nextTopics[0]] : row.topics,
      weeklyContent: nextSubs.length > 0 ? nextSubs : row.weeklyContent,
      learningOutcome: nextOutcomes.length > 0 ? nextOutcomes.join(' ') : row.learningOutcome,
    });
  };

  const handleRestoreSuggestedUnit = (row: PlanningRow) => {
    const syl = state.syllabi.find((s) => s.code === row.syllabusCode);
    const weekObj = syl?.weekMap.find((w) => w.week === (row.weekNumber > 0 ? row.weekNumber : 1));
    patchRow(row.id, {
      selectedUnits: row.suggestedUnits,
      unitAdjusted: false,
      topics: weekObj ? [weekObj.topic] : row.topics,
      weeklyContent: weekObj ? weekObj.subtopics.slice(0, 4) : row.weeklyContent,
      learningOutcome: weekObj ? weekObj.learningOutcome : row.learningOutcome,
    });
  };

  const handleAddRowToWeek = (groupId: string, startIso: string, weekNumber: number) => {
    if (readOnly || !docente) return;
    const newRow: PlanningRow = {
      id: `pr-custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      docenteCedula: docente.cedula,
      date: startIso,
      dayLabel: activeRows.find((r) => r.date === startIso)?.dayLabel || startIso,
      weekNumber,
      startTime: '08:00',
      endTime: '10:00',
      hours: 2,
      componentCode: weekNumber === 0 ? '2' : '1',
      activityCode: weekNumber === 0 ? '2.1' : '1.2',
      careerCode: '',
      modality: '',
      syllabusCode: '',
      subjectName: '',
      parallelId: '',
      suggestedUnits: [],
      selectedUnits: [],
      unitAdjusted: false,
      topics: [],
      weeklyContent: [],
      learningOutcome: '',
      teachingMethods: [],
      softSkills: [],
      didacticTechniques: [],
      observations: '',
      observationDetail: '',
      evidenceUrl: '',
      licenseReason: '',
    };
    setDraftRows((prev) =>
      [...prev, newRow].sort((a, b) =>
        a.date !== b.date ? a.date.localeCompare(b.date) : a.startTime.localeCompare(b.startTime)
      )
    );
    setIsDirty(true);
    setCollapsedWeeks((prev) => ({ ...prev, [groupId]: false }));
  };

  // Build CSV / PDF exports (reusing sober institutional format)
  const buildPlanCsv = () => {
    const headers = [
      'Semana',
      'Fecha',
      'Inicio',
      'Fin',
      'Hrs',
      'Componente',
      'Actividad',
      'Carrera',
      'Modalidad',
      'Asignatura',
      'Paralelo',
      'Unidades',
      'Tema',
      'Contenido semanal',
      'Resultado de aprendizaje',
      'Métodos de enseñanza',
      'Habilidades blandas',
      'Técnica didáctica',
      'Observaciones',
      'Enlace evidencia',
    ];
    const rows = activeRows.map((r) => {
      const grp = getWeekGroupForDate(r.date);
      return [
        grp.shortLabel,
        r.dayLabel,
        r.isHoliday ? 'FERIADO' : r.startTime || '—',
        r.isHoliday ? '' : r.endTime || '—',
        formatOneDecimal(r.hours),
        r.componentCode || '—',
        r.activityCode || '—',
        r.careerCode || '—',
        r.modality || '—',
        r.subjectName || '—',
        r.parallelId || '—',
        r.selectedUnits.map((u) => `U${u}`).join(', ') || '—',
        r.topics.join('; ') || (r.holidayLabel || '—'),
        r.weeklyContent.join('; ') || '—',
        r.learningOutcome || '—',
        r.teachingMethods.join('; ') || '—',
        r.softSkills.join('; ') || '—',
        r.didacticTechniques.join('; ') || '—',
        r.observations === 'Otra actividad académica' && r.observationDetail
          ? `${r.observations}: ${r.observationDetail}`
          : r.observations || '—',
        r.evidenceUrl || '—',
      ];
    });
    return { headers, rows };
  };

  const handleOpenMonthlyPdf = () => {
    // Summary across 7 components by 5 October columns
    const compRows = COMPONENTS.map((c) => {
      const totals = { prev1: 0, prev2: 0, s1: 0, s2: 0, s3: 0, total: 0 };
      activeRows
        .filter((r) => !r.isHoliday && r.componentCode === c.code)
        .forEach((r) => {
          const cid = getOctoberColIdForDate(r.date);
          if (!cid) return;
          totals[cid] += Number(r.hours) || 0;
          totals.total += Number(r.hours) || 0;
        });
      return [
        c.label,
        formatOneDecimal(totals.prev1),
        formatOneDecimal(totals.prev2),
        formatOneDecimal(totals.s1),
        formatOneDecimal(totals.s2),
        formatOneDecimal(totals.s3),
        formatOneDecimal(totals.total),
      ];
    });

    const dayRows = activeRows
      .filter((r) => !r.isPrelectivoPlaceholder || r.hours > 0)
      .map((r) => [
        getWeekGroupForDate(r.date).shortLabel,
        r.dayLabel,
        r.isHoliday ? 'FERIADO' : `${r.startTime}–${r.endTime}`,
        formatOneDecimal(r.hours),
        r.isHoliday ? r.holidayLabel || 'Independencia de Guayaquil' : r.activityCode || '—',
        r.parallelId || '—',
        r.observations || '—',
      ]);

    const pct = expectedMonthly > 0 ? (totalOctHours / expectedMonthly) * 100 : 0;

    setExportPayload({
      title: 'Planificación Mensual DAC-AC-F2-003 — Octubre 2026',
      subtitle: `Registro diario/semanal y resumen por componente · Período ${state.period}`,
      fileNameBase: `Planificacion_Oct2026_${docente?.cedula}`,
      metaLines: [
        { label: 'Docente', value: docente?.fullName || '' },
        { label: 'No. C.C.', value: docente?.cedula || '' },
        { label: 'Dedicación', value: `${docente?.dedication || 'TC'} (${expectedWeekly} h/sem)` },
        { label: 'Categoría', value: docente?.category || 'Titular' },
        { label: 'Régimen', value: docente?.regime || 'LOES' },
        { label: 'Octubre', value: `${formatOneDecimal(totalOctHours)} / ${formatOneDecimal(expectedMonthly)} h` },
      ],
      kpis: [
        { label: 'Total Octubre', value: `${formatOneDecimal(totalOctHours)} h` },
        { label: 'Esperadas (3 sem)', value: `${formatOneDecimal(expectedMonthly)} h`, note: `4 sem = ${expectedWeekly * 4} h` },
        { label: 'Diferencia', value: `${formatOneDecimal(diffMonthly)} h` },
        { label: '% Cumplimiento', value: `${formatOneDecimal(pct)}%` },
      ],
      tables: [
        {
          title: 'Resumen por Componente (Octubre 2026)',
          headers: ['Componente', '01–03/10', '05–10/10', 'Sem 1', 'Sem 2', 'Sem 3', 'Total (h)'],
          rows: compRows,
          alignRightCols: [1, 2, 3, 4, 5, 6],
        },
        {
          title: 'Detalle Diario / Semanal',
          headers: ['Semana', 'Fecha', 'Horario', 'Hrs', 'Actividad / Feriado', 'Paralelo', 'Observaciones'],
          rows: dayRows,
          alignRightCols: [3],
        },
      ],
      showSignature: true,
      signatureName: docente?.fullName,
      signatureSubtitle: `C.C. ${docente?.cedula} · Firma del Docente`,
    });
  };

  const handleOpenConsolidatedPdf = () => {
    const rows = COMPONENTS.map((c) => [
      c.label,
      formatOneDecimal(hoursByComponent[c.code] || 0),
      'Pendiente',
      'Pendiente',
      'Pendiente',
      'Pendiente',
      formatOneDecimal(hoursByComponent[c.code] || 0),
    ]);
    rows.push([
      'TOTAL ACUMULADO',
      formatOneDecimal(totalOctHours),
      'Pendiente',
      'Pendiente',
      'Pendiente',
      'Pendiente',
      formatOneDecimal(totalOctHours),
    ]);

    setExportPayload({
      title: `Consolidado Acumulado — Período ${state.period}`,
      subtitle: 'Octubre 2026 con valores reales; otros meses en estado Pendiente',
      fileNameBase: `Consolidado_${state.period}_${docente?.cedula}`,
      metaLines: [
        { label: 'Docente', value: docente?.fullName || '' },
        { label: 'No. C.C.', value: docente?.cedula || '' },
        { label: 'Dedicación', value: `${docente?.dedication || 'TC'} (${expectedWeekly} h/sem)` },
      ],
      tables: [
        {
          title: 'Horas Acumuladas por Componente',
          headers: ['Componente', 'Oct 2026', 'Nov 2026', 'Dic 2026', 'Ene 2027', 'Feb 2027', 'Acumulado (h)'],
          rows,
          alignRightCols: [1, 6],
        },
      ],
      showSignature: true,
      signatureName: docente?.fullName,
      signatureSubtitle: `C.C. ${docente?.cedula} · Firma del Docente`,
    });
  };

  if (!docente) {
    return (
      <div className="card-surface p-6 text-sm text-[#4B5563]">No hay docentes registrados.</div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
              isMonthBalanced
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-900'
            }`}
          >
            {isMonthBalanced ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Octubre cuadra: {formatOneDecimal(totalOctHours)} / {formatOneDecimal(expectedMonthly)} h
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                {diffMonthly < 0
                  ? `Faltan ${formatOneDecimal(Math.abs(diffMonthly))} h`
                  : `Sobran ${formatOneDecimal(diffMonthly)} h`}{' '}
                ({formatOneDecimal(totalOctHours)} / {formatOneDecimal(expectedMonthly)} h)
              </>
            )}
          </div>

          <span className="text-xs text-[#6B7280]">
            01–31 oct 2026
            {readOnly && <span className="ml-1.5 font-medium text-[#1E3A5F]">· Solo lectura</span>}
          </span>

          {isDirty && !readOnly && (
            <span className="text-xs font-medium text-amber-700 inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Cambios pendientes por guardar
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Week filter pills */}
          <div className="inline-flex p-0.5 bg-[#E5E7EB]/70 rounded-lg text-xs">
            {[
              { id: 'todos', label: 'Todo Octubre' },
              { id: 'previa', label: 'Sem. Previa' },
              { id: 's1', label: 'Semana 1' },
              { id: 's2', label: 'Semana 2' },
              { id: 's3', label: 'Semana 3' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setWeekFilter(f.id as WeekFilterId)}
                className={`px-2.5 py-1 font-medium rounded-md transition-colors whitespace-nowrap ${
                  weekFilter === f.id
                    ? 'bg-white text-[#111827] shadow-sm'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {!readOnly && (
            <button type="button" onClick={handleSave} className="btn-primary h-8 px-3.5">
              <Save className="w-3.5 h-3.5" />
              Guardar cambios
            </button>
          )}
        </div>
      </div>

      {/* Main Planning Table */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto table-scroll">
          <table className="w-full border-collapse text-xs">
            <thead>
              {/* Group Headers Row — zero overlaps, clean widths */}
              <tr className="border-b border-[#E5E7EB] text-[11px] font-semibold uppercase tracking-wider">
                <th
                  colSpan={4}
                  className="sticky left-0 z-30 px-3 py-2 text-left bg-[#F3F4F6] text-[#374151] border-r border-[#D1D5DB] sticky-edge"
                >
                  Horario
                </th>
                <th
                  colSpan={2}
                  className="px-3 py-2 text-left bg-[#EEF3F8] text-[#1E3A5F] border-r border-[#E5E7EB]"
                >
                  Actividad
                </th>
                <th
                  colSpan={4}
                  className="px-3 py-2 text-left bg-[#F1F5F9] text-[#1E3A5F] border-r border-[#E5E7EB]"
                >
                  Asignatura
                </th>
                <th
                  colSpan={4}
                  className="px-3 py-2 text-left bg-[#F3F4F6] text-[#111827] border-r border-[#E5E7EB]"
                >
                  Sílabo
                </th>
                <th
                  colSpan={3}
                  className="px-3 py-2 text-left bg-[#EEF3F8] text-[#1E3A5F] border-r border-[#E5E7EB]"
                >
                  Estrategias
                </th>
                <th
                  colSpan={2}
                  className="px-3 py-2 text-left bg-[#F3F4F6] text-[#111827]"
                >
                  Evidencia
                </th>
              </tr>

              {/* Column Headers with brief Auto / Precargado·editable / Manual tags */}
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#111827] text-left align-top">
                <th
                  style={{ left: STICKY_LEFT.semana, width: 132, minWidth: 132 }}
                  className="sticky z-30 bg-[#F9FAFB] px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap"
                >
                  Semana
                  <ColTag label="Auto" />
                </th>
                <th
                  style={{ left: STICKY_LEFT.fecha, width: 102, minWidth: 102 }}
                  className="sticky z-30 bg-[#F9FAFB] px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap"
                >
                  Fecha
                  <ColTag label="Precargado·editable" />
                </th>
                <th
                  style={{ left: STICKY_LEFT.horario, width: 140, minWidth: 140 }}
                  className="sticky z-30 bg-[#F9FAFB] px-2.5 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap"
                >
                  Inicio / Fin
                  <ColTag label="Precargado·editable" />
                </th>
                <th
                  style={{ left: STICKY_LEFT.hrs, width: 58, minWidth: 58 }}
                  className="sticky z-30 bg-[#F9FAFB] px-2 py-2.5 font-semibold border-r border-[#D1D5DB] text-center whitespace-nowrap sticky-edge"
                >
                  Hrs
                  <ColTag label="Auto" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[215px] whitespace-nowrap">
                  Componente
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[260px] whitespace-nowrap">
                  Actividad
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[165px] whitespace-nowrap">
                  Carrera
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[120px] whitespace-nowrap">
                  Modalidad
                  <ColTag label="Auto" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[215px] whitespace-nowrap">
                  Asignatura
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[125px] whitespace-nowrap">
                  Paralelo
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[180px] whitespace-nowrap">
                  Unidad / Sílabo
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[265px] whitespace-nowrap">
                  Tema / Capítulo
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[290px] whitespace-nowrap">
                  Contenido por Semana
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[300px] whitespace-nowrap">
                  Resultado de Aprendizaje
                  <ColTag label="Precargado·editable" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[230px] whitespace-nowrap">
                  Métodos de Enseñanza
                  <ColTag label="Manual·múltiple" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[230px] whitespace-nowrap">
                  Habilidades Blandas
                  <ColTag label="Manual·múltiple" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[230px] whitespace-nowrap">
                  Técnica Didáctica
                  <ColTag label="Manual·múltiple" />
                </th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] min-w-[230px] whitespace-nowrap">
                  Observaciones
                  <ColTag label="Manual·elegir" />
                </th>
                <th className="px-3 py-2.5 font-semibold min-w-[240px] whitespace-nowrap">
                  Enlace / Evidencia
                  <ColTag label="Manual·texto" />
                </th>
              </tr>
            </thead>

            <tbody>
              {visibleGroups.map((group) => {
                const groupRows = activeRows.filter(
                  (r) => r.date >= group.startIso && r.date <= group.endIso
                );
                const groupHours =
                  Math.round(
                    groupRows
                      .filter((r) => !r.isHoliday)
                      .reduce((s, r) => s + (Number(r.hours) || 0), 0) * 10
                  ) / 10;
                const groupExpected = group.isPrelectivo ? 0 : expectedWeekly;
                const ctrl = getWeeklyControlLabel(group.isPrelectivo, groupHours, groupExpected);
                const isCollapsed = !!collapsedWeeks[group.id];

                return (
                  <React.Fragment key={group.id}>
                    {/* Collapsible Full-Width Week Banner Header */}
                    <tr className="bg-[#EEF3F8] border-y border-[#C6D4E3]">
                      <td colSpan={19} className="p-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                          <button
                            type="button"
                            onClick={() => toggleWeekCollapse(group.id)}
                            className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E3A5F] hover:opacity-80"
                          >
                            {isCollapsed ? (
                              <ChevronRight className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                            <span>{group.label}</span>
                            <span className="font-normal text-[#4B5563]">
                              · {groupRows.length} fila{groupRows.length === 1 ? '' : 's'}
                            </span>
                          </button>

                          <div className="flex items-center gap-3 text-[11px]">
                            <span className="font-mono font-semibold text-[#1E3A5F]">
                              {formatHoursHHMM(groupHours)} h
                              {!group.isPrelectivo && ` / ${formatHoursHHMM(groupExpected)} h`}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded font-medium border ${
                                ctrl.tone === 'ok'
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                  : ctrl.tone === 'warn'
                                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                                  : 'bg-white border-[#CBD5E1] text-[#4B5563]'
                              }`}
                            >
                              {ctrl.text}
                            </span>
                            {!readOnly && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleAddRowToWeek(group.id, group.startIso, group.weekNumber)
                                }
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-[#1E3A5F]/30 bg-white text-[#1E3A5F] font-medium hover:bg-[#F9FAFB]"
                              >
                                <Plus className="w-3 h-3" /> Añadir fila
                              </button>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>

                    {/* Week Rows */}
                    {!isCollapsed &&
                      groupRows.map((row, rowIdx) => {
                        // Holiday row: locked full red bar
                        if (row.isHoliday || row.componentCode === '6') {
                          const holidayText =
                            row.holidayLabel || 'FERIADO: Independencia de Guayaquil';
                          return (
                            <tr
                              key={row.id}
                              className="bg-[#FEE2E2] text-[#991B1B] border-b border-[#FCA5A5]"
                            >
                              <td
                                style={{ left: STICKY_LEFT.semana, backgroundColor: '#FEE2E2' }}
                                className="sticky z-10 px-3 py-2.5 border-r border-[#FCA5A5] font-medium whitespace-nowrap"
                              >
                                {group.shortLabel}
                              </td>
                              <td
                                style={{ left: STICKY_LEFT.fecha, backgroundColor: '#FEE2E2' }}
                                className="sticky z-10 px-3 py-2.5 border-r border-[#FCA5A5] font-semibold whitespace-nowrap"
                              >
                                {row.dayLabel}
                              </td>
                              <td
                                style={{ left: STICKY_LEFT.horario, backgroundColor: '#FEE2E2' }}
                                className="sticky z-10 px-3 py-2.5 border-r border-[#FCA5A5] font-mono text-[11px] whitespace-nowrap"
                              >
                                FERIADO
                              </td>
                              <td
                                style={{ left: STICKY_LEFT.hrs, backgroundColor: '#FEE2E2' }}
                                className="sticky z-10 px-2 py-2.5 border-r border-[#FCA5A5] text-center font-mono font-semibold sticky-edge"
                              >
                                0:00
                              </td>
                              <td colSpan={15} className="px-3 py-2.5 font-semibold text-xs">
                                {holidayText} — Día no laborable (sin penalización en el control de horas)
                              </td>
                            </tr>
                          );
                        }

                        const isCourseActive =
                          !!row.activityCode && activityRequiresCourse(row.activityCode);
                        const isPermit = row.activityCode === '5.1';
                        const isPrelectivo = row.weekNumber === 0;
                        const compOptions = isPrelectivo
                          ? COMPONENTS.filter((c) => c.code !== '1')
                          : COMPONENTS;
                        const actOptions = row.componentCode
                          ? getActivitiesByComponent(row.componentCode)
                          : [];
                        const syllabus = state.syllabi.find((s) => s.code === row.syllabusCode);

                        const careerParallels = state.parallels.filter(
                          (p) => !row.careerCode || p.careerCode === row.careerCode
                        );
                        const selectedUnitObjs = syllabus
                          ? syllabus.units.filter((u) => row.selectedUnits.includes(u.number))
                          : [];

                        const topicOptions = selectedUnitObjs.flatMap((u) =>
                          u.topics.map((t) => `${t.code} ${t.title}`)
                        );
                        const subtopicOptions = selectedUnitObjs.flatMap((u) =>
                          u.topics.flatMap((t) => t.subtopics)
                        );

                        // 100% SOLID background color (no /50 translucency!) so sticky cells never bleed text
                        const solidRowBg = rowIdx % 2 === 1 ? '#F9FAFB' : '#FFFFFF';
                        const disabledCellBg = !isCourseActive ? 'bg-[#F3F4F6] text-[#9CA3AF]' : '';

                        return (
                          <tr
                            key={row.id}
                            style={{ backgroundColor: solidRowBg }}
                            className="align-top border-b border-[#E5E7EB]"
                          >
                            {/* Sticky 1: Semana */}
                            <td
                              style={{ left: STICKY_LEFT.semana, backgroundColor: solidRowBg }}
                              className="sticky z-10 px-3 py-3 border-r border-[#E5E7EB] text-[11px] font-medium text-[#4B5563] whitespace-nowrap"
                            >
                              {group.shortLabel}
                            </td>

                            {/* Sticky 2: Fecha */}
                            <td
                              style={{ left: STICKY_LEFT.fecha, backgroundColor: solidRowBg }}
                              className="sticky z-10 px-3 py-3 border-r border-[#E5E7EB] font-semibold text-[#111827] whitespace-nowrap"
                            >
                              {row.dayLabel}
                            </td>

                            {/* Sticky 3: Inicio / Fin (07:00–22:00) */}
                            <td
                              style={{ left: STICKY_LEFT.horario, backgroundColor: solidRowBg }}
                              className="sticky z-10 px-2 py-2.5 border-r border-[#E5E7EB]"
                            >
                              <div className="flex flex-col gap-1">
                                <select
                                  disabled={readOnly}
                                  value={row.startTime}
                                  aria-label="Hora inicio"
                                  onChange={(e) =>
                                    handleTimeChange(row, 'startTime', e.target.value)
                                  }
                                  className="w-full py-1 pl-2 pr-6 text-[11px] font-mono border border-[#E5E7EB] rounded bg-white text-[#111827] disabled:bg-[#F3F4F6]"
                                >
                                  {isPrelectivo && <option value="">—</option>}
                                  {START_SLOTS.map((t) => (
                                    <option key={t} value={t}>
                                      {t}
                                    </option>
                                  ))}
                                </select>
                                <select
                                  disabled={readOnly}
                                  value={row.endTime}
                                  aria-label="Hora fin"
                                  onChange={(e) =>
                                    handleTimeChange(row, 'endTime', e.target.value)
                                  }
                                  className="w-full py-1 pl-2 pr-6 text-[11px] font-mono border border-[#E5E7EB] rounded bg-white text-[#111827] disabled:bg-[#F3F4F6]"
                                >
                                  {isPrelectivo && <option value="">—</option>}
                                  {END_SLOTS.filter((t) => !row.startTime || t > row.startTime).map(
                                    (t) => (
                                      <option key={t} value={t}>
                                        {t}
                                      </option>
                                    )
                                  )}
                                </select>
                              </div>
                            </td>

                            {/* Sticky 4: Hrs (Auto) */}
                            <td
                              style={{ left: STICKY_LEFT.hrs, backgroundColor: solidRowBg }}
                              className="sticky z-10 px-2 py-3 border-r border-[#D1D5DB] text-center font-mono font-semibold text-[#111827] sticky-edge"
                            >
                              {formatHoursHHMM(row.hours)}
                            </td>

                            {/* Componente */}
                            <td className="px-3 py-3 border-r border-[#E5E7EB]">
                              <select
                                disabled={readOnly}
                                value={row.componentCode}
                                onChange={(e) => handleComponentChange(row, e.target.value)}
                                className="w-full py-2 pl-2.5 text-xs border border-[#E5E7EB] rounded-lg bg-white text-[#111827] disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
                              >
                                {isPrelectivo && <option value="">Sin actividad (0:00)</option>}
                                {compOptions.map((c) => (
                                  <option key={c.code} value={c.code}>
                                    {c.label}
                                  </option>
                                ))}
                              </select>
                            </td>

                            {/* Actividad */}
                            <td className="px-3 py-3 border-r border-[#E5E7EB]">
                              <select
                                disabled={readOnly || !row.componentCode}
                                value={row.activityCode}
                                onChange={(e) => handleActivityChange(row, e.target.value)}
                                className="w-full py-2 pl-2.5 text-xs border border-[#E5E7EB] rounded-lg bg-white text-[#111827] disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
                              >
                                {!row.componentCode && <option value="">—</option>}
                                {actOptions.map((a) => (
                                  <option key={a.code} value={a.code}>
                                    {a.label}
                                  </option>
                                ))}
                              </select>
                              {isPermit && (
                                <input
                                  type="text"
                                  disabled={readOnly}
                                  value={row.licenseReason || ''}
                                  onChange={(e) =>
                                    patchRow(row.id, { licenseReason: e.target.value })
                                  }
                                  placeholder="Motivo / respaldo (opcional)"
                                  className="mt-1.5 w-full px-2.5 py-1.5 text-[11px] border border-[#E5E7EB] rounded-md bg-white text-[#111827]"
                                />
                              )}
                            </td>

                            {/* Carrera */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <select
                                  disabled={readOnly}
                                  value={row.careerCode}
                                  onChange={(e) => {
                                    const code = e.target.value as CareerCode;
                                    const firstP = state.parallels.find(
                                      (p) => p.careerCode === code
                                    );
                                    if (firstP) handleParallelChange(row, firstP.id);
                                    else patchRow(row.id, { careerCode: code });
                                  }}
                                  className="w-full py-2 pl-2.5 text-xs border border-[#E5E7EB] rounded-lg bg-white text-[#111827] disabled:bg-[#F3F4F6]"
                                >
                                  <option value="">Elegir...</option>
                                  {state.careers.map((c) => (
                                    <option key={c.code} value={c.code}>
                                      {c.code} ({c.modality})
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Modalidad */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <div className="px-2.5 py-2 text-xs text-[#4B5563] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg whitespace-nowrap">
                                  {row.modality || '—'}
                                </div>
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Asignatura */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <div className="px-2.5 py-2 text-xs font-medium text-[#111827] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg leading-relaxed no-char-break">
                                  {row.subjectName || '—'}
                                </div>
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Paralelo */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <select
                                  disabled={readOnly}
                                  value={row.parallelId}
                                  onChange={(e) => handleParallelChange(row, e.target.value)}
                                  className="w-full py-2 pl-2.5 text-xs font-mono font-medium border border-[#E5E7EB] rounded-lg bg-white text-[#1E3A5F] disabled:bg-[#F3F4F6]"
                                >
                                  <option value="">Elegir...</option>
                                  {careerParallels.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.parallel}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Unidad / Sílabo */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <div className="space-y-1.5">
                                  <MultiSelectPopover
                                    disabled={readOnly}
                                    options={['Unidad 1', 'Unidad 2', 'Unidad 3', 'Unidad 4']}
                                    selected={row.selectedUnits.map((n) => `Unidad ${n}`)}
                                    onChange={(next) => handleUnitsChange(row, next)}
                                    compactLabels
                                    placeholder="Elegir unidad"
                                  />
                                  {row.unitAdjusted && (
                                    <div className="flex items-center justify-between text-[11px] text-amber-800 px-1">
                                      <span>Ajustado</span>
                                      {!readOnly && (
                                        <button
                                          type="button"
                                          onClick={() => handleRestoreSuggestedUnit(row)}
                                          className="inline-flex items-center gap-0.5 text-[#1E3A5F] hover:underline font-medium"
                                        >
                                          <RotateCcw className="w-3 h-3" /> Restaurar
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Tema / Capítulo (editable combobox, NOT closed select) */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <TopicCombobox
                                  disabled={readOnly}
                                  value={row.topics[0] || ''}
                                  options={topicOptions}
                                  onChange={(val) =>
                                    patchRow(row.id, { topics: val ? [val] : [] })
                                  }
                                />
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Contenido por Semana */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <MultiSelectPopover
                                  disabled={readOnly}
                                  options={subtopicOptions}
                                  selected={row.weeklyContent}
                                  onChange={(next) => patchRow(row.id, { weeklyContent: next })}
                                  allowCustom
                                  customPlaceholder="Agregar contenido..."
                                  placeholder="Elegir subtemas"
                                />
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Resultado de Aprendizaje (auto-grow, no clipping) */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <AutoGrowTextarea
                                  disabled={readOnly}
                                  value={row.learningOutcome}
                                  onChange={(val) => patchRow(row.id, { learningOutcome: val })}
                                  placeholder="Resultado de aprendizaje..."
                                />
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Métodos de Enseñanza (EMPTY by default) */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <MultiSelectPopover
                                  disabled={readOnly}
                                  options={TEACHING_METHODS}
                                  selected={row.teachingMethods}
                                  onChange={(next) => patchRow(row.id, { teachingMethods: next })}
                                  allowCustom
                                  placeholder="Seleccionar..."
                                />
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Habilidades Blandas (EMPTY by default) */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <MultiSelectPopover
                                  disabled={readOnly}
                                  options={SOFT_SKILLS}
                                  selected={row.softSkills}
                                  onChange={(next) => patchRow(row.id, { softSkills: next })}
                                  allowCustom
                                  placeholder="Seleccionar..."
                                />
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Técnica Didáctica (EMPTY by default) */}
                            <td className={`px-3 py-3 border-r border-[#E5E7EB] ${disabledCellBg}`}>
                              {isCourseActive ? (
                                <MultiSelectPopover
                                  disabled={readOnly}
                                  options={DIDACTIC_TECHNIQUES}
                                  selected={row.didacticTechniques}
                                  onChange={(next) =>
                                    patchRow(row.id, { didacticTechniques: next })
                                  }
                                  allowCustom
                                  placeholder="Seleccionar..."
                                />
                              ) : (
                                <div className="py-2 text-center">—</div>
                              )}
                            </td>

                            {/* Observaciones (strict single select with exact 7 Excel options) */}
                            <td className="px-3 py-3 border-r border-[#E5E7EB]">
                              <select
                                disabled={readOnly}
                                value={row.observations}
                                onChange={(e) =>
                                  patchRow(row.id, {
                                    observations: e.target.value,
                                    observationDetail:
                                      e.target.value === 'Otra actividad académica'
                                        ? row.observationDetail || ''
                                        : '',
                                  })
                                }
                                className="w-full py-2 pl-2.5 text-xs border border-[#E5E7EB] rounded-lg bg-white text-[#111827] disabled:bg-[#F3F4F6]"
                              >
                                <option value="">Seleccionar...</option>
                                {OBSERVATION_PRESETS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                              {row.observations === 'Otra actividad académica' && (
                                <input
                                  type="text"
                                  disabled={readOnly}
                                  value={row.observationDetail || ''}
                                  onChange={(e) =>
                                    patchRow(row.id, { observationDetail: e.target.value })
                                  }
                                  placeholder="Detalle (opcional)..."
                                  className="mt-1.5 w-full px-2.5 py-1.5 text-[11px] border border-[#E5E7EB] rounded-md bg-white"
                                />
                              )}
                            </td>

                            {/* Enlace / Evidencia (EMPTY URL) */}
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-1.5">
                                <input
                                  disabled={readOnly}
                                  type="url"
                                  value={row.evidenceUrl}
                                  onChange={(e) => patchRow(row.id, { evidenceUrl: e.target.value })}
                                  placeholder="https://..."
                                  className="w-full px-2.5 py-2 text-xs border border-[#E5E7EB] rounded-lg bg-white disabled:bg-[#F3F4F6]"
                                />
                                {row.evidenceUrl && (
                                  <a
                                    href={row.evidenceUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-1.5 text-[#1E3A5F] hover:bg-[#EEF3F8] rounded-lg shrink-0"
                                    title="Abrir enlace"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}

                    {/* Separator TOTAL Row at END of each week */}
                    <tr className="bg-[#F3F4F6] border-b-2 border-[#CBD5E1] font-semibold text-xs text-[#111827]">
                      <td colSpan={19} className="px-3 py-2.5">
                        {group.isPrelectivo ? (
                          <span>
                            TOTAL HORAS SEMANA PREVIA (antes del 12/10):{' '}
                            <span className="font-mono text-[#1E3A5F]">
                              {formatHoursHHMM(groupHours)}
                            </span>{' '}
                            — <span className="font-normal text-[#4B5563]">Previo al 12/10: sin exigencia</span>
                          </span>
                        ) : (
                          <span>
                            TOTAL HORAS {group.label.toUpperCase()}:{' '}
                            <span className="font-mono text-[#1E3A5F]">
                              {formatHoursHHMM(groupHours)}
                            </span>{' '}
                            / <span className="font-mono">{formatHoursHHMM(groupExpected)}</span> —{' '}
                            <span
                              className={
                                ctrl.tone === 'ok' ? 'text-emerald-700' : 'text-amber-800'
                              }
                            >
                              {ctrl.text}
                            </span>
                          </span>
                        )}
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Summary & Downloads */}
      <div className="card-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex-1 space-y-2.5">
          <div className="text-xs font-semibold text-[#374151]">
            Resumen mensual de horas por Componente (1–7) · Octubre 2026
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {COMPONENTS.map((c) => (
              <div
                key={c.code}
                className="px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]"
              >
                <div className="text-[11px] text-[#4B5563] truncate">{c.shortLabel}</div>
                <div className="text-sm font-mono font-semibold text-[#111827] mt-0.5">
                  {formatOneDecimal(hoursByComponent[c.code] || 0)} h
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap lg:flex-col items-end justify-between gap-3 shrink-0 lg:border-l lg:border-[#E5E7EB] lg:pl-5">
          <div className="flex items-center gap-5 text-xs">
            <div>
              <div className="text-[#6B7280]">Esperadas</div>
              <div className="font-mono font-semibold text-[#111827]">
                {formatOneDecimal(expectedMonthly)} h
              </div>
            </div>
            <div>
              <div className="text-[#6B7280]">Diferencia</div>
              <div
                className={`font-mono font-semibold ${
                  isMonthBalanced ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {diffMonthly > 0
                  ? `+${formatOneDecimal(diffMonthly)} h`
                  : `${formatOneDecimal(diffMonthly)} h`}
              </div>
            </div>
            <div>
              <div className="text-[#6B7280]">Estado</div>
              <div
                className={`font-semibold ${
                  isMonthBalanced ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {isMonthBalanced ? 'CUADRA' : 'REVISAR'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => {
                const { headers, rows } = buildPlanCsv();
                downloadCSV(`Planificacion_Oct2026_${docente.cedula}`, headers, rows);
                notify(`Archivo Planificacion_Oct2026_${docente.cedula}.csv descargado.`);
              }}
              className="btn-secondary h-8"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#1E3A5F]" /> CSV
            </button>
            <button type="button" onClick={handleOpenMonthlyPdf} className="btn-secondary h-8">
              <Printer className="w-3.5 h-3.5 text-[#1E3A5F]" /> Generar PDF Mensual
            </button>
            <button type="button" onClick={handleOpenConsolidatedPdf} className="btn-primary h-8">
              <FileText className="w-3.5 h-3.5" /> Generar PDF Consolidado
            </button>
          </div>
        </div>
      </div>

      {/* Unused helpers guard */}
      <span className="sr-only">
        {OCTOBER_COLUMNS.length} {ACTIVITIES.length}
      </span>

      {exportPayload && (
        <ExportReportModal
          payload={exportPayload}
          onClose={() => setExportPayload(null)}
          onNotify={notify}
        />
      )}
    </div>
  );
};
