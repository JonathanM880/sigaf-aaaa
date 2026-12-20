import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppState,
  CalendarDayOverride,
  CalendarEvent,
  CourseParallel,
  PlanningRow,
  Role,
  ScheduleBlock,
  StudentVerification,
  Syllabus,
  User,
} from '../types';
import { buildInitialState, SEED_PARALLELS, STORAGE_KEY } from '../data/seedData';
import { calcHours } from '../data/catalogs';
import { formatShortDateES } from '../utils/calendarUtils';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface AppContextValue {
  state: AppState;
  toasts: ToastMessage[];
  notify: (text: string, tone?: ToastMessage['tone']) => void;
  setRole: (role: Role) => void;
  setActiveDocente: (cedula: string) => void;
  setActiveMonth: (monthKey: string) => void;
  resetData: () => void;
  // Calendar
  applyCalendarOverrides: (
    nextOverrides: Record<string, CalendarDayOverride>,
    silent?: boolean
  ) => void;
  addCalendarEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  deleteCalendarEvent: (eventId: string) => void;
  addPersonalNote: (date: string, text: string) => void;
  deletePersonalNote: (noteId: string) => void;
  // Student
  enrollStudentByKey: (key: string) => { ok: boolean; message: string };
  submitVerification: (payload: Omit<StudentVerification, 'id' | 'submittedAt' | 'anonymousToken'>) => void;
  // Planning
  updatePlanningRow: (rowId: string, patch: Partial<PlanningRow>) => void;
  replacePlanningRows: (rows: PlanningRow[]) => void;
  addCustomPlanningRow: (row: PlanningRow) => void;
  deleteCustomPlanningRow: (rowId: string) => void;
  // Full-screen Syllabus navigation
  viewingSyllabus: { code: string; edit: boolean } | null;
  openSyllabusFull: (code: string, edit?: boolean) => void;
  closeSyllabusFull: () => void;
  // Users
  addUser: (user: Omit<User, 'id' | 'initials'>) => void;
  // Carga e Importación
  addScheduleBlock: (block: Omit<ScheduleBlock, 'id'>) => void;
  addScheduleBlocksBulk: (blocks: Omit<ScheduleBlock, 'id'>[]) => void;
  deleteScheduleBlock: (blockId: string) => void;
  addCourseParallel: (parallel: CourseParallel) => void;
  addCourseParallelsBulk: (parallels: CourseParallel[]) => void;
  upsertSyllabus: (syllabus: Syllabus) => void;
  toggleSyllabusLock: (code: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.version !== 4 || !Array.isArray(parsed.users) || !Array.isArray(parsed.syllabi)) {
      return buildInitialState();
    }
    // Ensure DAP1-001 exists even if user had an earlier sigad_fca_v3 snapshot
    if (!parsed.parallels.some((p) => p.careerCode === 'DAP')) {
      const dap = SEED_PARALLELS.find((p) => p.id === 'DAP1-001');
      if (dap) parsed.parallels = [...parsed.parallels, dap];
    }
    return parsed;
  } catch {
    return buildInitialState();
  }
}

function makeInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  // Format in Ecuador is often "Apellidos Nombres", take 1st and 3rd (or 1st and 2nd)
  if (parts.length >= 3) {
    return (parts[2][0] + parts[0][0]).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const WEEK1_DATES: Record<number, string> = {
  1: '2026-10-12',
  2: '2026-10-13',
  3: '2026-10-14',
  4: '2026-10-15',
  5: '2026-10-16',
  6: '2026-10-17',
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [viewingSyllabus, setViewingSyllabus] = useState<{ code: string; edit: boolean } | null>(null);

  const openSyllabusFull = useCallback((code: string, edit = false) => {
    setViewingSyllabus({ code, edit });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const closeSyllabusFull = useCallback(() => {
    setViewingSyllabus(null);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const setRole = useCallback((role: Role) => {
    setViewingSyllabus(null);
    setState((prev) => {
      let activeDocenteCedula = prev.activeDocenteCedula;
      if (role === 'director_area') {
        const dirArea = prev.users.find((u) => u.roles.includes('director_area'));
        if (dirArea) activeDocenteCedula = dirArea.cedula;
      } else if (role === 'docente') {
        const exists = prev.users.some(
          (u) => u.cedula === prev.activeDocenteCedula && u.roles.includes('docente')
        );
        if (!exists) activeDocenteCedula = '1712334455';
      }
      return { ...prev, currentRole: role, activeDocenteCedula };
    });
  }, []);

  const setActiveDocente = useCallback((cedula: string) => {
    setState((prev) => ({ ...prev, activeDocenteCedula: cedula }));
  }, []);

  const setActiveMonth = useCallback((monthKey: string) => {
    setState((prev) => ({ ...prev, activeCalendarMonth: monthKey }));
  }, []);

  const resetData = useCallback(() => {
    setViewingSyllabus(null);
    const fresh = buildInitialState();
    localStorage.removeItem(STORAGE_KEY);
    setState(fresh);
    notify('Datos restablecidos al estado inicial.', 'info');
  }, [notify]);

  const applyCalendarOverrides = useCallback(
    (nextOverrides: Record<string, CalendarDayOverride>, silent = false) => {
      setState((prev) => ({ ...prev, calendarOverrides: nextOverrides }));
      if (!silent) notify('Cambios del calendario guardados.');
    },
    [notify]
  );

  const addCalendarEvent = useCallback(
    (event: Omit<CalendarEvent, 'id'>) => {
      const id = `ev-${Date.now()}`;
      setState((prev) => {
        const nextEvents = [...prev.calendarEvents, { ...event, id }];
        // Also paint days if type matches
        const nextOverrides = { ...prev.calendarOverrides };
        const start = event.startDate <= event.endDate ? event.startDate : event.endDate;
        const end = event.startDate <= event.endDate ? event.endDate : event.startDate;
        if (event.type !== 'institucional') {
          let cursor = new Date(`${start}T12:00:00`);
          const endD = new Date(`${end}T12:00:00`);
          let guard = 0;
          while (cursor <= endD && guard < 180) {
            const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(
              cursor.getDate()
            ).padStart(2, '0')}`;
            if (event.type === 'evaluacion' && nextOverrides[iso]?.type === 'feriado') {
              nextOverrides[iso] = {
                ...nextOverrides[iso],
                hasEvaluation: true,
                evaluationLabel: event.title,
              };
            } else {
              nextOverrides[iso] = {
                date: iso,
                type: event.type,
                label: event.title,
              };
            }
            cursor.setDate(cursor.getDate() + 1);
            guard++;
          }
        }
        return { ...prev, calendarEvents: nextEvents, calendarOverrides: nextOverrides };
      });
      notify('Evento añadido al calendario.');
    },
    [notify]
  );

  const deleteCalendarEvent = useCallback(
    (eventId: string) => {
      setState((prev) => ({
        ...prev,
        calendarEvents: prev.calendarEvents.filter((e) => e.id !== eventId),
      }));
      notify('Evento eliminado.', 'info');
    },
    [notify]
  );

  const addPersonalNote = useCallback(
    (date: string, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        personalNotes: [
          ...prev.personalNotes,
          { id: `note-${Date.now()}`, date, role: prev.currentRole, text: trimmed },
        ],
      }));
      notify('Nota personal guardada.');
    },
    [notify]
  );

  const deletePersonalNote = useCallback((noteId: string) => {
    setState((prev) => ({
      ...prev,
      personalNotes: prev.personalNotes.filter((n) => n.id !== noteId),
    }));
  }, []);

  const enrollStudentByKey = useCallback(
    (rawKey: string) => {
      const key = rawKey.trim().toUpperCase();
      if (!key) return { ok: false, message: 'Ingresa una clave de matrícula.' };
      const match = state.parallels.find((p) => p.enrollmentKey.toUpperCase() === key);
      if (!match) {
        return { ok: false, message: `No se encontró un curso con la clave "${key}".` };
      }
      if (state.studentEnrolledParallels.includes(match.id)) {
        return { ok: false, message: `Ya estás matriculado en ${match.subjectName} (${match.id}).` };
      }
      setState((prev) => ({
        ...prev,
        studentEnrolledParallels: [...prev.studentEnrolledParallels, match.id],
      }));
      notify(`Matriculado en ${match.subjectName} (${match.id}).`);
      return { ok: true, message: `Matriculado en ${match.subjectName} (${match.id}).` };
    },
    [state.parallels, state.studentEnrolledParallels, notify]
  );

  const submitVerification = useCallback(
    (payload: Omit<StudentVerification, 'id' | 'submittedAt' | 'anonymousToken'>) => {
      const anonHash = `anon-${Math.random().toString(36).slice(2, 7)}`;
      setState((prev) => {
        // Replace existing verification for same class session if student resubmits
        const filtered = prev.verifications.filter(
          (v) =>
            !(
              v.parallelId === payload.parallelId &&
              v.date === payload.date &&
              v.startTime === payload.startTime
            )
        );
        return {
          ...prev,
          verifications: [
            ...filtered,
            {
              ...payload,
              id: `ver-${Date.now()}`,
              submittedAt: new Date().toISOString(),
              anonymousToken: anonHash,
            },
          ],
        };
      });
      notify('Verificación anónima registrada.');
    },
    [notify]
  );

  const updatePlanningRow = useCallback((rowId: string, patch: Partial<PlanningRow>) => {
    setState((prev) => ({
      ...prev,
      planningRows: prev.planningRows.map((row) => {
        if (row.id !== rowId) return row;
        return { ...row, ...patch };
      }),
    }));
  }, []);

  const replacePlanningRows = useCallback(
    (updatedRows: PlanningRow[]) => {
      setState((prev) => {
        const map = new Map(updatedRows.map((r) => [r.id, r]));
        const nextRows = prev.planningRows.map((r) => map.get(r.id) || r);
        // Also add any newly created rows present in updatedRows
        updatedRows.forEach((r) => {
          if (!prev.planningRows.some((p) => p.id === r.id)) {
            nextRows.push(r);
          }
        });
        return {
          ...prev,
          planningRows: nextRows.sort((a, b) =>
            a.date !== b.date ? a.date.localeCompare(b.date) : a.startTime.localeCompare(b.startTime)
          ),
        };
      });
      notify('Guardado correctamente.');
    },
    [notify]
  );

  const addCustomPlanningRow = useCallback((row: PlanningRow) => {
    setState((prev) => ({
      ...prev,
      planningRows: [...prev.planningRows, row].sort((a, b) =>
        a.date !== b.date ? a.date.localeCompare(b.date) : a.startTime.localeCompare(b.startTime)
      ),
    }));
  }, []);

  const deleteCustomPlanningRow = useCallback((rowId: string) => {
    setState((prev) => ({
      ...prev,
      planningRows: prev.planningRows.filter((r) => r.id !== rowId),
    }));
  }, []);

  const addUser = useCallback(
    (userInput: Omit<User, 'id' | 'initials'>) => {
      const weeklyHours =
        userInput.dedication === 'TC'
          ? 40
          : userInput.dedication === 'MT'
          ? 20
          : userInput.dedication === 'TP'
          ? 12
          : userInput.weeklyHours;
      const periodRequiredHours =
        userInput.dedication === 'TC'
          ? 600
          : userInput.dedication === 'MT'
          ? 300
          : userInput.dedication === 'TP'
          ? 192
          : userInput.periodRequiredHours;

      const newUser: User = {
        ...userInput,
        id: `u-${Date.now()}`,
        initials: makeInitials(userInput.fullName),
        weeklyHours,
        periodRequiredHours,
      };
      setState((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
      }));
      notify(`Usuario ${newUser.fullName} creado.`);
    },
    [notify]
  );

  const createPlanningRowForBlock = (
    block: ScheduleBlock,
    parallels: CourseParallel[],
    syllabi: Syllabus[]
  ): PlanningRow => {
    const date = WEEK1_DATES[block.dayOfWeek] || '2026-10-12';
    const isCourse = block.activityCode === '1.1' || block.activityCode === '1.5';
    const parallel = isCourse && block.parallelId ? parallels.find((p) => p.id === block.parallelId) : undefined;
    const syllabus = parallel ? syllabi.find((s) => s.code === parallel.syllabusCode) : undefined;
    const weekContent = syllabus?.weekMap.find((w) => w.week === 1);
    return {
      id: `pr-${block.id}-w1`,
      docenteCedula: block.docenteCedula,
      date,
      dayLabel: formatShortDateES(date),
      weekNumber: 1,
      startTime: block.startTime,
      endTime: block.endTime,
      hours: calcHours(block.startTime, block.endTime),
      componentCode: block.componentCode,
      activityCode: block.activityCode,
      careerCode: parallel ? parallel.careerCode : '',
      modality: parallel ? parallel.modality : '',
      syllabusCode: syllabus ? syllabus.code : '',
      subjectName: parallel ? parallel.subjectName : '',
      parallelId: parallel ? parallel.id : '',
      suggestedUnits: weekContent ? [weekContent.unitNumber] : [],
      selectedUnits: weekContent ? [weekContent.unitNumber] : [],
      unitAdjusted: false,
      topics: weekContent ? [weekContent.topic] : [],
      weeklyContent: weekContent ? weekContent.subtopics.slice(0, 2) : [],
      learningOutcome: weekContent ? weekContent.learningOutcome : '',
      teachingMethods: [],
      softSkills: [],
      didacticTechniques: [],
      observations: '',
      evidenceUrl: '',
    };
  };

  const addScheduleBlock = useCallback(
    (blockInput: Omit<ScheduleBlock, 'id'>) => {
      const block: ScheduleBlock = { ...blockInput, id: `sb-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` };
      setState((prev) => {
        const newRow = createPlanningRowForBlock(block, prev.parallels, prev.syllabi);
        return {
          ...prev,
          scheduleBlocks: [...prev.scheduleBlocks, block],
          planningRows: [...prev.planningRows, newRow].sort((a, b) =>
            a.date !== b.date ? a.date.localeCompare(b.date) : a.startTime.localeCompare(b.startTime)
          ),
        };
      });
      notify('Bloque de horario agregado.');
    },
    [notify]
  );

  const addScheduleBlocksBulk = useCallback(
    (blocksInput: Omit<ScheduleBlock, 'id'>[]) => {
      setState((prev) => {
        const newBlocks: ScheduleBlock[] = blocksInput.map((b, i) => ({
          ...b,
          id: `sb-imp-${Date.now()}-${i}`,
        }));
        const newRows = newBlocks.map((b) =>
          createPlanningRowForBlock(b, prev.parallels, prev.syllabi)
        );
        return {
          ...prev,
          scheduleBlocks: [...prev.scheduleBlocks, ...newBlocks],
          planningRows: [...prev.planningRows, ...newRows],
        };
      });
      notify(`${blocksInput.length} bloques importados al horario.`);
    },
    [notify]
  );

  const deleteScheduleBlock = useCallback(
    (blockId: string) => {
      setState((prev) => ({
        ...prev,
        scheduleBlocks: prev.scheduleBlocks.filter((b) => b.id !== blockId),
        planningRows: prev.planningRows.filter((r) => !r.id.startsWith(`pr-${blockId}-`)),
      }));
      notify('Bloque eliminado.', 'info');
    },
    [notify]
  );

  const addCourseParallel = useCallback(
    (parallel: CourseParallel) => {
      setState((prev) => ({
        ...prev,
        parallels: [...prev.parallels.filter((p) => p.id !== parallel.id), parallel],
      }));
      notify(`Paralelo ${parallel.id} guardado.`);
    },
    [notify]
  );

  const addCourseParallelsBulk = useCallback(
    (parallels: CourseParallel[]) => {
      setState((prev) => {
        const map = new Map(prev.parallels.map((p) => [p.id, p]));
        parallels.forEach((p) => map.set(p.id, p));
        return { ...prev, parallels: Array.from(map.values()) };
      });
      notify(`${parallels.length} paralelos importados.`);
    },
    [notify]
  );

  const upsertSyllabus = useCallback(
    (syllabus: Syllabus) => {
      setState((prev) => {
        const exists = prev.syllabi.some((s) => s.code === syllabus.code);
        return {
          ...prev,
          syllabi: exists
            ? prev.syllabi.map((s) => (s.code === syllabus.code ? syllabus : s))
            : [...prev.syllabi, syllabus],
        };
      });
      notify(`Sílabo ${syllabus.code} guardado.`);
    },
    [notify]
  );

  const toggleSyllabusLock = useCallback(
    (code: string) => {
      setState((prev) => {
        const target = prev.syllabi.find((s) => s.code === code);
        const nextLocked = target ? !target.locked : false;
        notify(
          nextLocked
            ? `Sílabo ${code} bloqueado (clases iniciadas).`
            : `Sílabo ${code} habilitado para edición.`,
          'info'
        );
        return {
          ...prev,
          syllabi: prev.syllabi.map((s) => (s.code === code ? { ...s, locked: !s.locked } : s)),
        };
      });
    },
    [notify]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        toasts,
        notify,
        setRole,
        setActiveDocente,
        setActiveMonth,
        resetData,
        applyCalendarOverrides,
        addCalendarEvent,
        deleteCalendarEvent,
        addPersonalNote,
        deletePersonalNote,
        enrollStudentByKey,
        submitVerification,
        updatePlanningRow,
        replacePlanningRows,
        addCustomPlanningRow,
        deleteCustomPlanningRow,
        viewingSyllabus,
        openSyllabusFull,
        closeSyllabusFull,
        addUser,
        addScheduleBlock,
        addScheduleBlocksBulk,
        deleteScheduleBlock,
        addCourseParallel,
        addCourseParallelsBulk,
        upsertSyllabus,
        toggleSyllabusLock,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

