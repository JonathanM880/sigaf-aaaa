const fs=require('fs');
let t=fs.readFileSync('src/types/index.ts','utf8');
const old = `export interface PlanningRow {
  id: string;
  docenteCedula: string;
  date: string;      // YYYY-MM-DD
  dayLabel: string;  // e.g. "Lun 12 oct"
  weekNumber: number;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  hours: number;     // computed end - start
  componentCode: string; // '1'..'7'
  activityCode: string;  // '1.1', etc.
  careerCode: CareerCode | '';
  modality: Modality | '';
  syllabusCode: string;
  subjectName: string;`;
if(!t.includes(old)){ console.log('NOT FOUND'); process.exit(1); }
const neu = `export type OctoberWeekKey = 'prev1' | 'prev2' | 'w1' | 'w2' | 'w3';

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
  subjectName: string;`;
t=t.replace(old,neu);
// add fields near observations/evidence and holiday flags
const old2 = `  observations: string;
  evidenceUrl: string;
  // Holiday / pre-lectivo helpers
  isHoliday?: boolean;
  holidayLabel?: string;
  isPrelectivoPlaceholder?: boolean;
  // Snapshot for restoring 1.1 / 1.5 data when toggling away and back
  cachedCourseData?: {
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
  };
}`;
if(!t.includes(old2)){ console.log('NOT FOUND 2'); process.exit(1); }
const neu2 = `  observations: string;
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
}`;
t=t.replace(old2,neu2);
fs.writeFileSync('src/types/index.ts',t,'utf8');
console.log('ok');
