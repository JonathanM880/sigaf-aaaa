import {
  AppState,
  CalendarDayOverride,
  CalendarEvent,
  CourseParallel,
  PlanningRow,
  ScheduleBlock,
  StudentVerification,
  Syllabus,
  User,
} from '../types';
import { buildAllSeedSyllabi, SEED_CAREERS } from './seedSyllabi';
import { calcHours } from './catalogs';
import { expandDateRange, formatShortDateES } from '../utils/calendarUtils';

export const STORAGE_KEY = 'sigad_fca_v4';

export const SEED_USERS: User[] = [
  {
    id: 'u-carlos',
    cedula: '1712334455',
    fullName: 'Mendoza Vera Carlos Andrés',
    email: 'cmendoza@uce.edu.ec',
    roles: ['docente'],
    dedication: 'TC',
    weeklyHours: 40,
    periodRequiredHours: 600,
    contractModality: 'Nombramiento',
    category: 'Titular Agregado 1',
    regime: 'LOES — Carrera y Escalafón',
    initials: 'CM',
  },
  {
    id: 'u-diego',
    cedula: '1711223344',
    fullName: 'Cevallos Ortiz Diego Fernando',
    email: 'dcevallos@uce.edu.ec',
    roles: ['docente', 'director_area'],
    dedication: 'MT',
    weeklyHours: 20,
    periodRequiredHours: 300,
    contractModality: 'Nombramiento',
    category: 'Titular Auxiliar 2',
    regime: 'LOES — Carrera y Escalafón',
    initials: 'DC',
    assignedAreaSyllabi: ['DEP07PCL01', 'DEP02CON01', 'COM101'],
  },
  {
    id: 'u-valeria',
    cedula: '1720556677',
    fullName: 'Torres Andrade Valeria Sofía',
    email: 'vtorres@uce.edu.ec',
    roles: ['docente'],
    dedication: 'TP',
    weeklyHours: 12,
    periodRequiredHours: 192,
    contractModality: 'Contrato Ocasional',
    category: 'Docente Invitado',
    regime: 'LOES — Ocasional',
    initials: 'VT',
  },
  {
    id: 'u-dir-carrera',
    cedula: '1709845123',
    fullName: 'Paredes Núñez Alejandro',
    email: 'aparedes@uce.edu.ec',
    roles: ['director_carrera'],
    initials: 'AP',
  },
  {
    id: 'u-carga',
    cedula: '1715432890',
    fullName: 'Herrera Gómez Sofía',
    email: 'sherrera@uce.edu.ec',
    roles: ['encargado_carga'],
    initials: 'SH',
  },
  {
    id: 'u-estudiante',
    cedula: '1726112233',
    fullName: 'Paredes Mateo Sebastián',
    email: 'msparedes@uce.edu.ec',
    roles: ['estudiante'],
    initials: 'MP',
    enrolledParallels: ['AE2-001'],
  },
];

export const SEED_PARALLELS: CourseParallel[] = [
  {
    id: 'AE7-001',
    careerCode: 'AE',
    semester: 7,
    syllabusCode: 'DEP07PCL01',
    subjectName: 'Sistemas de Información Gerencial',
    parallel: 'AE7-001',
    enrollmentKey: 'AE7-SIG-26',
    docenteCedula: '1712334455',
    room: 'Aula A-301',
    studentCount: 34,
    modality: 'Presencial',
  },
  {
    id: 'AE7-002',
    careerCode: 'AE',
    semester: 7,
    syllabusCode: 'DEP07PCL01',
    subjectName: 'Sistemas de Información Gerencial',
    parallel: 'AE7-002',
    enrollmentKey: 'AE7-SI2-26',
    docenteCedula: '1720556677',
    room: 'Aula A-302',
    studentCount: 29,
    modality: 'Presencial',
  },
  {
    id: 'DAE7-001',
    careerCode: 'DAE',
    semester: 7,
    syllabusCode: 'DEP07PCL01',
    subjectName: 'Sistemas de Información Gerencial',
    parallel: 'DAE7-001',
    enrollmentKey: 'DAE7-SIG-26',
    docenteCedula: '1711223344',
    room: 'Aula Virtual 2',
    studentCount: 41,
    modality: 'Distancia',
  },
  {
    id: 'AE2-001',
    careerCode: 'AE',
    semester: 2,
    syllabusCode: 'DEP02CON01',
    subjectName: 'Contabilidad de Costos',
    parallel: 'AE2-001',
    enrollmentKey: 'AE2-CC1-26',
    docenteCedula: '1712334455',
    room: 'Aula A-204',
    studentCount: 38,
    modality: 'Presencial',
  },
  {
    id: 'AE2-002',
    careerCode: 'AE',
    semester: 2,
    syllabusCode: 'DEP02CON01',
    subjectName: 'Contabilidad de Costos',
    parallel: 'AE2-002',
    enrollmentKey: 'AE2-CC2-26',
    docenteCedula: '1712334455',
    room: 'Aula A-205',
    studentCount: 35,
    modality: 'Presencial',
  },
  {
    id: 'CA1-001',
    careerCode: 'CA',
    semester: 1,
    syllabusCode: 'COM101',
    subjectName: 'Comunicación Oral y Escrita',
    parallel: 'CA1-001',
    enrollmentKey: 'CA1-COM-26',
    docenteCedula: '1711223344',
    room: 'Aula B-102',
    studentCount: 40,
    modality: 'Presencial',
  },
  {
    id: 'DCA1-001',
    careerCode: 'DCA',
    semester: 1,
    syllabusCode: 'COM101',
    subjectName: 'Comunicación Oral y Escrita',
    parallel: 'DCA1-001',
    enrollmentKey: 'DCA1-COM-26',
    docenteCedula: '1711223344',
    room: 'Aula Virtual 1',
    studentCount: 44,
    modality: 'Distancia',
  },
  {
    id: 'AP5-001',
    careerCode: 'AP',
    semester: 5,
    syllabusCode: 'AP501',
    subjectName: 'Administración Financiera Pública',
    parallel: 'AP5-001',
    enrollmentKey: 'AP5-AFP-26',
    docenteCedula: '1720556677',
    room: 'Aula C-201',
    studentCount: 31,
    modality: 'Presencial',
  },
  {
    id: 'DAP1-001',
    careerCode: 'DAP',
    semester: 1,
    syllabusCode: 'AP101',
    subjectName: 'Teoría del Estado y Administración Pública',
    parallel: 'DAP1-001',
    enrollmentKey: 'DAP1-TEA-26',
    docenteCedula: '1711223344',
    room: 'Aula Virtual 3',
    studentCount: 36,
    modality: 'Distancia',
  },
];

export const SEED_SCHEDULE_BLOCKS: ScheduleBlock[] = [
  // Carlos Mendoza (TC 40h — Lun..Vie)
  { id: 'sb-c1', docenteCedula: '1712334455', dayOfWeek: 1, startTime: '07:00', endTime: '09:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE7-001', room: 'Aula A-301' },
  { id: 'sb-c2', docenteCedula: '1712334455', dayOfWeek: 1, startTime: '09:00', endTime: '11:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE2-001', room: 'Aula A-204' },
  { id: 'sb-c3', docenteCedula: '1712334455', dayOfWeek: 1, startTime: '11:00', endTime: '13:00', componentCode: '1', activityCode: '1.2' },
  { id: 'sb-c4', docenteCedula: '1712334455', dayOfWeek: 1, startTime: '14:00', endTime: '16:00', componentCode: '2', activityCode: '2.1' },

  { id: 'sb-c5', docenteCedula: '1712334455', dayOfWeek: 2, startTime: '08:00', endTime: '10:00', componentCode: '1', activityCode: '1.5', parallelId: 'AE7-001', room: 'Lab-TI 1' },
  { id: 'sb-c6', docenteCedula: '1712334455', dayOfWeek: 2, startTime: '10:00', endTime: '12:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE2-002', room: 'Aula A-205' },
  { id: 'sb-c7', docenteCedula: '1712334455', dayOfWeek: 2, startTime: '14:00', endTime: '16:00', componentCode: '1', activityCode: '1.4' },
  { id: 'sb-c8', docenteCedula: '1712334455', dayOfWeek: 2, startTime: '16:00', endTime: '18:00', componentCode: '3', activityCode: '3.1' },

  { id: 'sb-c9', docenteCedula: '1712334455', dayOfWeek: 3, startTime: '07:00', endTime: '09:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE7-001', room: 'Aula A-301' },
  { id: 'sb-c10', docenteCedula: '1712334455', dayOfWeek: 3, startTime: '09:00', endTime: '11:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE2-001', room: 'Aula A-204' },
  { id: 'sb-c11', docenteCedula: '1712334455', dayOfWeek: 3, startTime: '11:00', endTime: '13:00', componentCode: '1', activityCode: '1.2' },
  { id: 'sb-c12', docenteCedula: '1712334455', dayOfWeek: 3, startTime: '14:00', endTime: '16:00', componentCode: '4', activityCode: '4.2' },

  { id: 'sb-c13', docenteCedula: '1712334455', dayOfWeek: 4, startTime: '08:00', endTime: '10:00', componentCode: '1', activityCode: '1.5', parallelId: 'AE2-001', room: 'Lab-Finanzas' },
  { id: 'sb-c14', docenteCedula: '1712334455', dayOfWeek: 4, startTime: '10:00', endTime: '12:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE2-002', room: 'Aula A-205' },
  { id: 'sb-c15', docenteCedula: '1712334455', dayOfWeek: 4, startTime: '14:00', endTime: '16:00', componentCode: '2', activityCode: '2.1' },
  { id: 'sb-c16', docenteCedula: '1712334455', dayOfWeek: 4, startTime: '16:00', endTime: '18:00', componentCode: '1', activityCode: '1.4' },

  { id: 'sb-c17', docenteCedula: '1712334455', dayOfWeek: 5, startTime: '08:00', endTime: '10:00', componentCode: '1', activityCode: '1.5', parallelId: 'AE2-002', room: 'Lab-Finanzas' },
  { id: 'sb-c18', docenteCedula: '1712334455', dayOfWeek: 5, startTime: '10:00', endTime: '12:00', componentCode: '1', activityCode: '1.8' },
  { id: 'sb-c19', docenteCedula: '1712334455', dayOfWeek: 5, startTime: '14:00', endTime: '16:00', componentCode: '3', activityCode: '3.1' },
  { id: 'sb-c20', docenteCedula: '1712334455', dayOfWeek: 5, startTime: '16:00', endTime: '18:00', componentCode: '4', activityCode: '4.2' },

  // Diego Cevallos (MT 20h)
  { id: 'sb-d1', docenteCedula: '1711223344', dayOfWeek: 1, startTime: '14:00', endTime: '16:00', componentCode: '1', activityCode: '1.1', parallelId: 'CA1-001', room: 'Aula B-102' },
  { id: 'sb-d2', docenteCedula: '1711223344', dayOfWeek: 1, startTime: '16:00', endTime: '18:00', componentCode: '4', activityCode: '4.1' },
  { id: 'sb-d3', docenteCedula: '1711223344', dayOfWeek: 2, startTime: '18:00', endTime: '20:00', componentCode: '1', activityCode: '1.1', parallelId: 'DCA1-001', room: 'Aula Virtual 1' },
  { id: 'sb-d4', docenteCedula: '1711223344', dayOfWeek: 3, startTime: '14:00', endTime: '16:00', componentCode: '1', activityCode: '1.1', parallelId: 'CA1-001', room: 'Aula B-102' },
  { id: 'sb-d5', docenteCedula: '1711223344', dayOfWeek: 3, startTime: '16:00', endTime: '18:00', componentCode: '1', activityCode: '1.2' },
  { id: 'sb-d6', docenteCedula: '1711223344', dayOfWeek: 4, startTime: '18:00', endTime: '20:00', componentCode: '1', activityCode: '1.1', parallelId: 'DAE7-001', room: 'Aula Virtual 2' },
  { id: 'sb-d7', docenteCedula: '1711223344', dayOfWeek: 5, startTime: '09:00', endTime: '11:00', componentCode: '1', activityCode: '1.5', parallelId: 'CA1-001', room: 'Lab-Redacción' },
  { id: 'sb-d8', docenteCedula: '1711223344', dayOfWeek: 5, startTime: '14:00', endTime: '16:00', componentCode: '1', activityCode: '1.4' },
  { id: 'sb-d9', docenteCedula: '1711223344', dayOfWeek: 5, startTime: '16:00', endTime: '18:00', componentCode: '4', activityCode: '4.2' },
  { id: 'sb-d10', docenteCedula: '1711223344', dayOfWeek: 6, startTime: '09:00', endTime: '11:00', componentCode: '1', activityCode: '1.5', parallelId: 'DAE7-001', room: 'Aula Virtual 2' },

  // Valeria Torres (TP 12h)
  { id: 'sb-v1', docenteCedula: '1720556677', dayOfWeek: 1, startTime: '18:00', endTime: '20:00', componentCode: '1', activityCode: '1.1', parallelId: 'AP5-001', room: 'Aula C-201' },
  { id: 'sb-v2', docenteCedula: '1720556677', dayOfWeek: 2, startTime: '18:00', endTime: '20:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE7-002', room: 'Aula A-302' },
  { id: 'sb-v3', docenteCedula: '1720556677', dayOfWeek: 3, startTime: '18:00', endTime: '20:00', componentCode: '1', activityCode: '1.5', parallelId: 'AP5-001', room: 'Lab-Público 1' },
  { id: 'sb-v4', docenteCedula: '1720556677', dayOfWeek: 4, startTime: '18:00', endTime: '20:00', componentCode: '1', activityCode: '1.1', parallelId: 'AE7-002', room: 'Aula A-302' },
  { id: 'sb-v5', docenteCedula: '1720556677', dayOfWeek: 5, startTime: '17:00', endTime: '19:00', componentCode: '1', activityCode: '1.2' },
  { id: 'sb-v6', docenteCedula: '1720556677', dayOfWeek: 5, startTime: '19:00', endTime: '21:00', componentCode: '1', activityCode: '1.4' },
];

export function buildSeedCalendarOverrides(): Record<string, CalendarDayOverride> {
  const map: Record<string, CalendarDayOverride> = {};

  // Pre-lectivo: 1–11 oct 2026
  for (const d of expandDateRange('2026-10-01', '2026-10-11')) {
    map[d] = {
      date: d,
      type: 'prelectivo',
      label: d === '2026-10-01' ? 'Planificación docente' : undefined,
    };
  }

  // Período de clases: 12 oct 2026 – 14 feb 2027
  for (const d of expandDateRange('2026-10-12', '2027-02-14')) {
    map[d] = {
      date: d,
      type: 'clases',
      label:
        d === '2026-10-12'
          ? 'Inicio de clases'
          : d === '2027-02-14'
          ? 'Fin de clases'
          : undefined,
    };
  }

  // Evaluaciones Sumativa 1: 30 nov – 13 dic 2026
  for (const d of expandDateRange('2026-11-30', '2026-12-13')) {
    map[d] = {
      date: d,
      type: 'evaluacion',
      label: d === '2026-11-30' ? 'Sumativa 1' : d === '2026-12-13' ? 'Fin Sumativa 1' : 'Sumativa 1',
    };
  }

  // Evaluaciones Finales: 15–21 feb 2027
  for (const d of expandDateRange('2027-02-15', '2027-02-21')) {
    map[d] = {
      date: d,
      type: 'evaluacion',
      label: d === '2027-02-15' ? 'Exámenes finales' : 'Finales',
    };
  }

  // Vacaciones docentes: 24 dic, 28–31 dic 2026
  map['2026-12-24'] = { date: '2026-12-24', type: 'vacaciones', label: 'Vacaciones' };
  for (const d of expandDateRange('2026-12-28', '2026-12-31')) {
    map[d] = { date: d, type: 'vacaciones', label: 'Vacaciones' };
  }

  // Feriados nacionales / locales
  map['2026-10-09'] = { date: '2026-10-09', type: 'feriado', label: 'Independencia de Guayaquil' };
  map['2026-11-02'] = { date: '2026-11-02', type: 'feriado', label: 'Día de los Difuntos' };
  map['2026-11-03'] = { date: '2026-11-03', type: 'feriado', label: 'Independencia de Cuenca' };
  // Overlap: 7 dic is BOTH feriado AND Sumativa 1!
  map['2026-12-07'] = {
    date: '2026-12-07',
    type: 'feriado',
    label: 'Fundación de Quito',
    hasEvaluation: true,
    evaluationLabel: 'Sumativa 1',
  };
  map['2026-12-25'] = { date: '2026-12-25', type: 'feriado', label: 'Navidad' };
  map['2027-01-01'] = { date: '2027-01-01', type: 'feriado', label: 'Año Nuevo' };
  map['2027-02-08'] = { date: '2027-02-08', type: 'feriado', label: 'Carnaval' };
  map['2027-02-09'] = { date: '2027-02-09', type: 'feriado', label: 'Carnaval' };

  return map;
}

export const SEED_CALENDAR_EVENTS: CalendarEvent[] = [
  {
    id: 'ev-1',
    title: 'Inicio de clases 2026-2027',
    startDate: '2026-10-12',
    endDate: '2026-10-12',
    type: 'clases',
    description: 'Apertura oficial de actividades académicas en todas las carreras de la FCA.',
  },
  {
    id: 'ev-2',
    title: 'Evaluación Sumativa 1',
    startDate: '2026-11-30',
    endDate: '2026-12-13',
    type: 'evaluacion',
    description: 'Registro de calificaciones de las Unidades 1 y 2.',
  },
  {
    id: 'ev-3',
    title: 'Receso docente de fin de año',
    startDate: '2026-12-28',
    endDate: '2026-12-31',
    type: 'vacaciones',
    description: 'La semana del 28 dic al 3 ene no consume semana del sílabo universal.',
  },
  {
    id: 'ev-4',
    title: 'Exámenes finales',
    startDate: '2027-02-15',
    endDate: '2027-02-21',
    type: 'evaluacion',
    description: 'Evaluación sumativa final de las Unidades 3 y 4.',
  },
];

// October 2026 Mon–Sat dates grouped by week
const PRELECTIVO_DATES = [
  '2026-10-01',
  '2026-10-02',
  '2026-10-03',
  '2026-10-05',
  '2026-10-06',
  '2026-10-07',
  '2026-10-08',
  '2026-10-09', // Feriado: Independencia de Guayaquil
  '2026-10-10',
];

const LECTIVO_WEEKS: { weekNumber: number; dates: Record<number, string> }[] = [
  {
    weekNumber: 1,
    dates: {
      1: '2026-10-12',
      2: '2026-10-13',
      3: '2026-10-14',
      4: '2026-10-15',
      5: '2026-10-16',
      6: '2026-10-17',
    },
  },
  {
    weekNumber: 2,
    dates: {
      1: '2026-10-19',
      2: '2026-10-20',
      3: '2026-10-21',
      4: '2026-10-22',
      5: '2026-10-23',
      6: '2026-10-24',
    },
  },
  {
    weekNumber: 3,
    dates: {
      1: '2026-10-26',
      2: '2026-10-27',
      3: '2026-10-28',
      4: '2026-10-29',
      5: '2026-10-30',
      6: '2026-10-31',
    },
  },
];

export function buildOctoberPlanningRows(
  blocks: ScheduleBlock[],
  parallels: CourseParallel[],
  syllabi: Syllabus[],
  docenteCedulas: string[]
): PlanningRow[] {
  const rows: PlanningRow[] = [];

  docenteCedulas.forEach((cedula) => {
    // Pre-lectivo days (01–03, 05–10 oct): 0:00 placeholder or locked holiday on 09 oct
    PRELECTIVO_DATES.forEach((date) => {
      const isHoliday = date === '2026-10-09';
      rows.push({
        id: `pr-pre-${cedula}-${date}`,
        docenteCedula: cedula,
        date,
        dayLabel: formatShortDateES(date),
        weekNumber: 0,
        startTime: '',
        endTime: '',
        hours: 0,
        componentCode: isHoliday ? '6' : '',
        activityCode: isHoliday ? '6.1' : '',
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
        isHoliday,
        holidayLabel: isHoliday ? 'FERIADO: Independencia de Guayaquil' : undefined,
        isPrelectivoPlaceholder: !isHoliday,
      });
    });

    // Lectivo weeks 1..3 (12–31 oct)
    const docBlocks = blocks.filter((b) => b.docenteCedula === cedula);
    LECTIVO_WEEKS.forEach(({ weekNumber, dates }) => {
      docBlocks.forEach((b) => {
        const date = dates[b.dayOfWeek];
        if (!date) return;
        const isCourse = b.activityCode === '1.1' || b.activityCode === '1.5';
        const parallel =
          isCourse && b.parallelId ? parallels.find((p) => p.id === b.parallelId) : undefined;
        const syllabus = parallel
          ? syllabi.find((s) => s.code === parallel.syllabusCode)
          : undefined;
        const weekContent = syllabus?.weekMap.find((w) => w.week === weekNumber);

        const courseSnapshot = isCourse
          ? {
              careerCode: (parallel ? parallel.careerCode : '') as PlanningRow['careerCode'],
              modality: (parallel ? parallel.modality : '') as PlanningRow['modality'],
              syllabusCode: syllabus ? syllabus.code : '',
              subjectName: parallel ? parallel.subjectName : '',
              parallelId: parallel ? parallel.id : '',
              suggestedUnits: weekContent ? [weekContent.unitNumber] : [],
              selectedUnits: weekContent ? [weekContent.unitNumber] : [],
              unitAdjusted: false,
              topics: weekContent ? [weekContent.topic] : [],
              weeklyContent: weekContent ? weekContent.subtopics.slice(0, 4) : [],
              learningOutcome: weekContent ? weekContent.learningOutcome : '',
            }
          : undefined;

        rows.push({
          id: `pr-${b.id}-w${weekNumber}`,
          docenteCedula: cedula,
          date,
          dayLabel: formatShortDateES(date),
          weekNumber,
          startTime: b.startTime,
          endTime: b.endTime,
          hours: calcHours(b.startTime, b.endTime),
          componentCode: b.componentCode,
          activityCode: b.activityCode,
          careerCode: courseSnapshot ? courseSnapshot.careerCode : '',
          modality: courseSnapshot ? courseSnapshot.modality : '',
          syllabusCode: courseSnapshot ? courseSnapshot.syllabusCode : '',
          subjectName: courseSnapshot ? courseSnapshot.subjectName : '',
          parallelId: courseSnapshot ? courseSnapshot.parallelId : '',
          suggestedUnits: courseSnapshot ? courseSnapshot.suggestedUnits : [],
          selectedUnits: courseSnapshot ? courseSnapshot.selectedUnits : [],
          unitAdjusted: false,
          topics: courseSnapshot ? courseSnapshot.topics : [],
          weeklyContent: courseSnapshot ? courseSnapshot.weeklyContent : [],
          learningOutcome: courseSnapshot ? courseSnapshot.learningOutcome : '',
          // ALWAYS EMPTY by default on ALL rows
          teachingMethods: [],
          softSkills: [],
          didacticTechniques: [],
          observations: '',
          observationDetail: '',
          evidenceUrl: '',
          licenseReason: '',
          preloadBackup: courseSnapshot,
        });
      });
    });
  });

  return rows.sort((a, b) => {
    if (a.docenteCedula !== b.docenteCedula) return a.docenteCedula.localeCompare(b.docenteCedula);
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return a.startTime.localeCompare(b.startTime);
  });
}

export const SEED_VERIFICATIONS: StudentVerification[] = [
  // Carlos Mendoza (1712334455) — S1 & S2 (6 verifications: 4 match, 1 otro_tema, 1 no_hubo_clase)
  {
    id: 'ver-1',
    parallelId: 'AE7-001',
    docenteCedula: '1712334455',
    date: '2026-10-12',
    startTime: '07:00',
    endTime: '09:00',
    planningRowId: 'pr-sb-c1-w1',
    status: 'tema_esperado',
    reportedTopic: '1.1 Rol estratégico de los SIG',
    plannedTopicSnapshot: '1.1 Rol estratégico de los SIG',
    submittedAt: '2026-10-12T10:15:00.000Z',
    anonymousToken: 'anon-901a',
  },
  {
    id: 'ver-2',
    parallelId: 'AE7-001',
    docenteCedula: '1712334455',
    date: '2026-10-13',
    startTime: '08:00',
    endTime: '10:00',
    planningRowId: 'pr-sb-c5-w1',
    status: 'tema_esperado',
    reportedTopic: '1.1 Rol estratégico de los SIG',
    plannedTopicSnapshot: '1.1 Rol estratégico de los SIG',
    submittedAt: '2026-10-13T11:20:00.000Z',
    anonymousToken: 'anon-902b',
  },
  {
    id: 'ver-3',
    parallelId: 'AE2-002',
    docenteCedula: '1712334455',
    date: '2026-10-13',
    startTime: '10:00',
    endTime: '12:00',
    planningRowId: 'pr-sb-c6-w1',
    status: 'otro_tema',
    reportedTopic: '1.2 Elementos del costo de producción',
    plannedTopicSnapshot: '1.1 Naturaleza y clasificación de los costos',
    submittedAt: '2026-10-13T12:40:00.000Z',
    anonymousToken: 'anon-903c',
  },
  {
    id: 'ver-6',
    parallelId: 'AE2-001',
    docenteCedula: '1712334455',
    date: '2026-10-19',
    startTime: '09:00',
    endTime: '11:00',
    planningRowId: 'pr-sb-c2-w2',
    status: 'tema_esperado',
    reportedTopic: '1.2 Elementos del costo de producción',
    plannedTopicSnapshot: '1.2 Elementos del costo de producción',
    submittedAt: '2026-10-19T12:05:00.000Z',
    anonymousToken: 'anon-906f',
  },
  {
    id: 'ver-7',
    parallelId: 'AE7-001',
    docenteCedula: '1712334455',
    date: '2026-10-21',
    startTime: '07:00',
    endTime: '09:00',
    planningRowId: 'pr-sb-c9-w2',
    status: 'tema_esperado',
    reportedTopic: '1.2 Arquitectura y componentes TI',
    plannedTopicSnapshot: '1.2 Arquitectura y componentes TI',
    submittedAt: '2026-10-21T09:50:00.000Z',
    anonymousToken: 'anon-907g',
  },
  {
    id: 'ver-8',
    parallelId: 'AE2-001',
    docenteCedula: '1712334455',
    date: '2026-10-22',
    startTime: '08:00',
    endTime: '10:00',
    planningRowId: 'pr-sb-c13-w2',
    status: 'tema_esperado',
    reportedTopic: '1.2 Elementos del costo de producción',
    plannedTopicSnapshot: '1.2 Elementos del costo de producción',
    submittedAt: '2026-10-22T10:30:00.000Z',
    anonymousToken: 'anon-908h',
  },

  // Diego Cevallos (1711223344) — S1 & S2 (4 verifications: 2 match, 1 otro_tema, 1 no_hubo_clase)
  {
    id: 'ver-4',
    parallelId: 'CA1-001',
    docenteCedula: '1711223344',
    date: '2026-10-12',
    startTime: '14:00',
    endTime: '16:00',
    planningRowId: 'pr-sb-d1-w1',
    status: 'tema_esperado',
    reportedTopic: '1.1 Proceso comunicativo y funciones del lenguaje',
    plannedTopicSnapshot: '1.1 Proceso comunicativo y funciones del lenguaje',
    submittedAt: '2026-10-12T16:30:00.000Z',
    anonymousToken: 'anon-904d',
  },
  {
    id: 'ver-9',
    parallelId: 'DCA1-001',
    docenteCedula: '1711223344',
    date: '2026-10-13',
    startTime: '18:00',
    endTime: '20:00',
    planningRowId: 'pr-sb-d3-w1',
    status: 'otro_tema',
    reportedTopic: '1.2 Tipología textual académica',
    plannedTopicSnapshot: '1.1 Proceso comunicativo y funciones del lenguaje',
    submittedAt: '2026-10-13T20:20:00.000Z',
    anonymousToken: 'anon-909i',
  },
  {
    id: 'ver-10',
    parallelId: 'CA1-001',
    docenteCedula: '1711223344',
    date: '2026-10-19',
    startTime: '14:00',
    endTime: '16:00',
    planningRowId: 'pr-sb-d1-w2',
    status: 'no_hubo_clase',
    reportedTopic: 'No hubo clase',
    plannedTopicSnapshot: '1.2 Tipología textual académica',
    submittedAt: '2026-10-19T16:15:00.000Z',
    anonymousToken: 'anon-910j',
  },
  {
    id: 'ver-11',
    parallelId: 'DAE7-001',
    docenteCedula: '1711223344',
    date: '2026-10-22',
    startTime: '18:00',
    endTime: '20:00',
    planningRowId: 'pr-sb-d6-w2',
    status: 'tema_esperado',
    reportedTopic: '1.2 Arquitectura y componentes TI',
    plannedTopicSnapshot: '1.2 Arquitectura y componentes TI',
    submittedAt: '2026-10-22T20:25:00.000Z',
    anonymousToken: 'anon-911k',
  },

  // Valeria Torres (1720556677) — S1 & S2 (2 verifications -> shows "Muestra baja" since < 3)
  {
    id: 'ver-5',
    parallelId: 'AP5-001',
    docenteCedula: '1720556677',
    date: '2026-10-12',
    startTime: '18:00',
    endTime: '20:00',
    planningRowId: 'pr-sb-v1-w1',
    status: 'tema_esperado',
    reportedTopic: '1.1 Fundamentos de economía y finanzas públicas',
    plannedTopicSnapshot: '1.1 Fundamentos de economía y finanzas públicas',
    submittedAt: '2026-10-12T20:15:00.000Z',
    anonymousToken: 'anon-905e',
  },
  {
    id: 'ver-12',
    parallelId: 'AE7-002',
    docenteCedula: '1720556677',
    date: '2026-10-20',
    startTime: '18:00',
    endTime: '20:00',
    planningRowId: 'pr-sb-v2-w2',
    status: 'otro_tema',
    reportedTopic: '1.3 Infraestructura y bases de datos',
    plannedTopicSnapshot: '1.2 Arquitectura y componentes TI',
    submittedAt: '2026-10-20T20:10:00.000Z',
    anonymousToken: 'anon-912l',
  },
];

export function buildInitialState(): AppState {
  const syllabi = buildAllSeedSyllabi();
  const docenteCedulas = SEED_USERS.filter((u) => u.roles.includes('docente')).map((u) => u.cedula);
  return {
    version: 4,
    period: '2026-2027',
    currentRole: 'director_carrera',
    activeDocenteCedula: '1712334455',
    activeCalendarMonth: '2026-10',
    calendarOverrides: buildSeedCalendarOverrides(),
    calendarEvents: SEED_CALENDAR_EVENTS,
    personalNotes: [
      {
        id: 'note-1',
        date: '2026-10-12',
        role: 'director_carrera',
        text: 'Reunión de inicio de período con coordinadores de área — 10:00.',
      },
    ],
    users: SEED_USERS,
    careers: SEED_CAREERS,
    syllabi,
    parallels: SEED_PARALLELS,
    scheduleBlocks: SEED_SCHEDULE_BLOCKS,
    planningRows: buildOctoberPlanningRows(SEED_SCHEDULE_BLOCKS, SEED_PARALLELS, syllabi, docenteCedulas),
    verifications: SEED_VERIFICATIONS,
    studentEnrolledParallels: ['AE2-001'],
  };
}

