import React, { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  FileSpreadsheet,
  Upload,
  Plus,
  Trash2,
  X,
  ArrowLeft,
  Search,
  CheckCircle2,
  BookOpen,
  CalendarClock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ACTIVITIES,
  COMPONENTS,
  DAY_NAMES,
  TIME_SLOTS,
  activityRequiresCourse,
  getActivitiesByComponent,
} from '../data/catalogs';
import { CareerCode, CourseParallel, Modality, ScheduleBlock, Syllabus } from '../types';

type ImportSection = 'docentes' | 'cursos' | 'silabos';

interface PreviewSheet {
  fileName: string;
  headers: string[];
  rows: Record<string, string>[];
}

const EXPECTED_COLUMNS: Record<ImportSection, { title: string; cols: string[] }> = {
  docentes: {
    title: 'Importar Horarios de Docentes',
    cols: ['cedula', 'dia (1–6)', 'inicio (07:00)', 'fin (09:00)', 'componente', 'actividad', 'paralelo', 'aula'],
  },
  cursos: {
    title: 'Importar Horarios de Cursos / Clases',
    cols: ['carrera', 'semestre', 'codigo', 'asignatura', 'paralelo', 'clave', 'docente', 'aula'],
  },
  silabos: {
    title: 'Importar Sílabos',
    cols: ['codigo', 'asignatura', 'carrera', 'semestre', 'horas', 'objetivo'],
  },
};

export const ImportView: React.FC = () => {
  const {
    state,
    notify,
    addScheduleBlock,
    addScheduleBlocksBulk,
    deleteScheduleBlock,
    addCourseParallel,
    addCourseParallelsBulk,
    upsertSyllabus,
    openSyllabusFull,
  } = useApp();

  // Which registry table is expanded (null = show 3 cards!)
  const [viewingRecords, setViewingRecords] = useState<ImportSection | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKey, setFilterKey] = useState('ALL');

  // Import modal state
  const [importModalSection, setImportModalSection] = useState<ImportSection | null>(null);
  const [preview, setPreview] = useState<PreviewSheet | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const docentes = useMemo(
    () => state.users.filter((u) => u.roles.includes('docente')),
    [state.users]
  );

  // Manual creation modals
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [blockForm, setBlockForm] = useState({
    docenteCedula: docentes[0]?.cedula || '1712334455',
    dayOfWeek: 1 as 1 | 2 | 3 | 4 | 5 | 6,
    startTime: '07:00',
    endTime: '09:00',
    componentCode: '1',
    activityCode: '1.1',
    parallelId: 'AE7-001',
    room: 'Aula A-301',
  });

  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseForm, setCourseForm] = useState({
    careerCode: 'AE' as CareerCode,
    semester: 2,
    syllabusCode: 'DEP02CON01',
    subjectName: 'Contabilidad de Costos',
    parallel: 'AE2-003',
    enrollmentKey: 'AE2-CC3-26',
    docenteCedula: docentes[0]?.cedula || '1712334455',
    room: 'Aula A-206',
    modality: 'Presencial' as Modality,
  });

  const [showSyllabusForm, setShowSyllabusForm] = useState(false);
  const [syllabusForm, setSyllabusForm] = useState({
    code: '',
    subjectName: '',
    careerCode: 'AE' as CareerCode,
    semester: 1,
    credits: 3,
    hoursTotal: 144,
    generalObjective: '',
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await file.arrayBuffer();
      const wb = XLSX.read(data, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
      const headers = json.length > 0 ? Object.keys(json[0]) : [];
      const rows = json.slice(0, 20).map((r) => {
        const out: Record<string, string> = {};
        headers.forEach((h) => {
          out[h] = String(r[h] ?? '');
        });
        return out;
      });
      setPreview({ fileName: file.name, headers, rows });
    } catch {
      notify('No se pudo leer el archivo. Usa .xlsx o .csv válido.', 'warning');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleConfirmImport = () => {
    if (!preview || !importModalSection) return;
    if (importModalSection === 'docentes') {
      const parsed: Omit<ScheduleBlock, 'id'>[] = preview.rows.map((r) => {
        const cedula = r.cedula || r.Cedula || r.CC || docentes[0]?.cedula || '1712334455';
        const day = Math.min(6, Math.max(1, Number(r.dia || r.Dia || 1))) as 1 | 2 | 3 | 4 | 5 | 6;
        const startTime = r.inicio || r.Inicio || '08:00';
        const endTime = r.fin || r.Fin || '10:00';
        const componentCode = String(r.componente || r.Componente || '1').trim().charAt(0) || '1';
        const activityCode = String(r.actividad || r.Actividad || '1.1').trim();
        const parallelId = r.paralelo || r.Paralelo || undefined;
        return {
          docenteCedula: cedula,
          dayOfWeek: day,
          startTime,
          endTime,
          componentCode,
          activityCode,
          parallelId: activityRequiresCourse(activityCode) ? parallelId : undefined,
          room: r.aula || r.Aula || '',
        };
      });
      if (parsed.length > 0) addScheduleBlocksBulk(parsed);
    } else if (importModalSection === 'cursos') {
      const parsed: CourseParallel[] = preview.rows.map((r, i) => {
        const careerCode = ((r.carrera || r.Carrera || 'AE').toUpperCase() as CareerCode);
        const parallel = r.paralelo || r.Paralelo || `${careerCode}-IMP${i + 1}`;
        return {
          id: parallel,
          careerCode,
          semester: Number(r.semestre || r.Semestre || 1),
          syllabusCode: r.codigo || r.Codigo || `IMP${i + 1}`,
          subjectName: r.asignatura || r.Asignatura || 'Asignatura importada',
          parallel,
          enrollmentKey: r.clave || r.Clave || `${parallel}-26`,
          docenteCedula: r.docente || r.Docente || docentes[0]?.cedula || '1712334455',
          room: r.aula || r.Aula || 'Aula por asignar',
          studentCount: Number(r.estudiantes || 30),
          modality: careerCode.startsWith('D') ? 'Distancia' : 'Presencial',
        };
      });
      if (parsed.length > 0) addCourseParallelsBulk(parsed);
    } else {
      preview.rows.forEach((r, i) => {
        const code = (r.codigo || r.Codigo || `SIL-IMP-${i + 1}`).trim().toUpperCase();
        const name = (r.asignatura || r.Asignatura || `Sílabo ${code}`).trim();
        const sem = Number(r.semestre || r.Semestre || 1);
        const career = ((r.carrera || r.Carrera || 'AE').toUpperCase() as CareerCode);
        upsertSyllabus({
          code,
          subjectName: name,
          careerCodes: [career],
          semester: sem,
          credits: 3,
          hoursTotal: Number(r.horas || 144),
          locked: false,
          generalObjective: r.objetivo || `Objetivo general de ${name}.`,
          prerequisites: 'Ninguno',
          corequisites: 'Ninguno',
          units: [1, 2, 3, 4].map((u) => ({
            number: u,
            title: `Unidad ${u} de ${name}`,
            weeks: [(u - 1) * 4 + 1, (u - 1) * 4 + 2, (u - 1) * 4 + 3, (u - 1) * 4 + 4],
            learningOutcome: `Resultado de aprendizaje de la Unidad ${u}.`,
            topics: [{ code: `${u}.1`, title: `Tema principal ${u}.1`, subtopics: [`${u}.1.1 Subtema base`] }],
          })),
          weekMap: Array.from({ length: 16 }, (_, idx) => ({
            week: idx + 1,
            unitNumber: Math.floor(idx / 4) + 1,
            topic: `Tema ${Math.floor(idx / 4) + 1}.1`,
            subtopics: [`Contenido semana ${idx + 1}`],
            learningOutcome: `Resultado esperado semana ${idx + 1}.`,
            hoursDocencia: 2,
            hoursPractica: 2,
            hoursAutonomo: 4,
          })),
          evaluation: [
            { component: 'Evaluación formativa — Individual', percent: 35, weightPoints: 7, detail: 'Talleres individuales.' },
            { component: 'Evaluación formativa — Grupal', percent: 25, weightPoints: 5, detail: 'Trabajo colaborativo.' },
            { component: 'Evaluación sumativa final 1', percent: 10, weightPoints: 2, detail: 'Unidades 1 y 2.' },
            { component: 'Evaluación sumativa final 2', percent: 30, weightPoints: 6, detail: 'Examen integrador.' },
          ],
          bibliography: { basic: ['Bibliografía base institucional UCE.'], complementary: [] },
        });
      });
    }
    setPreview(null);
    setImportModalSection(null);
  };

  const handleAddBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (blockForm.endTime <= blockForm.startTime) {
      notify('La hora de fin debe ser posterior a la hora de inicio.', 'warning');
      return;
    }
    addScheduleBlock({
      docenteCedula: blockForm.docenteCedula,
      dayOfWeek: blockForm.dayOfWeek,
      startTime: blockForm.startTime,
      endTime: blockForm.endTime,
      componentCode: blockForm.componentCode,
      activityCode: blockForm.activityCode,
      parallelId: activityRequiresCourse(blockForm.activityCode) ? blockForm.parallelId : undefined,
      room: blockForm.room,
    });
    setShowBlockForm(false);
  };

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.parallel.trim() || !courseForm.subjectName.trim()) return;
    addCourseParallel({
      id: courseForm.parallel.trim().toUpperCase(),
      careerCode: courseForm.careerCode,
      semester: courseForm.semester,
      syllabusCode: courseForm.syllabusCode.trim().toUpperCase(),
      subjectName: courseForm.subjectName.trim(),
      parallel: courseForm.parallel.trim().toUpperCase(),
      enrollmentKey: courseForm.enrollmentKey.trim().toUpperCase(),
      docenteCedula: courseForm.docenteCedula,
      room: courseForm.room.trim() || 'Por asignar',
      studentCount: 30,
      modality: courseForm.careerCode.startsWith('D') ? 'Distancia' : 'Presencial',
    });
    setShowCourseForm(false);
  };

  const handleAddSyllabusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!syllabusForm.code.trim() || !syllabusForm.subjectName.trim()) return;
    const code = syllabusForm.code.trim().toUpperCase();
    const name = syllabusForm.subjectName.trim();
    const newSyl: Syllabus = {
      code,
      subjectName: name,
      careerCodes: [syllabusForm.careerCode],
      semester: syllabusForm.semester,
      credits: syllabusForm.credits,
      hoursTotal: syllabusForm.hoursTotal,
      locked: false,
      generalObjective: syllabusForm.generalObjective.trim() || `Objetivo general de ${name}.`,
      prerequisites: 'Ninguno',
      corequisites: 'Ninguno',
      units: [1, 2, 3, 4].map((u) => ({
        number: u,
        title: `Unidad ${u}: Contenidos de ${name}`,
        weeks: [(u - 1) * 4 + 1, (u - 1) * 4 + 2, (u - 1) * 4 + 3, (u - 1) * 4 + 4],
        learningOutcome: `Aplica los conceptos de la Unidad ${u} de ${name}.`,
        topics: [{ code: `${u}.1`, title: `Tema principal ${u}.1`, subtopics: [`${u}.1.1 Fundamentos`, `${u}.1.2 Aplicación práctica`] }],
      })),
      weekMap: Array.from({ length: 16 }, (_, idx) => {
        const u = Math.floor(idx / 4) + 1;
        return {
          week: idx + 1,
          unitNumber: u,
          topic: `${u}.1 Tema principal ${u}.1`,
          subtopics: [`${u}.1.1 Fundamentos`, `${u}.1.2 Aplicación práctica`],
          learningOutcome: `Aplica los conceptos de la Unidad ${u} de ${name}.`,
          hoursDocencia: 2,
          hoursPractica: 2,
          hoursAutonomo: 4,
        };
      }),
      evaluation: [
        { component: 'Evaluación formativa — Individual', percent: 35, weightPoints: 7, detail: 'Talleres individuales.' },
        { component: 'Evaluación formativa — Grupal', percent: 25, weightPoints: 5, detail: 'Trabajo colaborativo.' },
        { component: 'Evaluación sumativa final 1', percent: 10, weightPoints: 2, detail: 'Unidades 1 y 2.' },
        { component: 'Evaluación sumativa final 2', percent: 30, weightPoints: 6, detail: 'Examen integrador.' },
      ],
      bibliography: { basic: ['Bibliografía oficial UCE.'], complementary: [] },
    };
    upsertSyllabus(newSyl);
    setShowSyllabusForm(false);
    setSyllabusForm({
      code: '',
      subjectName: '',
      careerCode: 'AE',
      semester: 1,
      credits: 3,
      hoursTotal: 144,
      generalObjective: '',
    });
  };

  // Filtered records for drill-down view
  const filteredBlocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.scheduleBlocks.filter((b) => {
      if (filterKey !== 'ALL' && b.docenteCedula !== filterKey) return false;
      if (!q) return true;
      const doc = state.users.find((u) => u.cedula === b.docenteCedula);
      return (
        b.docenteCedula.includes(q) ||
        (doc?.fullName.toLowerCase().includes(q) ?? false) ||
        (b.parallelId?.toLowerCase().includes(q) ?? false) ||
        b.activityCode.toLowerCase().includes(q)
      );
    });
  }, [state.scheduleBlocks, state.users, searchQuery, filterKey]);

  const filteredParallels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.parallels.filter((p) => {
      if (filterKey !== 'ALL' && p.careerCode !== filterKey) return false;
      if (!q) return true;
      return (
        p.parallel.toLowerCase().includes(q) ||
        p.subjectName.toLowerCase().includes(q) ||
        p.syllabusCode.toLowerCase().includes(q) ||
        p.enrollmentKey.toLowerCase().includes(q)
      );
    });
  }, [state.parallels, searchQuery, filterKey]);

  const filteredSyllabi = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.syllabi.filter((s) => {
      if (filterKey !== 'ALL' && !s.careerCodes.includes(filterKey as CareerCode)) return false;
      if (!q) return true;
      return s.code.toLowerCase().includes(q) || s.subjectName.toLowerCase().includes(q);
    });
  }, [state.syllabi, searchQuery, filterKey]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={handleFileChange}
        className="hidden"
      />

      {!viewingRecords ? (
        /* Main Clean 3-Card Grid Launcher (NO 36-row table on entry!) */
        <>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Carga e Importación
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Importa plantillas Excel o registra manualmente horarios docentes, cursos y sílabos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1: Horarios de Docentes */}
            <div className="card-surface p-6 flex flex-col justify-between gap-6 hover:border-slate-300 transition-colors">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Importar Horarios de Docentes
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">.xlsx / .csv · Bloques semanales por cédula</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setImportModalSection('docentes');
                  }}
                  className="btn-primary w-full h-9"
                >
                  <Upload className="w-3.5 h-3.5" /> Importar archivo
                </button>
                <button
                  type="button"
                  onClick={() => setShowBlockForm(true)}
                  className="btn-secondary w-full h-9"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar bloque
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterKey('ALL');
                    setViewingRecords('docentes');
                  }}
                  className="w-full text-center text-xs font-medium text-[#1E3A5F] hover:underline pt-1"
                >
                  Ver registros ({state.scheduleBlocks.length})
                </button>
              </div>
            </div>

            {/* Card 2: Horarios de Cursos / Clases */}
            <div className="card-surface p-6 flex flex-col justify-between gap-6 hover:border-slate-300 transition-colors">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-[#EEF3F8] border border-[#C6D4E3] flex items-center justify-center text-[#1E3A5F]">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Importar Horarios de Cursos / Clases
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">.xlsx / .csv · Paralelos, aulas y claves</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setImportModalSection('cursos');
                  }}
                  className="btn-primary w-full h-9"
                >
                  <Upload className="w-3.5 h-3.5" /> Importar archivo
                </button>
                <button
                  type="button"
                  onClick={() => setShowCourseForm(true)}
                  className="btn-secondary w-full h-9"
                >
                  <Plus className="w-3.5 h-3.5" /> Crear curso / paralelo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterKey('ALL');
                    setViewingRecords('cursos');
                  }}
                  className="w-full text-center text-xs font-medium text-[#1E3A5F] hover:underline pt-1"
                >
                  Ver registros ({state.parallels.length})
                </button>
              </div>
            </div>

            {/* Card 3: Sílabos */}
            <div className="card-surface p-6 flex flex-col justify-between gap-6 hover:border-slate-300 transition-colors">
              <div className="space-y-3">
                <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-800">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Importar Sílabos</h2>
                  <p className="text-xs text-slate-500 mt-1">.xlsx / .csv · Mallas y contenido por semana</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPreview(null);
                    setImportModalSection('silabos');
                  }}
                  className="btn-primary w-full h-9"
                >
                  <Upload className="w-3.5 h-3.5" /> Importar archivo
                </button>
                <button
                  type="button"
                  onClick={() => setShowSyllabusForm(true)}
                  className="btn-secondary w-full h-9"
                >
                  <Plus className="w-3.5 h-3.5" /> Nuevo sílabo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterKey('ALL');
                    setViewingRecords('silabos');
                  }}
                  className="w-full text-center text-xs font-medium text-[#1E3A5F] hover:underline pt-1"
                >
                  Ver registros ({state.syllabi.length})
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Drill-down Registry View with Search & Filter */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => setViewingRecords(null)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#1E3A5F] mb-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Volver a Carga e Importación
              </button>
              <h1 className="text-xl font-semibold text-slate-900">
                {viewingRecords === 'docentes'
                  ? `Registros — Horarios de docentes (${filteredBlocks.length})`
                  : viewingRecords === 'cursos'
                  ? `Registros — Cursos y paralelos (${filteredParallels.length})`
                  : `Registros — Sílabos (${filteredSyllabi.length})`}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setImportModalSection(viewingRecords);
                }}
                className="btn-secondary h-9"
              >
                <Upload className="w-3.5 h-3.5 text-[#1E3A5F]" /> Importar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (viewingRecords === 'docentes') setShowBlockForm(true);
                  else if (viewingRecords === 'cursos') setShowCourseForm(true);
                  else setShowSyllabusForm(true);
                }}
                className="btn-primary h-9"
              >
                <Plus className="w-3.5 h-3.5" />
                {viewingRecords === 'docentes'
                  ? 'Agregar bloque'
                  : viewingRecords === 'cursos'
                  ? 'Crear paralelo'
                  : 'Nuevo sílabo'}
              </button>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar..."
                className="w-full h-9 pl-9 pr-3 text-xs bg-white border border-slate-200 rounded-lg shadow-sm"
              />
            </div>

            <select
              value={filterKey}
              onChange={(e) => setFilterKey(e.target.value)}
              className="h-9 pl-3 pr-8 text-xs bg-white border border-slate-200 rounded-lg shadow-sm font-medium text-slate-700"
            >
              {viewingRecords === 'docentes' ? (
                <>
                  <option value="ALL">Todos los docentes</option>
                  {docentes.map((d) => (
                    <option key={d.cedula} value={d.cedula}>
                      {d.fullName}
                    </option>
                  ))}
                </>
              ) : (
                <>
                  <option value="ALL">Todas las carreras</option>
                  {state.careers.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name} ({c.modality})
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto table-scroll">
              {viewingRecords === 'docentes' && (
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-left">
                    <tr>
                      <th className="px-4 py-3 whitespace-nowrap">Docente (C.C.)</th>
                      <th className="px-4 py-3 whitespace-nowrap">Día</th>
                      <th className="px-4 py-3 whitespace-nowrap">Horario</th>
                      <th className="px-4 py-3 whitespace-nowrap">Componente</th>
                      <th className="px-4 py-3 whitespace-nowrap">Actividad</th>
                      <th className="px-4 py-3 whitespace-nowrap">Paralelo</th>
                      <th className="px-4 py-3 whitespace-nowrap">Aula</th>
                      <th className="px-4 py-3 w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredBlocks.map((b) => {
                      const doc = state.users.find((u) => u.cedula === b.docenteCedula);
                      const comp = COMPONENTS.find((c) => c.code === b.componentCode);
                      const act = ACTIVITIES.find((a) => a.code === b.activityCode);
                      return (
                        <tr key={b.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="font-medium text-slate-900">
                              {doc?.fullName || b.docenteCedula}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {b.docenteCedula}
                            </div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {DAY_NAMES[b.dayOfWeek]}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap font-mono font-medium text-slate-900">
                            {b.startTime}–{b.endTime}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {comp?.shortLabel || b.componentCode}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {act?.label || b.activityCode}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap font-mono text-[#1E3A5F] font-medium">
                            {b.parallelId || '—'}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                            {b.room || '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => deleteScheduleBlock(b.id)}
                              className="p-1 text-slate-400 hover:text-red-600"
                              title="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {viewingRecords === 'cursos' && (
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-left">
                    <tr>
                      <th className="px-4 py-3 whitespace-nowrap">Paralelo</th>
                      <th className="px-4 py-3 whitespace-nowrap">Carrera</th>
                      <th className="px-4 py-3 whitespace-nowrap">Sem.</th>
                      <th className="px-4 py-3 whitespace-nowrap">Asignatura</th>
                      <th className="px-4 py-3 whitespace-nowrap">Sílabo</th>
                      <th className="px-4 py-3 whitespace-nowrap">Docente</th>
                      <th className="px-4 py-3 whitespace-nowrap">Aula</th>
                      <th className="px-4 py-3 whitespace-nowrap">Clave matrícula</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredParallels.map((p) => {
                      const doc = state.users.find((u) => u.cedula === p.docenteCedula);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 font-mono font-semibold text-[#1E3A5F] whitespace-nowrap">
                            {p.parallel}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {p.careerCode} · {p.modality}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                            {p.semester}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                            {p.subjectName}
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">
                            {p.syllabusCode}
                          </td>
                          <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                            {doc?.fullName || p.docenteCedula}
                          </td>
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{p.room}</td>
                          <td className="px-4 py-3 font-mono text-slate-900 whitespace-nowrap">
                            {p.enrollmentKey}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}

              {viewingRecords === 'silabos' && (
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold text-left">
                    <tr>
                      <th className="px-4 py-3 whitespace-nowrap">Código</th>
                      <th className="px-4 py-3 whitespace-nowrap">Asignatura</th>
                      <th className="px-4 py-3 whitespace-nowrap">Carreras</th>
                      <th className="px-4 py-3 whitespace-nowrap">Sem.</th>
                      <th className="px-4 py-3 whitespace-nowrap">Horas</th>
                      <th className="px-4 py-3 whitespace-nowrap">Estado</th>
                      <th className="px-4 py-3 text-right"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredSyllabi.map((s) => (
                      <tr key={s.code} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-mono font-semibold text-[#1E3A5F] whitespace-nowrap">
                          {s.code}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                          {s.subjectName}
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                          {s.careerCodes.join(', ')}
                        </td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{s.semester}</td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                          {s.hoursTotal} h
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                          {s.locked ? 'Bloqueado' : 'Editable'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openSyllabusFull(s.code, false)}
                            className="text-xs font-medium text-[#1E3A5F] hover:underline"
                          >
                            Ver sílabo
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Importar Excel con vista previa de columnas esperadas */}
      {importModalSection && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4"
          onClick={() => setImportModalSection(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {EXPECTED_COLUMNS[importModalSection].title}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Columnas esperadas en la primera fila de tu archivo .xlsx o .csv:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportModalSection(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 p-3 rounded-lg bg-slate-50 border border-slate-200">
              {EXPECTED_COLUMNS[importModalSection].cols.map((c) => (
                <span
                  key={c}
                  className="px-2 py-1 rounded bg-white border border-slate-200 font-mono text-[11px] text-slate-700"
                >
                  {c}
                </span>
              ))}
            </div>

            {!preview ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center space-y-3 bg-slate-50/50">
                <FileSpreadsheet className="w-8 h-8 text-[#1E3A5F] mx-auto opacity-80" />
                <div className="text-sm font-medium text-slate-800">
                  Selecciona un archivo Excel o CSV
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary"
                >
                  <Upload className="w-3.5 h-3.5" /> Elegir archivo (.xlsx / .csv)
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                  <span>
                    Archivo: <strong>{preview.fileName}</strong> ({preview.rows.length} filas detectadas)
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[#1E3A5F] hover:underline"
                  >
                    Cambiar archivo
                  </button>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-56">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        {preview.headers.map((h) => (
                          <th key={h} className="px-3 py-2 text-left font-semibold text-slate-600 whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {preview.rows.slice(0, 6).map((r, i) => (
                        <tr key={i}>
                          {preview.headers.map((h) => (
                            <td key={h} className="px-3 py-1.5 text-slate-800 whitespace-nowrap">
                              {r[h]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setImportModalSection(null);
                }}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!preview}
                onClick={handleConfirmImport}
                className="btn-primary"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirmar importación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Agregar bloque */}
      {showBlockForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4">
          <form
            onSubmit={handleAddBlockSubmit}
            className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Agregar bloque de horario</h3>
              <button type="button" onClick={() => setShowBlockForm(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Docente (por cédula)</label>
                <select
                  value={blockForm.docenteCedula}
                  onChange={(e) => setBlockForm({ ...blockForm, docenteCedula: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {docentes.map((d) => (
                    <option key={d.cedula} value={d.cedula}>
                      {d.cedula} — {d.fullName} ({d.dedication || 'Docente'})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Día</label>
                <select
                  value={blockForm.dayOfWeek}
                  onChange={(e) =>
                    setBlockForm({ ...blockForm, dayOfWeek: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 })
                  }
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {[1, 2, 3, 4, 5, 6].map((d) => (
                    <option key={d} value={d}>{DAY_NAMES[d]}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Inicio</label>
                  <select
                    value={blockForm.startTime}
                    onChange={(e) => setBlockForm({ ...blockForm, startTime: e.target.value })}
                    className="w-full h-9 px-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {TIME_SLOTS.slice(0, -1).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Fin</label>
                  <select
                    value={blockForm.endTime}
                    onChange={(e) => setBlockForm({ ...blockForm, endTime: e.target.value })}
                    className="w-full h-9 px-2 border border-slate-200 rounded-lg bg-white"
                  >
                    {TIME_SLOTS.slice(1).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Componente</label>
                <select
                  value={blockForm.componentCode}
                  onChange={(e) => {
                    const comp = e.target.value;
                    setBlockForm({
                      ...blockForm,
                      componentCode: comp,
                      activityCode: getActivitiesByComponent(comp)[0]?.code || '1.1',
                    });
                  }}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {COMPONENTS.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Actividad</label>
                <select
                  value={blockForm.activityCode}
                  onChange={(e) => setBlockForm({ ...blockForm, activityCode: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {getActivitiesByComponent(blockForm.componentCode).map((a) => (
                    <option key={a.code} value={a.code}>{a.label}</option>
                  ))}
                </select>
              </div>
              {activityRequiresCourse(blockForm.activityCode) && (
                <>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Paralelo</label>
                    <select
                      value={blockForm.parallelId}
                      onChange={(e) => setBlockForm({ ...blockForm, parallelId: e.target.value })}
                      className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                    >
                      {state.parallels.map((p) => (
                        <option key={p.id} value={p.id}>{p.id} — {p.subjectName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Aula</label>
                    <input
                      type="text"
                      value={blockForm.room}
                      onChange={(e) => setBlockForm({ ...blockForm, room: e.target.value })}
                      className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowBlockForm(false)} className="btn-secondary">
                Cancelar
              </button>
              <button type="submit" className="btn-primary">Guardar bloque</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Crear curso / paralelo */}
      {showCourseForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4">
          <form
            onSubmit={handleAddCourseSubmit}
            className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Crear curso / paralelo</h3>
              <button type="button" onClick={() => setShowCourseForm(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Carrera</label>
                <select
                  value={courseForm.careerCode}
                  onChange={(e) => setCourseForm({ ...courseForm, careerCode: e.target.value as CareerCode })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {state.careers.map((c) => (
                    <option key={c.code} value={c.code}>{c.code} — {c.name} ({c.modality})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Semestre</label>
                <select
                  value={courseForm.semester}
                  onChange={(e) => setCourseForm({ ...courseForm, semester: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => (
                    <option key={s} value={s}>Semestre {s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Código sílabo</label>
                <input
                  required
                  type="text"
                  value={courseForm.syllabusCode}
                  onChange={(e) => setCourseForm({ ...courseForm, syllabusCode: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Paralelo</label>
                <input
                  required
                  type="text"
                  value={courseForm.parallel}
                  onChange={(e) => setCourseForm({ ...courseForm, parallel: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Nombre de asignatura</label>
                <input
                  required
                  type="text"
                  value={courseForm.subjectName}
                  onChange={(e) => setCourseForm({ ...courseForm, subjectName: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Clave de matrícula</label>
                <input
                  required
                  type="text"
                  value={courseForm.enrollmentKey}
                  onChange={(e) => setCourseForm({ ...courseForm, enrollmentKey: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Aula</label>
                <input
                  type="text"
                  value={courseForm.room}
                  onChange={(e) => setCourseForm({ ...courseForm, room: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowCourseForm(false)} className="btn-secondary">
                Cancelar
              </button>
              <button type="submit" className="btn-primary">Guardar paralelo</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Nuevo sílabo */}
      {showSyllabusForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4">
          <form
            onSubmit={handleAddSyllabusSubmit}
            className="w-full max-w-lg bg-white rounded-xl border border-slate-200 shadow-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Nuevo sílabo</h3>
              <button type="button" onClick={() => setShowSyllabusForm(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Código</label>
                <input
                  required
                  type="text"
                  value={syllabusForm.code}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, code: e.target.value })}
                  placeholder="Ej. ADM402"
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Carrera principal</label>
                <select
                  value={syllabusForm.careerCode}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, careerCode: e.target.value as CareerCode })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg bg-white"
                >
                  {state.careers.map((c) => (
                    <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Nombre de asignatura</label>
                <input
                  required
                  type="text"
                  value={syllabusForm.subjectName}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, subjectName: e.target.value })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Semestre</label>
                <input
                  type="number"
                  min={1}
                  max={9}
                  value={syllabusForm.semester}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, semester: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Horas totales</label>
                <input
                  type="number"
                  min={32}
                  max={240}
                  value={syllabusForm.hoursTotal}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, hoursTotal: Number(e.target.value) })}
                  className="w-full h-9 px-2.5 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-medium text-slate-700 mb-1">Objetivo general</label>
                <textarea
                  rows={2}
                  value={syllabusForm.generalObjective}
                  onChange={(e) => setSyllabusForm({ ...syllabusForm, generalObjective: e.target.value })}
                  className="w-full px-2.5 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowSyllabusForm(false)} className="btn-secondary">
                Cancelar
              </button>
              <button type="submit" className="btn-primary">Crear sílabo</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
