const fs=require('fs');
let t=fs.readFileSync('src/types/index.ts','utf8');
const start = t.indexOf('export interface PlanningRow {');
if(start<0){ console.log('no'); process.exit(1); }
const rest = `export type OctoberWeekKey = 'prev1' | 'prev2' | 'w1' | 'w2' | 'w3';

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
`;
fs.writeFileSync('src/types/index.ts', t.slice(0,start) + rest, 'utf8');
console.log('ok');
