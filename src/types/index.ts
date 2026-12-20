export type Role =
  | 'director_carrera'
  | 'encargado_carga'
  | 'director_area'
  | 'docente'
  | 'estudiante';

export type CareerCode = 'AE' | 'DAE' | 'AP' | 'DAP' | 'CA' | 'DCA';

export type Modality = 'Presencial' | 'Distancia';

export type CalendarDayType =
  | 'normal'
  | 'prelectivo'
  | 'clases'
  | 'feriado'
  | 'evaluacion'
  | 'vacaciones';

export interface CalendarEvent {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  type: 'feriado' | 'evaluacion' | 'vacaciones' | 'clases' | 'institucional';
  description?: string;
}

export interface CalendarDayOverride {
  date: string; // YYYY-MM-DD
  type: CalendarDayType;
  label?: string;
  /** Optional secondary evaluation stripe when overlapping with feriado */
  hasEvaluation?: boolean;
  evaluationLabel?: string;
}

export interface PersonalNote {
  id: string;
  date: string; // YYYY-MM-DD
  role: Role;
  text: string;
}

export type DedicationType = 'TC' | 'MT' | 'TP';

export interface User {
  id: string;
  cedula: string;
  fullName: string;
  email: string;
  roles: Role[];
  // Docente fields
  dedication?: DedicationType;
  weeklyHours?: number; // 40, 20, 12
  periodRequiredHours?: number; // e.g., 600, 300, 180
  contractModality?: string; // Nombramiento, Contrato Ocasional
  category?: string; // Titular Principal, Titular Agregado, Auxiliar, Invitado
  regime?: string; // LOES / Escalafón
  initials: string;
  assignedAreaSyllabi?: string[]; // syllabus codes for director_area
  enrolledParallels?: string[]; // for estudiante
}

export interface Career {
  code: CareerCode;
  name: string;
  modality: Modality;
  faculty: string;
  semesters: number;
}

export interface SyllabusWeekContent {
  week: number; // 1..16
  unitNumber: number; // 1..4
  topic: string;
  subtopics: string[];
  learningOutcome: string;
  hoursDocencia: number;
  hoursPractica: number;
  hoursAutonomo: number;
  activitiesACD?: string;
  activitiesAPE?: string;
  activitiesAA?: string;
  resources?: string;
}

export interface SyllabusUnit {
  number: number; // 1..4
  title: string;
  weeks: number[]; // e.g. [1,2,3,4]
  learningOutcome: string;
  softSkills?: string[];
  hoursACD?: number;
  hoursAPE?: number;
  hoursAA?: number;
  topics: {
    code: string;
    title: string;
    subtopics: string[];
  }[];
}

export interface SyllabusEvaluationItem {
  component: string;
  percent?: number;
  weightPoints: number; // sum = 20
  detail: string;
}

export interface CacesIndicator {
  id: string;
  label: string;
  present: boolean;
}

export interface BibliographyEntry {
  id: string;
  author: string;
  year: string;
  title: string;
  editorial: string;
  format: 'Física' | 'Virtual';
  url?: string;
}

export interface Syllabus {
  code: string;
  subjectName: string;
  careerCodes: CareerCode[];
  semester: number;
  credits: number;
  hoursTotal: number;
  hoursACD?: number;
  hoursAPE?: number;
  hoursAA?: number;
  curricularUnit?: string; // e.g. Unidad Profesional / Básica / Titulación
  formationField?: string; // e.g. Praxis Profesional / Epistemología
  period?: string;
  locked: boolean; // editable vs locked
  description?: string;
  generalObjective: string;
  specificObjectives?: string[];
  profileContribution?: string;
  generalLearningOutcome?: string;
  methodologies?: string[];
  strategies?: string[];
  teachingMethods?: string[];
  didacticTechniques?: string[];
  resourcesList?: string[];
  cacesIndicators?: CacesIndicator[];
  prerequisites: string;
  corequisites: string;
  units: SyllabusUnit[];
  weekMap: SyllabusWeekContent[]; // 16 weeks
  evaluation: SyllabusEvaluationItem[];
  bibliography: {
    basic: string[];
    complementary: string[];
  };
  bibliographyStructured?: {
    basic: BibliographyEntry[];
    complementary: BibliographyEntry[];
  };
  normative?: {
    etica: string;
    becas: string;
    violenciaGenero: string;
    seguroEstudiantil: string;
  };
  signatures?: {
    elaboratedBy: string;
    reviewedBy: string;
    approvedBy: string;
    approvalDate: string;
  };
  areaDirectorCedula?: string;
}

export interface CourseParallel {
  id: string; // e.g. AE2-001
  careerCode: CareerCode;
  semester: number;
  syllabusCode: string;
  subjectName: string;
  parallel: string; // e.g. AE2-001
  enrollmentKey: string;
  docenteCedula: string;
  room: string;
  studentCount: number;
  modality: Modality;
}

export interface ScheduleBlock {
  id: string;
  docenteCedula: string;
  dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6; // 1=Lun .. 6=Sáb
  startTime: string; // HH:mm within 07:00..21:00
  endTime: string;   // HH:mm within 07:00..21:00
  componentCode: string; // '1'..'7'
  activityCode: string;  // '1.1', '1.2', etc.
  parallelId?: string;   // only for 1.1 / 1.5
  room?: string;
}

export type OctoberWeekKey = 'prev1' | 'prev2' | 'w1' | 'w2' | 'w3';

export interface PlanningRowCachedCourse {
  careerCode: CareerCode | '';
  modality: Modality | '';
  syllabusCode: string;
  subjectName: string;
  parallelId: string;
  suggestedUnits: number[];
  selectedUnits: number[];
  unitAdjusted: boolean;
  topics: string[];
  weeklyContent: string[];
  learningOutcome: string;
}

export interface PlanningRow {
  id: string;
  docenteCedula: string;
  date: string;      // YYYY-MM-DD
  dayLabel: string;  // e.g. "Lun 12 oct"
  weekNumber: number; // 0 prelectivo, 1-3 lectivas
  weekKey?: OctoberWeekKey;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  hours: number;     // computed end - start
  componentCode: string; // '1'..'7'
  activityCode: string;  // '1.1', etc.
  careerCode: CareerCode | '';
  modality: Modality | '';
  syllabusCode: string;
  subjectName: string;
  parallelId: string;
  // Syllabus fields (multi-select capable)
  suggestedUnits: number[];
  selectedUnits: number[];
  unitAdjusted: boolean;
  topics: string[];
  weeklyContent: string[];
  learningOutcome: string;
  // Pedagogical multi-selects (EMPTY by default)
  teachingMethods: string[];
  softSkills: string[];
  didacticTechniques: string[];
  // Manual fields
  observations: string;
  observationDetail?: string;
  licenseReason?: string;
  evidenceUrl: string;
  // Holiday / pre-lectivo helpers
  isHoliday?: boolean;
  isHolidayRow?: boolean;
  holidayLabel?: string;
  isPrelectivoPlaceholder?: boolean;
  // Snapshot for restoring 1.1 / 1.5 data when toggling away and back
  cachedCourseData?: PlanningRowCachedCourse;
  preloadBackup?: PlanningRowCachedCourse;
}

export type VerificationStatus =
  | 'tema_esperado'
  | 'otro_tema'
  | 'no_hubo_clase';

export interface StudentVerification {
  id: string;
  parallelId: string;
  docenteCedula: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  planningRowId?: string;
  status: VerificationStatus;
  reportedTopic: string;
  plannedTopicSnapshot: string;
  submittedAt: string; // ISO
  /** Anonymous token only — never stores student name or email */
  anonymousToken: string;
}

export interface AppState {
  version: number;
  period: string;
  currentRole: Role;
  activeDocenteCedula: string; // which docente is selected in Mi Planificación / Mis Métricas
  activeCalendarMonth: string; // YYYY-MM e.g. '2026-10'
  calendarOverrides: Record<string, CalendarDayOverride>;
  calendarEvents: CalendarEvent[];
  personalNotes: PersonalNote[];
  users: User[];
  careers: Career[];
  syllabi: Syllabus[];
  parallels: CourseParallel[];
  scheduleBlocks: ScheduleBlock[];
  planningRows: PlanningRow[];
  verifications: StudentVerification[];
  studentEnrolledParallels: string[];
}
