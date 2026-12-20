const fs=require('fs');
const content = `import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Printer,
  FileText,
  FileSpreadsheet,
  RotateCcw,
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
  OCTOBER_WEEK_GROUPS,
  WeekFilterId,
  formatHoursHHMM,
  formatOneDecimal,
  getWeekGroupForDate,
  getWeeklyControlLabel,
} from '../utils/octoberWeeks';
import { ExportReportModal, ExportReportPayload, downloadCSV } from './ExportReportModal';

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
    el.style.height = Math.max(64, el.scrollHeight) + 'px';
  }, [value]);
  return (
    <textarea
      ref={ref}
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={2}
      className="w-full min-h-[64px] px-2.5 py-2 text-xs border border-[#E5E7EB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6] disabled:text-[#6B7280] leading-relaxed resize-none overflow-hidden"
    />
  );
};

const TopicCombobox: React.FC<{
  value: string;
  options: string[];
  disabled?: boolean;
  onChange: (val: string) => void;
}> = ({ value, options, disabled, onChange }) => {
  const listId = useRef('topic-' + Math.random().toString(36).slice(2, 8)).current;
  return (
    <div className="w-full">
      <input
        type="text"
        list={listId}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={disabled ? '—' : 'Escribir o elegir tema...'}
        className="w-full px-2.5 py-2 text-xs border border-[#E5E7EB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6] disabled:text-[#6B7280]"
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
  <span className="mt-0.5 block text-[10px] font-normal normal-case tracking-normal text-[#6B7280]">{label}</span>
);

const STICKY = { semana: 0, fecha: 132, horario: 234, hrs: 374 };
const START_SLOTS = TIME_SLOTS.slice(0, -1); // 07:00..21:00
const END_SLOTS = TIME_SLOTS; // 08:00..22:00
const END_OPTIONS = Array.from({ length: 15 }, (_, i) => {
  const h = i + 8; // 08:00..22:00
  return String(h).padStart(2, '0') + ':00';
});

function formatHoursDecimal(n: number): string {
  if (!Number.isFinite(n)) return '0:00';
  const totalMinutes = Math.round(n * 60);
  const h = Math.floor(Math.abs(totalMinutes) / 60);
  const m = Math.abs(totalMinutes) % 60;
  return h + ':' + String(m).padStart(2, '0');
}

const OCTOBER_DATES: { iso: string; label: string }[] = (() => {
  const names = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
  const out: { iso: string; label: string }[] = [];
  for (let d = 1; d <= 31; d++) {
    const iso = '2026-10-' + String(d).padStart(2,'0');
    const dt = new Date(2026, 9, d);
    const dow = dt.getDay();
    if (dow === 0) continue; // no domingos
    out.push({ iso, label: names[dow] + ' ' + String(d).padStart(2,'0') + ' oct' });
  }
  return out;
})();

export const MonthlyPlanTable: React.FC<MonthlyPlanTableProps> = ({ docenteCedula, readOnly = false }) => {
  const { state, replacePlanningRows, notify } = useApp();
  const [weekFilter, setWeekFilter] = useState<WeekFilterId>('todos');
  const [collapsedWeeks, setCollapsedWeeks] = useState<Record<string, boolean>>({});
  const [exportPayload, setExportPayload] = useState<ExportReportPayload | null>(null);

  const docentes = useMemo(() => state.users.filter((u) => u.roles.includes('docente')), [state.users]);
  const docente = docentes.find((u) => u.cedula === docenteCedula) || docentes[0];
  const expectedWeekly = docente?.weeklyHours ?? 40;
  const expectedMonthly = expectedWeekly * 3; // 3 lective weeks in October

  const persistedRows = useMemo(
    () =>
      state.planningRows
        .filter((r) => r.docenteCedula === docente?.cedula)
        .sort((a, b) => (a.date !== b.date ? a.date.localeCompare(b.date) : (a.startTime || '').localeCompare(b.startTime || ''))),
    [state.planningRows, docente?.cedula]
  );

  const [draftRows, setDraftRows] = useState<PlanningRow[]>(persistedRows);
  const [isDirty, setIsDirty] = useState(false);
  useEffect(() => { setDraftRows(persistedRows); setIsDirty(false); }, [persistedRows]);

  const activeRows = readOnly ? persistedRows : draftRows;

  const totalOctHours = useMemo(() => Math.round(activeRows.filter((r) => !r.isHoliday).reduce((s, r) => s + (Number(r.hours) || 0), 0) * 10) / 10, [activeRows]);
  const diffMonthly = Math.round((totalOctHours - expectedMonthly) * 10) / 10;
  const isMonthBalanced = Math.abs(diffMonthly) < 0.05;
  const pct = expectedMonthly > 0 ? (totalOctHours / expectedMonthly) * 100 : 0;

  const hoursByComponent = useMemo(() => {
    const map: Record<string, number> = {};
    COMPONENTS.forEach((c) => (map[c.code] = 0));
    activeRows.forEach((r) => { if (!r.isHoliday && r.componentCode) map[r.componentCode] = (map[r.componentCode] || 0) + (Number(r.hours) || 0); });
    return map;
  }, [activeRows]);

  const visibleGroups = useMemo(() => (weekFilter === 'todos' ? OCTOBER_WEEK_GROUPS : OCTOBER_WEEK_GROUPS.filter((g) => g.id === weekFilter)), [weekFilter]);

  const patchRow = (rowId: string, patch: Partial<PlanningRow>) => {
    if (readOnly) return;
    setDraftRows((prev) => prev.map((r) => (r.id === rowId ? { ...r, ...patch } : r)));
    setIsDirty(true);
  };

  const handleSave = () => { replacePlanningRows(draftRows); setIsDirty(false); };

  const handleTimeChange = (row: PlanningRow, field: 'startTime' | 'endTime', value: string) => {
    const nextStart = field === 'startTime' ? value : row.startTime || '08:00';
    let nextEnd = field === 'endTime' ? value : row.endTime || '10:00';
    if (nextEnd <= nextStart) {
      if (field === 'startTime') {
        const idx = START_SLOTS.indexOf(nextStart);
        nextEnd = END_OPTIONS[Math.min(idx, END_OPTIONS.length - 1)] || '22:00';
      } else {
        notify('La hora de fin debe ser posterior a la hora de inicio.', 'warning');
        return;
      }
    }
    const hrs = calcHours(nextStart, nextEnd);
    const basePatch: Partial<PlanningRow> = { startTime: nextStart, endTime: nextEnd, hours: hrs, isPrelectivoPlaceholder: false };
    if (row.isPrelectivoPlaceholder && !row.componentCode) {
      basePatch.componentCode = '2'; basePatch.activityCode = '2.1';
    }
    patchRow(row.id, basePatch);
  };

  const handleComponentChange = (row: PlanningRow, nextComp: string) => {
    if (!nextComp) {
      patchRow(row.id, { componentCode: '', activityCode: '', hours: row.weekNumber === 0 ? 0 : row.hours, startTime: row.weekNumber === 0 ? '' : row.startTime, endTime: row.weekNumber === 0 ? '' : row.endTime, isPrelectivoPlaceholder: row.weekNumber === 0 });
      return;
    }
    const acts = getActivitiesByComponent(nextComp);
    const nextAct = acts[0]?.code || (nextComp + '.1');
    const reqCourse = activityRequiresCourse(nextAct);
    const backup = !reqCourse && activityRequiresCourse(row.activityCode) ? {
      careerCode: row.careerCode, modality: row.modality, syllabusCode: row.syllabusCode, subjectName: row.subjectName,
      parallelId: row.parallelId, suggestedUnits: row.suggestedUnits, selectedUnits: row.selectedUnits, unitAdjusted: row.unitAdjusted,
      topics: row.topics, weeklyContent: row.weeklyContent, learningOutcome: row.learningOutcome,
    } : row.preloadBackup;
    patchRow(row.id, {
      componentCode: nextComp, activityCode: nextAct, isPrelectivoPlaceholder: false, preloadBackup: backup,
      ...(reqCourse && backup ? { ...backup } : !reqCourse ? {
        careerCode: '', modality: '', syllabusCode: '', subjectName: '', parallelId: '',
        suggestedUnits: [], selectedUnits: [], unitAdjusted: false, topics: [], weeklyContent: [], learningOutcome: '',
        teachingMethods: [], softSkills: [], didacticTechniques: [],
      } : {}),
    });
  };

  const handleActivityChange = (row: PlanningRow, nextAct: string) => {
    const reqCourse = activityRequiresCourse(nextAct);
    const wasCourse = activityRequiresCourse(row.activityCode);
    if (!reqCourse) {
      const backup = wasCourse ? {
        careerCode: row.careerCode, modality: row.modality, syllabusCode: row.syllabusCode, subjectName: row.subjectName,
        parallelId: row.parallelId, suggestedUnits: row.suggestedUnits, selectedUnits: row.selectedUnits, unitAdjusted: row.unitAdjusted,
        topics: row.topics, weeklyContent: row.weeklyContent, learningOutcome: row.learningOutcome,
      } : row.preloadBackup;
      patchRow(row.id, {
        activityCode: nextAct, isPrelectivoPlaceholder: false, preloadBackup: backup,
        careerCode: '', modality: '', syllabusCode: '', subjectName: '', parallelId: '',
        suggestedUnits: [], selectedUnits: [], unitAdjusted: false, topics: [], weeklyContent: [], learningOutcome: '',
        teachingMethods: [], softSkills: [], didacticTechniques: [],
      });
    } else {
      const restored = row.preloadBackup;
      patchRow(row.id, { activityCode: nextAct, isPrelectivoPlaceholder: false, ...(restored ? { ...restored } : {}) });
    }
  };

  const handleParallelChange = (row: PlanningRow, nextParallelId: string) => {
    const par = state.parallels.find((p) => p.id === nextParallelId);
    if (!par) return;
    const syl = state.syllabi.find((s) => s.code === par.syllabusCode);
    const weekNum = row.weekNumber > 0 ? row.weekNumber : 1;
    const weekObj = syl?.weekMap.find((w) => w.week === weekNum);
    const nextSnap = {
      parallelId: par.id, careerCode: par.careerCode, modality: par.modality, syllabusCode: par.syllabusCode, subjectName: par.subjectName,
      suggestedUnits: weekObj ? [weekObj.unitNumber] : [1], selectedUnits: weekObj ? [weekObj.unitNumber] : [1], unitAdjusted: false,
      topics: weekObj ? [weekObj.topic] : [], weeklyContent: weekObj ? weekObj.subtopics.slice(0, 4) : [],
      learningOutcome: weekObj ? weekObj.learningOutcome : '',
    };
    patchRow(row.id, { ...nextSnap, preloadBackup: nextSnap });
  };

  const handleUnitsChange = (row: PlanningRow, unitLabels: string[]) => {
    const unitNums = unitLabels.map((l) => Number(l.replace(/\\D/g, ''))).filter((n) => n >= 1 && n <= 4).sort((a, b) => a - b);
    const syl = state.syllabi.find((s) => s.code === row.syllabusCode);
    const matchedUnits = syl ? syl.units.filter((u) => unitNums.includes(u.number)) : [];
    const nextTopics: string[] = []; const nextSubs: string[] = []; const nextOutcomes: string[] = [];
    matchedUnits.forEach((u) => { if (u.topics[0]) { nextTopics.push(u.topics[0].code + ' ' + u.topics[0].title); nextSubs.push(...u.topics[0].subtopics.slice(0, 4)); } nextOutcomes.push(u.learningOutcome); });
    const isSame = unitNums.length === row.suggestedUnits.length && unitNums.every((v, i) => v === row.suggestedUnits[i]);
    patchRow(row.id, { selectedUnits: unitNums, unitAdjusted: !isSame, topics: nextTopics.length > 0 ? [nextTopics[0]] : row.topics, weeklyContent: nextSubs.length > 0 ? nextSubs.slice(0, 8) : row.weeklyContent, learningOutcome: nextOutcomes.length > 0 ? nextOutcomes.join(' ') : row.learningOutcome });
  };

  const handleRestoreSuggestedUnit = (row: PlanningRow) => {
    const syl = state.syllabi.find((s) => s.code === row.syllabusCode);
    const weekObj = syl?.weekMap.find((w) => w.week === (row.weekNumber || 1));
    patchRow(row.id, { selectedUnits: row.suggestedUnits, unitAdjusted: false, topics: weekObj ? [weekObj.topic] : row.topics, weeklyContent: weekObj ? weekObj.subtopics.slice(0, 4) : row.weeklyContent, learningOutcome: weekObj ? weekObj.learningOutcome : row.learningOutcome });
  };

  const handleDateChange = (row: PlanningRow, nextDate: string) => {
    const g = getWeekGroupForDate(nextDate);
    patchRow(row.id, { date: nextDate, dayLabel: OCTOBER_DATES.find(d=>d.iso===nextDate)?.label || nextDate, weekNumber: g.weekNumber, isPrelectivoPlaceholder: g.isPrelectivo && !row.componentCode && !row.isHoliday });
  };

  const handleActivatePrelectivoRow = (row: PlanningRow) => {
    if (readOnly) return;
    patchRow(row.id, { isPrelectivoPlaceholder: false, componentCode: '2', activityCode: '2.1', startTime: '08:00', endTime: '10:00', hours: 2 });
  };

  const handleClearPrelectivoRow = (row: PlanningRow) => {
    if (readOnly) return;
    patchRow(row.id, { isPrelectivoPlaceholder: true, componentCode: '', activityCode: '', startTime: '', endTime: '', hours: 0, observations: '', observationDetail: '', licenseReason: '', evidenceUrl: '', teachingMethods: [], softSkills: [], didacticTechniques: [], topics: [], weeklyContent: [], learningOutcome: '', careerCode:'', modality:'', syllabusCode:'', subjectName:'', parallelId:'', selectedUnits:[], suggestedUnits:[], unitAdjusted:false });
  };

  const toggleCollapse = (key: string) => setCollapsedWeeks((p) => ({ ...p, [key]: !p[key] }));

  const buildMonthlyCsv = () => {
    const headers = ['Semana','Fecha','Inicio','Fin','Hrs','Componente','Actividad','Carrera','Modalidad','Asignatura','Paralelo','Unidad','Tema','Contenido por semana','Resultado de aprendizaje','Métodos de enseñanza','Habilidades blandas','Técnica didáctica','Observaciones','Enlace / evidencia'];
    const rows = activeRows.filter(r => !r.isPrelectivoPlaceholder || r.hours>0 || r.isHoliday).map(r => [
      getWeekGroupForDate(r.date).shortLabel, r.dayLabel, r.isHoliday ? 'FERIADO' : r.startTime, r.isHoliday ? '' : r.endTime, formatOneDecimal(r.hours),
      r.componentCode || '—', r.activityCode || '—', r.careerCode || '—', r.modality || '—', r.subjectName || '—', r.parallelId || '—',
      r.selectedUnits.map(n=>'U'+n).join('|') || '—', r.topics.join('; ') || (r.holidayLabel || '—'), r.weeklyContent.join(' | ') || '—', r.learningOutcome || '—',
      r.teachingMethods.join(' | ') || '—', r.softSkills.join(' | ') || '—', r.didacticTechniques.join(' | ') || '—',
      r.observations === 'Otra actividad académica' && r.observationDetail ? r.observations + ': ' + r.observationDetail : (r.observations || '—'),
      r.evidenceUrl || '—',
    ]);
    return { headers, rows };
  };

  const openMonthlyPdf = () => {
    const csv = buildMonthlyCsv();
    setExportPayload({
      title: 'Planificación Mensual DAC-AC-F2-003 — Octubre 2026',
      subtitle: \`Registro diario/semanal y resumen por componente · Período \${state.period}\`,
      fileNameBase: \`Planificacion_Oct2026_\${docente?.cedula || ''}\`,
      metaLines: [
        { label: 'Docente', value: docente?.fullName || '' },
        { label: 'No. C.C.', value: docente?.cedula || '' },
        { label: 'Dedicación', value: \`\${docente?.dedication || 'TC'} (\${expectedWeekly} h/sem)\` },
        { label: 'Categoría', value: docente?.category || 'Titular' },
        { label: 'Régimen', value: docente?.regime || 'LOES' },
        { label: 'Mes', value: 'Octubre 2026 (3 semanas lectivas)' },
      ],
      kpis: [
        { label: 'Horas ejecutadas', value: formatOneDecimal(totalOctHours) + ' h' },
        { label: 'Horas esperadas', value: formatOneDecimal(expectedMonthly) + ' h', note: \`4 sem = \${expectedWeekly * 4} h\` },
        { label: 'Diferencia', value: formatOneDecimal(diffMonthly) + ' h' },
        { label: '% Cumplimiento', value: formatOneDecimal(pct) + '%' },
      ],
      tables: [
        { title: 'Resumen mensual por componente (1–7)', headers: ['Componente','Horas (oct)'], rows: COMPONENTS.map(c => [c.label, formatOneDecimal(hoursByComponent[c.code]||0)+' h']), alignRightCols:[1] },
        { title: 'Detalle diario / semanal', headers: csv.headers, rows: csv.rows },
      ],
      footnote: \`Nota: Mes de 4 semanas lectivas equivaldría a \${expectedWeekly * 4} h (\${docente?.dedication || 'TC'}). Octubre 2026 contempla 3 semanas lectivas (12–31 oct).\`,
      showSignature: true, signatureName: docente?.fullName, signatureSubtitle: \`C.C. \${docente?.cedula || ''} · Firma del Docente\`,
    });
  };

  const openConsolidatedPdf = () => {
    const rows = COMPONENTS.map((c) => {
      const oct = hoursByComponent[c.code] || 0;
      return [c.label, formatOneDecimal(oct), 'Pendiente', 'Pendiente', 'Pendiente', 'Pendiente', formatOneDecimal(oct)];
    });
    rows.push(['TOTAL ACUMULADO', formatOneDecimal(totalOctHours), 'Pendiente', 'Pendiente', 'Pendiente', 'Pendiente', formatOneDecimal(totalOctHours)]);
    setExportPayload({
      title: \`Consolidado Acumulado — Período \${state.period}\`,
      subtitle: 'Octubre 2026 con valores reales; otros meses en estado Pendiente',
      fileNameBase: \`Consolidado_\${state.period}_\${docente?.cedula || ''}\`,
      metaLines: [
        { label: 'Docente', value: docente?.fullName || '' },
        { label: 'No. C.C.', value: docente?.cedula || '' },
        { label: 'Dedicación', value: \`\${docente?.dedication || 'TC'} (\${expectedWeekly} h/sem)\` },
        { label: 'Período', value: state.period },
        { label: 'Requeridas período', value: \`\${docente?.periodRequiredHours ?? expectedWeekly * 15} h\` },
      ],
      tables: [{ title: 'Acumulado mensual por componente (horas)', headers: ['Componente','Octubre 2026','Noviembre 2026','Diciembre 2026','Enero 2027','Febrero 2027','Acumulado Real (h)'], rows, alignRightCols:[1,6] }],
      footnote: 'Los meses Noviembre 2026 a Febrero 2027 figuran como Pendiente hasta su registro correspondiente.',
      showSignature: true, signatureName: docente?.fullName, signatureSubtitle: \`C.C. \${docente?.cedula || ''} · Firma del Docente\`,
    });
  };

  const downloadMonthlyCsv = () => {
    const csv = buildMonthlyCsv();
    downloadCSV(\`Planificacion_Oct2026_\${docente?.cedula || ''}\`, csv.headers, csv.rows);
    notify('CSV mensual descargado.');
  };

  if (!docente) return <div className="card-surface p-6 text-sm text-[#4B5563]">No hay docentes registrados.</div>;

  const stickyHead = "sticky z-30 bg-[#F9FAFB] px-2.5 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="text-xs text-[#4B5563]">
            <span className="font-semibold text-[#111827]">{docente.fullName}</span>
            <span className="ml-2">C.C. {docente.cedula}</span>
            <span className="ml-2">{docente.dedication || 'TC'} · {expectedWeekly} h/sem · {expectedMonthly} h en octubre (3 sem.)</span>
            {readOnly && <span className="ml-2 font-medium text-[#1E3A5F]">· Solo lectura</span>}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 no-print">
          <select value={weekFilter} onChange={(e) => setWeekFilter(e.target.value as WeekFilterId)} className="h-9 px-3 text-xs bg-white border border-[#D1D5DB] rounded-md text-[#111827]">
            <option value="todos">Todo Octubre (todo el mes)</option>
            <option value="previa">Sem. Previa (01–10 oct)</option>
            <option value="s1">Semana 1 (12–17 oct)</option>
            <option value="s2">Semana 2 (19–24 oct)</option>
            <option value="s3">Semana 3 (26–31 oct)</option>
          </select>
          {!readOnly && (
            <button type="button" onClick={handleSave} disabled={!isDirty} className={\`h-9 px-3 rounded-md border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors \${isDirty ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white hover:bg-[#162D47]' : 'bg-[#F3F4F6] border-[#E5E7EB] text-[#9CA3AF] cursor-not-allowed'}\`}>
              <CheckCircle2 className="w-3.5 h-3.5" /> Guardar cambios
            </button>
          )}
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5E7EB] bg-white flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">FCA — UCE · Formato DAC-AC-F2-003</div>
            <h2 className="text-base font-semibold text-[#111827] mt-0.5">Planificación Mensual de Actividades Docentes</h2>
            <p className="text-xs text-[#4B5563] mt-0.5">Mes: Octubre 2026 · 3 semanas lectivas (12–31 oct) · Día a día (01–31 oct)</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button type="button" onClick={downloadMonthlyCsv} className="btn-secondary h-8"><FileSpreadsheet className="w-3.5 h-3.5 text-[#1E3A5F]" />CSV</button>
            <button type="button" onClick={openMonthlyPdf} className="btn-secondary h-8"><Printer className="w-3.5 h-3.5 text-[#1E3A5F]" />Generar PDF Mensual</button>
            <button type="button" onClick={openConsolidatedPdf} className="btn-primary h-8"><FileText className="w-3.5 h-3.5" />Generar PDF Consolidado</button>
          </div>
        </div>

        <div className="px-4 py-2.5 bg-[#F9FAFB] border-b border-[#E5E7EB] text-[11px] text-[#4B5563] flex flex-wrap gap-x-4 gap-y-1">
          <span><span className="font-semibold text-[#111827]">Docente:</span> {docente.fullName}</span>
          <span><span className="font-semibold text-[#111827]">C.C.:</span> {docente.cedula}</span>
          <span><span className="font-semibold text-[#111827]">Dedicación:</span> {docente.dedication || '—'}</span>
          <span><span className="font-semibold text-[#111827]">Categoría / Régimen:</span> {docente.category || '—'} / {docente.regime || '—'}</span>
          <span><span className="font-semibold text-[#111827]">Período:</span> {state.period}</span>
        </div>

        <div className={\`px-4 py-2.5 border-b border-[#E5E7EB] flex flex-wrap items-center gap-x-5 gap-y-1 text-xs \${isMonthBalanced ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}\`}>
          <span className="font-semibold">Control mensual (3 semanas lectivas):</span>
          <span>Total: <span className="font-mono font-semibold">{formatOneDecimal(totalOctHours)}</span> h</span>
          <span>Esperadas: <span className="font-mono font-semibold">{formatOneDecimal(expectedMonthly)}</span> h</span>
          <span>Diferencia: <span className="font-mono font-semibold">{diffMonthly > 0 ? '+' : ''}{formatOneDecimal(diffMonthly)}</span> h</span>
          <span className="inline-flex items-center gap-1 font-semibold">{isMonthBalanced ? <><CheckCircle2 className="w-3.5 h-3.5" /> CUADRA</> : <><AlertTriangle className="w-3.5 h-3.5" /> {diffMonthly < 0 ? 'Faltan' : 'Sobran'} {formatOneDecimal(Math.abs(diffMonthly))} h</>}</span>
          <span className="text-[11px] opacity-80">(Mes de 4 semanas = {expectedWeekly * 4} h)</span>
        </div>

        <div className="px-4 py-2 border-b border-[#E5E7EB] bg-white text-[11px] text-[#6B7280]">
          <span className="font-semibold text-[#374151]">Convención:</span> <span className="font-medium text-[#111827]">Auto</span> · <span className="font-medium text-[#111827]">Precargado·editable</span> · <span className="font-medium text-[#111827]">Manual·múltiple</span> · <span className="font-medium text-[#111827]">Manual·elegir</span> · <span className="font-medium text-[#111827]">Manual·texto</span>
        </div>

        <div className="overflow-auto table-scroll max-h-[72vh]">
          <table className="min-w-[3400px] w-full border-separate border-spacing-0 text-xs">
            <thead className="sticky top-0 z-40">
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#111827] text-left align-top">
                <th style={{ left: STICKY.semana, width: 132, minWidth: 132 }} className={stickyHead}>Semana<ColTag label="Auto" /></th>
                <th style={{ left: STICKY.fecha, width: 102, minWidth: 102 }} className={stickyHead}>Fecha<ColTag label="Precargado·editable" /></th>
                <th style={{ left: STICKY.horario, width: 140, minWidth: 140 }} className={stickyHead}>Inicio / Fin<ColTag label="Precargado·editable" /></th>
                <th style={{ left: STICKY.hrs, width: 58, minWidth: 58 }} className="sticky z-30 bg-[#F9FAFB] px-2 py-2.5 font-semibold border-r border-[#D1D5DB] text-center whitespace-nowrap">Hrs<ColTag label="Auto" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[190px] bg-[#F9FAFB]">Componente<ColTag label="Manual·elegir" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[210px] bg-[#F9FAFB]">Actividad<ColTag label="Manual·elegir" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[110px] bg-[#F9FAFB]">Carrera<ColTag label="Precargado·editable" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[90px] bg-[#F9FAFB]">Modalidad<ColTag label="Auto" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[220px] bg-[#F9FAFB]">Asignatura<ColTag label="Auto" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[110px] bg-[#F9FAFB]">Paralelo<ColTag label="Precargado·editable" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[170px] bg-[#F9FAFB]">Unidad / Sílabo<ColTag label="Precargado·editable" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[240px] bg-[#F9FAFB]">Tema / Capítulo<ColTag label="Precargado·editable" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[240px] bg-[#F9FAFB]">Contenido por Semana<ColTag label="Precargado·editable" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[260px] bg-[#F9FAFB]">Resultado de Aprendizaje<ColTag label="Precargado·editable" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[210px] bg-[#F9FAFB]">Métodos de Enseñanza<ColTag label="Manual·múltiple" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[200px] bg-[#F9FAFB]">Habilidades Blandas<ColTag label="Manual·múltiple" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[200px] bg-[#F9FAFB]">Técnica Didáctica<ColTag label="Manual·múltiple" /></th>
                <th className="px-3 py-2.5 font-semibold border-r border-[#E5E7EB] whitespace-nowrap min-w-[220px] bg-[#F9FAFB]">Observaciones<ColTag label="Manual·elegir" /></th>
                <th className="px-3 py-2.5 font-semibold whitespace-nowrap min-w-[220px] bg-[#F9FAFB]">Enlace / Evidencia<ColTag label="Manual·texto" /></th>
              </tr>
            </thead>
            <tbody>
`;
fs.writeFileSync('C:/Users/user/Downloads/sigaf beta 1/src/components/MonthlyPlanTable.tsx', content, 'utf8');
console.log('part1 ok');
