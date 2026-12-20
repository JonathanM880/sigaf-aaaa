import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  X,
  Trash2,
  BookOpen,
  CheckCircle2,
  Save,
  RotateCcw,
  Eraser,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACADEMIC_MONTHS,
  DAY_SHORT,
  MONTH_NAMES,
  TIME_SLOTS,
} from '../data/catalogs';
import {
  addDays,
  buildMonthGrid,
  expandDateRange,
  formatLongDateES,
  formatShortDateES,
  getDayCellStyle,
  getDayOfWeekMonFirst,
  getMondayOfWeek,
  getSyllabusWeekForDate,
  getWeekInfo,
  resolveDayOverride,
  TODAY_SIMULATED,
} from '../utils/calendarUtils';
import {
  CalendarDayOverride,
  CalendarEvent,
  CourseParallel,
  ScheduleBlock,
  VerificationStatus,
} from '../types';

type PaintMode = null | 'clases' | 'feriado' | 'evaluacion' | 'vacaciones' | 'limpiar';

interface StudentClassSession {
  key: string;
  date: string;
  startTime: string;
  endTime: string;
  parallel: CourseParallel;
  block: ScheduleBlock;
  isPast: boolean;
}

export const CalendarView: React.FC = () => {
  const {
    state,
    setActiveMonth,
    applyCalendarOverrides,
    addCalendarEvent,
    addPersonalNote,
    deletePersonalNote,
    enrollStudentByKey,
    submitVerification,
    openSyllabusFull,
  } = useApp();

  const canPaint =
    state.currentRole === 'director_carrera' || state.currentRole === 'encargado_carga';
  const isStudent = state.currentRole === 'estudiante';

  const [viewMode, setViewMode] = useState<'mes' | 'semana'>('mes');
  const [selectedWeekMonday, setSelectedWeekMonday] = useState<string>('2026-10-12');

  // Painting state (draft buffer so Guardar cambios / Cancelar work cleanly)
  const [paintMode, setPaintMode] = useState<PaintMode>(null);
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [draftOverrides, setDraftOverrides] = useState<Record<string, CalendarDayOverride> | null>(null);
  const [holidayPopover, setHolidayPopover] = useState<{ date: string; label: string } | null>(null);

  // Modals / Drawers
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventForm, setEventForm] = useState<{
    title: string;
    startDate: string;
    endDate: string;
    type: CalendarEvent['type'];
    description: string;
  }>({
    title: '',
    startDate: '2026-10-12',
    endDate: '2026-10-12',
    type: 'institucional',
    description: '',
  });

  const [noteDate, setNoteDate] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  // Student modals
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinKey, setJoinKey] = useState('');
  const [joinMessage, setJoinMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [selectedClass, setSelectedClass] = useState<StudentClassSession | null>(null);
  const [verifyStatus, setVerifyStatus] = useState<VerificationStatus>('tema_esperado');
  const [verifyTopic, setVerifyTopic] = useState<string>('');

  const activeOverrides = draftOverrides ?? state.calendarOverrides;
  const hasUnsavedChanges = draftOverrides !== null;

  const monthIdx = ACADEMIC_MONTHS.indexOf(state.activeCalendarMonth);
  const gridRows = useMemo(() => buildMonthGrid(state.activeCalendarMonth), [state.activeCalendarMonth]);

  const studentUser = state.users.find((u) => u.roles.includes('estudiante'));

  // Helper: get student class sessions for a given date
  const getStudentSessionsForDate = (iso: string): StudentClassSession[] => {
    if (!isStudent) return [];
    const ov = resolveDayOverride(iso, activeOverrides);
    if (ov.type === 'feriado' || ov.type === 'vacaciones' || ov.type === 'prelectivo' || ov.type === 'normal') {
      return [];
    }
    const dow = getDayOfWeekMonFirst(iso);
    if (dow > 6) return [];

    const sessions: StudentClassSession[] = [];
    for (const pId of state.studentEnrolledParallels) {
      const parallel = state.parallels.find((p) => p.id === pId);
      if (!parallel) continue;
      const blocks = state.scheduleBlocks.filter(
        (b) =>
          b.parallelId === pId &&
          b.dayOfWeek === dow &&
          (b.activityCode === '1.1' || b.activityCode === '1.5')
      );
      for (const b of blocks) {
        sessions.push({
          key: `${iso}-${b.id}`,
          date: iso,
          startTime: b.startTime,
          endTime: b.endTime,
          parallel,
          block: b,
          isPast: iso <= TODAY_SIMULATED,
        });
      }
    }
    return sessions.sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  // Paint tool handlers
  const beginDraft = () => {
    if (draftOverrides) return draftOverrides;
    return { ...state.calendarOverrides };
  };

  const handleTogglePaintMode = (mode: PaintMode) => {
    setRangeStart(null);
    setHolidayPopover(null);
    setPaintMode((prev) => (prev === mode ? null : mode));
  };

  const handleDayClick = (iso: string) => {
    if (canPaint && paintMode) {
      if (paintMode === 'feriado') {
        const existing = activeOverrides[iso]?.label || '';
        setHolidayPopover({ date: iso, label: existing });
        return;
      }

      if (paintMode === 'limpiar') {
        const next = beginDraft();
        next[iso] = { date: iso, type: 'normal' };
        setDraftOverrides(next);
        return;
      }

      // Range modes: clases, evaluacion, vacaciones
      if (!rangeStart) {
        setRangeStart(iso);
      } else {
        const next = beginDraft();
        const dates = expandDateRange(rangeStart, iso);
        dates.forEach((d, idx) => {
          if (paintMode === 'evaluacion' && next[d]?.type === 'feriado') {
            next[d] = {
              ...next[d],
              hasEvaluation: true,
              evaluationLabel: 'Evaluación',
            };
          } else {
            next[d] = {
              date: d,
              type: paintMode,
              label:
                paintMode === 'clases'
                  ? idx === 0
                    ? 'Inicio de clases'
                    : idx === dates.length - 1
                    ? 'Fin de clases'
                    : undefined
                  : paintMode === 'evaluacion'
                  ? idx === 0
                    ? 'Evaluación'
                    : undefined
                  : idx === 0
                  ? 'Vacaciones'
                  : undefined,
            };
          }
        });
        setDraftOverrides(next);
        setRangeStart(null);
      }
      return;
    }

    // Normal click: open personal notes drawer for this day
    setNoteDate(iso);
    setNoteText('');
  };

  const handleConfirmHoliday = () => {
    if (!holidayPopover) return;
    const next = beginDraft();
    const prev = next[holidayPopover.date];
    next[holidayPopover.date] = {
      date: holidayPopover.date,
      type: 'feriado',
      label: holidayPopover.label.trim() || 'Feriado',
      hasEvaluation: prev?.type === 'evaluacion' || prev?.hasEvaluation,
      evaluationLabel: prev?.evaluationLabel || (prev?.type === 'evaluacion' ? 'Evaluación' : undefined),
    };
    setDraftOverrides(next);
    setHolidayPopover(null);
  };

  const handleSaveCalendarDraft = () => {
    if (!draftOverrides) return;
    applyCalendarOverrides(draftOverrides);
    setDraftOverrides(null);
    setPaintMode(null);
    setRangeStart(null);
  };

  const handleCancelCalendarDraft = () => {
    setDraftOverrides(null);
    setPaintMode(null);
    setRangeStart(null);
    setHolidayPopover(null);
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.title.trim()) return;
    addCalendarEvent({
      title: eventForm.title.trim(),
      startDate: eventForm.startDate,
      endDate: eventForm.endDate,
      type: eventForm.type,
      description: eventForm.description.trim() || undefined,
    });
    setShowEventModal(false);
    setEventForm({
      title: '',
      startDate: '2026-10-12',
      endDate: '2026-10-12',
      type: 'institucional',
      description: '',
    });
  };

  const openStudentClassPanel = (session: StudentClassSession) => {
    setSelectedClass(session);
    const existingVer = state.verifications.find(
      (v) =>
        v.parallelId === session.parallel.id &&
        v.date === session.date &&
        v.startTime === session.startTime
    );
    const plannedRow = state.planningRows.find(
      (r) =>
        r.parallelId === session.parallel.id &&
        r.date === session.date &&
        r.startTime === session.startTime
    );
    const syllabus = state.syllabi.find((s) => s.code === session.parallel.syllabusCode);
    const sWeek = getSyllabusWeekForDate(session.date);
    const defaultWeekTopic = syllabus?.weekMap.find((w) => w.week === sWeek)?.topic || '';
    const plannedTopic = plannedRow?.topics[0] || defaultWeekTopic;

    if (existingVer) {
      setVerifyStatus(existingVer.status);
      setVerifyTopic(existingVer.reportedTopic);
    } else {
      setVerifyStatus('tema_esperado');
      setVerifyTopic(plannedTopic);
    }
  };

  const handleSendVerification = () => {
    if (!selectedClass) return;
    const plannedRow = state.planningRows.find(
      (r) =>
        r.parallelId === selectedClass.parallel.id &&
        r.date === selectedClass.date &&
        r.startTime === selectedClass.startTime
    );
    const syllabus = state.syllabi.find((s) => s.code === selectedClass.parallel.syllabusCode);
    const sWeek = getSyllabusWeekForDate(selectedClass.date);
    const plannedTopic =
      plannedRow?.topics[0] || syllabus?.weekMap.find((w) => w.week === sWeek)?.topic || 'Sin tema registrado';

    submitVerification({
      parallelId: selectedClass.parallel.id,
      docenteCedula: selectedClass.parallel.docenteCedula,
      date: selectedClass.date,
      startTime: selectedClass.startTime,
      endTime: selectedClass.endTime,
      planningRowId: plannedRow?.id,
      status: verifyStatus,
      reportedTopic: verifyStatus === 'no_hubo_clase' ? 'No hubo clase' : verifyTopic || plannedTopic,
      plannedTopicSnapshot: plannedTopic,
    });
    setSelectedClass(null);
  };

  // Weekly view dates (Lun..Sáb)
  const weekDays = useMemo(() => {
    return [0, 1, 2, 3, 4, 5].map((offset) => addDays(selectedWeekMonday, offset));
  }, [selectedWeekMonday]);
  const weekInfo = getWeekInfo(selectedWeekMonday);

  // Topics dropdown for selected student class (docente's real selected topic FIRST)
  const topicOptionsForModal = useMemo(() => {
    if (!selectedClass) return { planned: '', others: [] as string[] };
    const syllabus = state.syllabi.find((s) => s.code === selectedClass.parallel.syllabusCode);
    const plannedRow = state.planningRows.find(
      (r) =>
        r.parallelId === selectedClass.parallel.id &&
        r.date === selectedClass.date &&
        r.startTime === selectedClass.startTime
    );
    const sWeek = getSyllabusWeekForDate(selectedClass.date);
    const planned =
      plannedRow?.topics[0] || syllabus?.weekMap.find((w) => w.week === sWeek)?.topic || '';
    const allSyllabusTopics: string[] = [];
    syllabus?.units.forEach((u) => {
      u.topics.forEach((t) => {
        const label = `${t.code} ${t.title}`;
        if (label !== planned) allSyllabusTopics.push(label);
      });
    });
    return { planned, others: allSyllabusTopics };
  }, [selectedClass, state.syllabi, state.planningRows]);

  const roleNotesForSelectedDate = noteDate
    ? state.personalNotes.filter((n) => n.date === noteDate && n.role === state.currentRole)
    : [];

  return (
    <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5 space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-xl font-semibold text-[#111827]">
            {viewMode === 'mes'
              ? MONTH_NAMES[state.activeCalendarMonth]
              : `Semana ${weekInfo.label ? `${weekInfo.label} · ` : ''}${formatShortDateES(
                  weekDays[0]
                )} – ${formatShortDateES(weekDays[5])}`}
          </h1>

          {/* Prev / Next Controls */}
          <div className="inline-flex items-center border border-[#D1D5DB] rounded-md bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'mes') {
                  if (monthIdx > 0) setActiveMonth(ACADEMIC_MONTHS[monthIdx - 1]);
                } else {
                  const prevMon = addDays(selectedWeekMonday, -7);
                  if (prevMon >= '2026-09-28') setSelectedWeekMonday(prevMon);
                }
              }}
              disabled={viewMode === 'mes' ? monthIdx <= 0 : selectedWeekMonday <= '2026-10-05'}
              className="p-1.5 hover:bg-[#F3F4F6] disabled:opacity-40 text-[#4B5563]"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'mes') {
                  setActiveMonth('2026-10');
                } else {
                  setSelectedWeekMonday('2026-10-12');
                }
              }}
              className="px-2.5 py-1 text-xs font-medium text-[#374151] hover:bg-[#F3F4F6] border-x border-[#E5E7EB]"
            >
              Inicio
            </button>
            <button
              type="button"
              onClick={() => {
                if (viewMode === 'mes') {
                  if (monthIdx < ACADEMIC_MONTHS.length - 1)
                    setActiveMonth(ACADEMIC_MONTHS[monthIdx + 1]);
                } else {
                  const nextMon = addDays(selectedWeekMonday, 7);
                  if (nextMon <= '2027-02-22') setSelectedWeekMonday(nextMon);
                }
              }}
              disabled={
                viewMode === 'mes'
                  ? monthIdx >= ACADEMIC_MONTHS.length - 1
                  : selectedWeekMonday >= '2027-02-15'
              }
              className="p-1.5 hover:bg-[#F3F4F6] disabled:opacity-40 text-[#4B5563]"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Month quick jump */}
          {viewMode === 'mes' && (
            <div className="hidden lg:flex items-center gap-1">
              {ACADEMIC_MONTHS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setActiveMonth(m)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    state.activeCalendarMonth === m
                      ? 'bg-[#1E3A5F] text-white'
                      : 'text-[#4B5563] hover:bg-[#E5E7EB]/60'
                  }`}
                >
                  {MONTH_NAMES[m].split(' ')[0].slice(0, 3)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Student Join + View Toggle */}
        <div className="flex items-center gap-2.5">
          {isStudent && (
            <button
              type="button"
              onClick={() => {
                setJoinKey('');
                setJoinMessage(null);
                setShowJoinModal(true);
              }}
              className="h-8 px-3 rounded-md border border-[#1E3A5F] text-[#1E3A5F] text-xs font-medium hover:bg-[#EEF3F8] inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Unirme a curso
            </button>
          )}

          <div className="inline-flex p-0.5 bg-[#E5E7EB]/70 rounded-md">
            <button
              type="button"
              onClick={() => setViewMode('mes')}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'mes'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Mes
            </button>
            <button
              type="button"
              onClick={() => {
                const defaultMon = getMondayOfWeek(
                  state.activeCalendarMonth === '2026-10'
                    ? '2026-10-12'
                    : `${state.activeCalendarMonth}-05`
                );
                setSelectedWeekMonday(defaultMon);
                setViewMode('semana');
              }}
              className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                viewMode === 'semana'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              Semana
            </button>
          </div>
        </div>
      </div>

      {/* Direct Paint Toolbar (ONLY Director de Carrera & Encargado de Carga) */}
      {canPaint && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 card-surface">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-[#4B5563] mr-1">Pintar:</span>
            <button
              type="button"
              onClick={() => handleTogglePaintMode('clases')}
              className={`h-7 px-2.5 rounded text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                paintMode === 'clases'
                  ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]'
                  : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-sm bg-[#86EFAC] border border-[#4ADE80]" />
              Período de clases
            </button>
            <button
              type="button"
              onClick={() => handleTogglePaintMode('feriado')}
              className={`h-7 px-2.5 rounded text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                paintMode === 'feriado'
                  ? 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                  : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FCA5A5] border border-[#F87171]" />
              Feriado
            </button>
            <button
              type="button"
              onClick={() => handleTogglePaintMode('evaluacion')}
              className={`h-7 px-2.5 rounded text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                paintMode === 'evaluacion'
                  ? 'bg-[#FEF3C7] border-[#D97706] text-[#92400E]'
                  : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FCD34D] border border-[#F59E0B]" />
              Evaluación
            </button>
            <button
              type="button"
              onClick={() => handleTogglePaintMode('vacaciones')}
              className={`h-7 px-2.5 rounded text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                paintMode === 'vacaciones'
                  ? 'bg-[#F3E8FF] border-[#9333EA] text-[#6B21A8]'
                  : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-sm bg-[#D8B4FE] border border-[#C084FC]" />
              Vacaciones
            </button>
            <button
              type="button"
              onClick={() => handleTogglePaintMode('limpiar')}
              className={`h-7 px-2.5 rounded text-xs font-medium border transition-colors inline-flex items-center gap-1 ${
                paintMode === 'limpiar'
                  ? 'bg-[#F3F4F6] border-[#6B7280] text-[#111827]'
                  : 'bg-white border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
              }`}
            >
              <Eraser className="w-3 h-3" />
              Limpiar día
            </button>

            <span className="h-4 w-px bg-[#E5E7EB] mx-1 hidden sm:inline-block" />

            <button
              type="button"
              onClick={() => setShowEventModal(true)}
              className="h-7 px-2.5 rounded text-xs font-medium border border-[#E5E7EB] bg-white text-[#1E3A5F] hover:bg-[#EEF3F8] inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Evento con descripción
            </button>
          </div>

          <div className="flex items-center gap-2">
            {paintMode && !rangeStart && (
              <span className="text-[11px] text-[#4B5563]">
                {paintMode === 'feriado'
                  ? 'Haz clic en un día'
                  : paintMode === 'limpiar'
                  ? 'Haz clic para limpiar'
                  : 'Clic en inicio y fin'}
              </span>
            )}
            {rangeStart && (
              <span className="text-[11px] font-medium text-[#1E3A5F]">
                Inicio: {formatShortDateES(rangeStart)} — elige día fin
              </span>
            )}
            {hasUnsavedChanges && (
              <>
                <button
                  type="button"
                  onClick={handleCancelCalendarDraft}
                  className="h-7 px-2.5 rounded text-xs font-medium border border-[#D1D5DB] text-[#374151] hover:bg-[#F3F4F6] inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveCalendarDraft}
                  className="h-7 px-3 rounded text-xs font-medium bg-[#1E3A5F] text-white hover:bg-[#162C49] inline-flex items-center gap-1"
                >
                  <Save className="w-3 h-3" /> Guardar cambios
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Legend Bar (compact, clean) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B5563]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#DCFCE7] border border-[#86EFAC]" /> Clases
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#FEE2E2] border border-[#FCA5A5]" /> Feriado
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#FEF3C7] border border-[#FCD34D]" /> Evaluación
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#F3E8FF] border border-[#D8B4FE]" /> Vacaciones
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-[#F3F4F6] border border-[#E5E7EB]" /> Pre-lectivo
          </span>
        </div>
        {isStudent ? (
          <span className="text-xs text-[#4B5563]">
            Cursos inscritos:{' '}
            <strong className="text-[#111827]">{state.studentEnrolledParallels.join(', ')}</strong>
            {' · '}Haz clic en una clase pasada para verificarla de forma anónima.
          </span>
        ) : (
          <span className="text-xs text-[#6B7280]">
            {paintMode ? 'Modo edición activo' : 'Haz clic en un día para agregar una nota privada'}
          </span>
        )}
      </div>

      {/* Main Calendar View */}
      {viewMode === 'mes' ? (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[820px]">
              {/* Day headers */}
              <div className="grid grid-cols-[56px_repeat(7,1fr)] bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <div className="px-2 py-2.5 text-center text-[11px] font-semibold text-[#4B5563] border-r border-[#E5E7EB]">
                  Sem.
                </div>
                {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
                  <div
                    key={d}
                    className="px-2.5 py-2.5 text-xs font-semibold text-[#374151] border-r last:border-r-0 border-[#E5E7EB]"
                  >
                    {d}
                  </div>
                ))}
              </div>

              {/* Weeks */}
              {gridRows.map((row) => (
                <div
                  key={row.mondayIso}
                  className="grid grid-cols-[56px_repeat(7,1fr)] border-b last:border-b-0 border-[#E5E7EB]"
                >
                  {/* Universal Syllabus Week Column */}
                  <div
                    className={`flex flex-col items-center justify-center px-1 border-r border-[#E5E7EB] text-[11px] font-semibold ${
                      row.weekInfo.isVacationWeek
                        ? 'bg-[#F3E8FF]/60 text-[#6B21A8]'
                        : row.weekInfo.syllabusWeek
                        ? 'bg-[#F9FAFB] text-[#1E3A5F]'
                        : 'bg-[#F9FAFB] text-[#6B7280]'
                    }`}
                  >
                    <span>{row.weekInfo.label || '—'}</span>
                  </div>

                  {/* Days */}
                  {row.days.map((day) => {
                    const ov = resolveDayOverride(day.iso, activeOverrides);
                    const cellStyle = getDayCellStyle(ov, day.inCurrentMonth);
                    const isRangeStart = rangeStart === day.iso;
                    const dayNotes = state.personalNotes.filter(
                      (n) => n.date === day.iso && n.role === state.currentRole
                    );
                    const studentSessions = day.inCurrentMonth
                      ? getStudentSessionsForDate(day.iso)
                      : [];
                    const isToday = day.iso === TODAY_SIMULATED;

                    return (
                      <div
                        key={day.iso}
                        onClick={() => handleDayClick(day.iso)}
                        style={{
                          backgroundColor: cellStyle.bg,
                          borderColor: isRangeStart ? '#1E3A5F' : undefined,
                        }}
                        className={`relative min-h-[104px] p-2 border-r last:border-r-0 border-[#E5E7EB] transition-colors flex flex-col ${
                          canPaint && paintMode ? 'cursor-crosshair hover:brightness-95' : 'cursor-pointer hover:brightness-[0.98]'
                        } ${isRangeStart ? 'ring-2 ring-inset ring-[#1E3A5F]' : ''}`}
                      >
                        {/* Overlap top amber stripe for holiday + evaluation */}
                        {cellStyle.topStripe && day.inCurrentMonth && (
                          <div
                            style={{ backgroundColor: cellStyle.topStripe }}
                            className="absolute top-0 left-0 right-0 h-1.5"
                          />
                        )}

                        <div className="flex items-start justify-between gap-1 mb-1">
                          <span
                            style={{ color: cellStyle.text }}
                            className={`text-xs font-semibold leading-none ${
                              isToday
                                ? 'bg-[#1E3A5F] text-white px-1.5 py-0.5 rounded-full !text-white'
                                : ''
                            }`}
                          >
                            {day.dayNumber}
                          </span>
                          {dayNotes.length > 0 && day.inCurrentMonth && (
                            <span
                              title={`${dayNotes.length} nota(s) privada(s)`}
                              className="w-1.5 h-1.5 rounded-full bg-[#1E3A5F] mt-0.5"
                            />
                          )}
                        </div>

                        {/* Special Labels (NO repeated "Inicio"!) */}
                        {day.inCurrentMonth && ov.label && (
                          <div
                            style={{ color: cellStyle.text }}
                            className="text-[11px] font-medium leading-tight mb-1 no-char-break"
                          >
                            {ov.label}
                          </div>
                        )}
                        {day.inCurrentMonth && ov.hasEvaluation && ov.evaluationLabel && (
                          <div className="text-[10px] font-semibold leading-tight text-[#92400E] bg-[#FEF3C7]/90 px-1.5 py-0.5 rounded border border-[#FCD34D] mb-1 w-fit">
                            {ov.evaluationLabel}
                          </div>
                        )}

                        {/* Student classes directly in calendar */}
                        {studentSessions.length > 0 && (
                          <div className="mt-0.5 space-y-1">
                            {studentSessions.map((session) => {
                              const verified = state.verifications.some(
                                (v) =>
                                  v.parallelId === session.parallel.id &&
                                  v.date === session.date &&
                                  v.startTime === session.startTime
                              );
                              return (
                                <button
                                  key={session.key}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openStudentClassPanel(session);
                                  }}
                                  className={`w-full text-left px-1.5 py-1 rounded text-[10px] leading-tight border transition-colors ${
                                    verified
                                      ? 'bg-white border-emerald-300 text-emerald-900'
                                      : 'bg-white/95 border-[#1E3A5F]/25 text-[#111827] hover:border-[#1E3A5F]'
                                  }`}
                                >
                                  <div className="font-semibold text-[#1E3A5F] flex items-center justify-between gap-1">
                                    <span>
                                      {session.startTime}–{session.endTime}
                                    </span>
                                    {verified && <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 shrink-0" />}
                                  </div>
                                  <div className="truncate font-medium">
                                    {session.parallel.subjectName}
                                  </div>
                                  <div className="text-[9px] text-[#4B5563]">
                                    {session.parallel.id}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {/* Personal note preview */}
                        {dayNotes.length > 0 && day.inCurrentMonth && !isStudent && (
                          <div className="mt-auto pt-1">
                            <div className="text-[10px] text-[#374151] bg-white/80 border border-[#E5E7EB] rounded px-1.5 py-0.5 truncate">
                              {dayNotes[0].text}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Weekly View 07:00 - 21:00 */
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[820px]">
              {/* Header */}
              <div className="grid grid-cols-[64px_repeat(6,1fr)] bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <div className="px-2 py-2.5 text-[11px] font-semibold text-[#4B5563] text-center border-r border-[#E5E7EB]">
                  Hora
                </div>
                {weekDays.map((iso) => {
                  const ov = resolveDayOverride(iso, activeOverrides);
                  const style = getDayCellStyle(ov, true);
                  const dObj = Number(iso.split('-')[2]);
                  const dow = getDayOfWeekMonFirst(iso);
                  return (
                    <div
                      key={iso}
                      style={{ backgroundColor: ov.type === 'normal' ? '#F9FAFB' : style.bg }}
                      className="px-2.5 py-2 border-r last:border-r-0 border-[#E5E7EB]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#111827]">
                          {DAY_SHORT[dow === 7 ? 0 : dow]} {dObj}
                        </span>
                        {ov.label && (
                          <span
                            style={{ color: style.text }}
                            className="text-[10px] font-medium truncate max-w-[100px]"
                          >
                            {ov.label}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Time rows 07:00..20:00 (up to 21:00 end) */}
              <div className="relative">
                {TIME_SLOTS.slice(0, -1).map((slot, rowIdx) => {
                  const nextSlot = TIME_SLOTS[rowIdx + 1];
                  return (
                    <div
                      key={slot}
                      className="grid grid-cols-[64px_repeat(6,1fr)] border-b last:border-b-0 border-[#E5E7EB] h-12"
                    >
                      <div className="px-2 py-1 text-[11px] text-[#6B7280] text-right pr-2.5 border-r border-[#E5E7EB] bg-[#F9FAFB]">
                        {slot}
                      </div>
                      {weekDays.map((iso) => {
                        const ov = resolveDayOverride(iso, activeOverrides);
                        const bgColor =
                          ov.type === 'feriado'
                            ? '#FEF2F2'
                            : ov.type === 'vacaciones'
                            ? '#FAF5FF'
                            : '#FFFFFF';

                        // Match student sessions or active docente blocks starting at this hour
                        const studentStarting = isStudent
                          ? getStudentSessionsForDate(iso).filter((s) => s.startTime === slot)
                          : [];

                        const docenteStarting =
                          !isStudent &&
                          (state.currentRole === 'docente' ||
                            state.currentRole === 'director_area') &&
                          ov.type !== 'feriado' &&
                          ov.type !== 'vacaciones'
                            ? state.scheduleBlocks.filter(
                                (b) =>
                                  b.docenteCedula === state.activeDocenteCedula &&
                                  b.dayOfWeek === getDayOfWeekMonFirst(iso) &&
                                  b.startTime === slot
                              )
                            : [];

                        return (
                          <div
                            key={`${iso}-${slot}`}
                            style={{ backgroundColor: bgColor }}
                            className="relative border-r last:border-r-0 border-[#E5E7EB]"
                          >
                            {studentStarting.map((session) => {
                              const startH = Number(session.startTime.split(':')[0]);
                              const endH = Number(session.endTime.split(':')[0]);
                              const spanH = Math.max(1, endH - startH);
                              const verified = state.verifications.some(
                                (v) =>
                                  v.parallelId === session.parallel.id &&
                                  v.date === session.date &&
                                  v.startTime === session.startTime
                              );
                              return (
                                <button
                                  key={session.key}
                                  type="button"
                                  onClick={() => openStudentClassPanel(session)}
                                  style={{ height: `${spanH * 48 - 4}px` }}
                                  className={`absolute left-1 right-1 top-0.5 z-10 p-2 rounded border text-left shadow-sm transition-colors overflow-hidden ${
                                    verified
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                                      : 'bg-[#EEF3F8] border-[#1E3A5F]/40 text-[#111827] hover:border-[#1E3A5F]'
                                  }`}
                                >
                                  <div className="text-[11px] font-semibold text-[#1E3A5F] flex items-center justify-between gap-1">
                                    <span>
                                      {formatShortDateES(session.date)} · {session.startTime}–
                                      {session.endTime}
                                    </span>
                                    {verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                                  </div>
                                  <div className="text-xs font-medium mt-0.5 truncate">
                                    {session.parallel.subjectName}
                                  </div>
                                  <div className="text-[10px] text-[#4B5563]">
                                    {session.parallel.id} · {session.parallel.room}
                                  </div>
                                </button>
                              );
                            })}

                            {docenteStarting.map((block) => {
                              const startH = Number(block.startTime.split(':')[0]);
                              const endH = Number(block.endTime.split(':')[0]);
                              const spanH = Math.max(1, endH - startH);
                              const par = block.parallelId
                                ? state.parallels.find((p) => p.id === block.parallelId)
                                : undefined;
                              const isCourse = !!par;
                              return (
                                <div
                                  key={block.id}
                                  style={{ height: `${spanH * 48 - 4}px` }}
                                  className={`absolute left-1 right-1 top-0.5 z-10 p-1.5 rounded border text-left overflow-hidden ${
                                    isCourse
                                      ? 'bg-[#EEF3F8] border-[#1E3A5F]/35 text-[#1E3A5F]'
                                      : 'bg-[#F3F4F6] border-[#D1D5DB] text-[#374151]'
                                  }`}
                                >
                                  <div className="text-[10px] font-semibold">
                                    {block.startTime}–{block.endTime} · {block.activityCode}
                                  </div>
                                  <div className="text-[11px] font-medium truncate">
                                    {par ? `${par.subjectName} (${par.id})` : 'Actividad no lectiva'}
                                  </div>
                                </div>
                              );
                            })}

                            <span className="sr-only">{nextSlot}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Holiday Name Popover Modal */}
      {holidayPopover && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4">
          <div className="w-full max-w-sm bg-white rounded-lg border border-[#E5E7EB] shadow-lg p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#111827]">
                Marcar feriado — {formatShortDateES(holidayPopover.date)}
              </h3>
              <button
                onClick={() => setHolidayPopover(null)}
                className="text-[#6B7280] hover:text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              autoFocus
              type="text"
              value={holidayPopover.label}
              onChange={(e) => setHolidayPopover({ ...holidayPopover, label: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && handleConfirmHoliday()}
              placeholder="Ej. Fundación de Quito"
              className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setHolidayPopover(null)}
                className="px-3 py-1.5 text-xs font-medium text-[#374151] border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmHoliday}
                className="px-3 py-1.5 text-xs font-medium text-white bg-[#991B1B] rounded-md hover:bg-[#7F1D1D]"
              >
                Pintar feriado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event with Description Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <form
            onSubmit={handleAddEventSubmit}
            className="w-full max-w-md bg-white rounded-lg border border-[#E5E7EB] shadow-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#111827]">Nuevo evento</h3>
              <button
                type="button"
                onClick={() => setShowEventModal(false)}
                className="text-[#6B7280] hover:text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">Título</label>
                <input
                  required
                  type="text"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="Ej. Consejo de Facultad"
                  className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">Fecha inicio</label>
                  <input
                    required
                    type="date"
                    value={eventForm.startDate}
                    onChange={(e) => setEventForm({ ...eventForm, startDate: e.target.value })}
                    className="w-full px-2.5 py-2 text-sm border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#374151] mb-1">Fecha fin</label>
                  <input
                    required
                    type="date"
                    value={eventForm.endDate}
                    onChange={(e) => setEventForm({ ...eventForm, endDate: e.target.value })}
                    className="w-full px-2.5 py-2 text-sm border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">Tipo</label>
                <select
                  value={eventForm.type}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, type: e.target.value as CalendarEvent['type'] })
                  }
                  className="w-full px-2.5 py-2 text-sm border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
                >
                  <option value="institucional">Evento institucional</option>
                  <option value="clases">Período de clases</option>
                  <option value="feriado">Feriado</option>
                  <option value="evaluacion">Evaluación</option>
                  <option value="vacaciones">Vacaciones docentes</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#374151] mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  placeholder="Detalle breve..."
                  className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowEventModal(false)}
                className="px-3 py-1.5 text-xs font-medium text-[#374151] border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E3A5F] rounded-md hover:bg-[#162C49]"
              >
                Guardar evento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Personal Note Drawer/Modal (All roles) */}
      {noteDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 p-4">
          <div className="w-full max-w-md bg-white rounded-lg border border-[#E5E7EB] shadow-lg p-5 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-[#111827]">Notas personales</h3>
                <p className="text-xs text-[#4B5563] mt-0.5">{formatLongDateES(noteDate)}</p>
              </div>
              <button onClick={() => setNoteDate(null)} className="text-[#6B7280] hover:text-[#111827]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#6B7280]">
              Visible únicamente en tu vista actual. No se comparte con otros roles.
            </p>

            {roleNotesForSelectedDate.length > 0 && (
              <ul className="space-y-2 max-h-40 overflow-y-auto">
                {roleNotesForSelectedDate.map((n) => (
                  <li
                    key={n.id}
                    className="flex items-start justify-between gap-2 px-3 py-2 bg-[#F9FAFB] border border-[#E5E7EB] rounded text-xs text-[#111827]"
                  >
                    <span>{n.text}</span>
                    <button
                      type="button"
                      onClick={() => deletePersonalNote(n.id)}
                      className="text-[#9CA3AF] hover:text-red-600 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && noteText.trim()) {
                    addPersonalNote(noteDate, noteText);
                    setNoteText('');
                  }
                }}
                placeholder="Escribir recordatorio corto..."
                className="flex-1 px-3 py-2 text-sm border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
              />
              <button
                type="button"
                onClick={() => {
                  if (noteText.trim()) {
                    addPersonalNote(noteDate, noteText);
                    setNoteText('');
                  }
                }}
                className="px-3 py-2 text-xs font-medium text-white bg-[#1E3A5F] rounded-md hover:bg-[#162C49]"
              >
                Agregar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Join Course Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-sm bg-white rounded-lg border border-[#E5E7EB] shadow-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#111827]">Unirme a curso</h3>
              <button
                onClick={() => setShowJoinModal(false)}
                className="text-[#6B7280] hover:text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#4B5563]">
              Ingresa la clave de matrícula proporcionada por el docente (ejemplo:{' '}
              <code className="px-1 py-0.5 bg-[#F3F4F6] rounded font-mono text-[11px]">AE7-SIG-26</code>{' '}
              o{' '}
              <code className="px-1 py-0.5 bg-[#F3F4F6] rounded font-mono text-[11px]">AE2-CC2-26</code>).
            </p>
            <input
              autoFocus
              type="text"
              value={joinKey}
              onChange={(e) => setJoinKey(e.target.value.toUpperCase())}
              placeholder="Ej. AE7-SIG-26"
              className="w-full px-3 py-2 text-sm font-mono border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
            />
            {joinMessage && (
              <div
                className={`text-xs px-3 py-2 rounded border ${
                  joinMessage.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {joinMessage.text}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowJoinModal(false)}
                className="px-3 py-1.5 text-xs font-medium text-[#374151] border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = enrollStudentByKey(joinKey);
                  setJoinMessage({ ok: res.ok, text: res.message });
                  if (res.ok) setJoinKey('');
                }}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E3A5F] rounded-md hover:bg-[#162C49]"
              >
                Matricularme
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Class Verification Panel */}
      {selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md bg-white rounded-lg border border-[#E5E7EB] shadow-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-[#1E3A5F]">
                  {formatShortDateES(selectedClass.date)} · {selectedClass.startTime}–
                  {selectedClass.endTime} · {selectedClass.parallel.id}
                </div>
                <h3 className="text-base font-semibold text-[#111827] mt-0.5">
                  {selectedClass.parallel.subjectName}
                </h3>
                <div className="text-xs text-[#4B5563] mt-0.5">{selectedClass.parallel.room}</div>
              </div>
              <button
                onClick={() => setSelectedClass(null)}
                className="text-[#6B7280] hover:text-[#111827]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const sylCode = selectedClass.parallel.syllabusCode;
                setSelectedClass(null);
                openSyllabusFull(sylCode, false);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] hover:underline"
            >
              <BookOpen className="w-3.5 h-3.5" /> Ver sílabo
            </button>

            <div className="border-t border-[#E5E7EB] pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-[#EEF3F8] border border-[#C6D4E3] text-[#1E3A5F] text-xs font-semibold flex items-center justify-center">
                    {studentUser?.initials || 'MP'}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#111827]">Verificación anónima</div>
                    <div className="text-[11px] text-[#6B7280]">
                      Tu identidad no se muestra al docente
                    </div>
                  </div>
                </div>
              </div>

              {!selectedClass.isPast ? (
                <div className="p-3 rounded bg-[#F9FAFB] border border-[#E5E7EB] text-xs text-[#4B5563]">
                  Esta clase aún no ocurre. Podrás verificarla una vez impartida.
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#374151] mb-1.5">
                      ¿Se impartió la clase?
                    </label>
                    <div className="grid grid-cols-1 gap-1.5">
                      {[
                        { id: 'tema_esperado', label: 'Sí, tema esperado' },
                        { id: 'otro_tema', label: 'Sí, otro tema' },
                        { id: 'no_hubo_clase', label: 'No hubo clase' },
                      ].map((opt) => (
                        <label
                          key={opt.id}
                          className={`flex items-center gap-2 px-3 py-2 rounded-md border text-xs cursor-pointer transition-colors ${
                            verifyStatus === opt.id
                              ? 'border-[#1E3A5F] bg-[#EEF3F8]/60 text-[#1E3A5F] font-medium'
                              : 'border-[#E5E7EB] text-[#374151] hover:bg-[#F9FAFB]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="verifyStatus"
                            checked={verifyStatus === opt.id}
                            onChange={() => setVerifyStatus(opt.id as VerificationStatus)}
                            className="accent-[#1E3A5F]"
                          />
                          {opt.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  {verifyStatus !== 'no_hubo_clase' && (
                    <div>
                      <label className="block text-xs font-medium text-[#374151] mb-1">
                        Tema impartido
                      </label>
                      <select
                        value={verifyTopic}
                        onChange={(e) => setVerifyTopic(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F] bg-white"
                      >
                        {topicOptionsForModal.planned && (
                          <optgroup label="Tema registrado por el docente en esta clase">
                            <option value={topicOptionsForModal.planned}>
                              {topicOptionsForModal.planned}
                            </option>
                          </optgroup>
                        )}
                        <optgroup label="Otros temas del sílabo">
                          {topicOptionsForModal.others.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>
                  )}

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedClass(null)}
                      className="px-3 py-1.5 text-xs font-medium text-[#374151] border border-[#D1D5DB] rounded-md hover:bg-[#F3F4F6]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleSendVerification}
                      className="px-3.5 py-1.5 text-xs font-medium text-white bg-[#1E3A5F] rounded-md hover:bg-[#162C49]"
                    >
                      Enviar verificación
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

