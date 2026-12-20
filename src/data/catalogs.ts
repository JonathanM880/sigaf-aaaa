export interface ComponentOption {
  code: string;
  label: string;
  shortLabel: string;
  color: string;
}

export interface ActivityOption {
  code: string;
  componentCode: string;
  label: string;
  matrixLabel: string;
  requiresCourse: boolean; // true only for 1.1 and 1.5
}

export const COMPONENTS: ComponentOption[] = [
  { code: '1', label: '1.- Académico', shortLabel: 'Académico', color: '#1E3A5F' },
  { code: '2', label: '2.- Investigación', shortLabel: 'Investigación', color: '#2563EB' },
  { code: '3', label: '3.- Vinculación', shortLabel: 'Vinculación', color: '#0F766E' },
  { code: '4', label: '4.- Dirección y Gestión', shortLabel: 'Dirección y Gestión', color: '#475569' },
  { code: '5', label: '5.- Licencias y Permisos', shortLabel: 'Licencias y Permisos', color: '#B45309' },
  { code: '6', label: '6.- Feriados', shortLabel: 'Feriados', color: '#B91C1C' },
  { code: '7', label: '7.- Actividades Extracurriculares', shortLabel: 'Extracurriculares', color: '#6D28D9' },
];

export const ACTIVITIES: ActivityOption[] = [
  // 1.- Académico
  { code: '1.1', componentCode: '1', label: '1.1 Impartición de Clase', matrixLabel: 'Impartición de Clase', requiresCourse: true },
  { code: '1.2', componentCode: '1', label: '1.2 Preparación de Clase', matrixLabel: 'Preparación de Clase', requiresCourse: false },
  { code: '1.3', componentCode: '1', label: '1.3 Preparación de Examen', matrixLabel: 'Preparación de Examen', requiresCourse: false },
  { code: '1.4', componentCode: '1', label: '1.4 Tutorías Académicas', matrixLabel: 'Tutorías Académicas', requiresCourse: false },
  { code: '1.5', componentCode: '1', label: '1.5 Prácticas de Experimentación (PAE)', matrixLabel: 'Prácticas de Experimentación (PAE)', requiresCourse: true },
  { code: '1.8', componentCode: '1', label: '1.8 Titulación', matrixLabel: 'Titulación', requiresCourse: false },
  // 2.- Investigación
  { code: '2.1', componentCode: '2', label: '2.1 Básica', matrixLabel: 'Básica', requiresCourse: false },
  { code: '2.2', componentCode: '2', label: '2.2 Avanzada', matrixLabel: 'Avanzada', requiresCourse: false },
  { code: '2.3', componentCode: '2', label: '2.3 Otros Proyectos', matrixLabel: 'Otros Proyectos', requiresCourse: false },
  { code: '2.4', componentCode: '2', label: '2.4 Doctorados', matrixLabel: 'Doctorados', requiresCourse: false },
  // 3.- Vinculación
  { code: '3.1', componentCode: '3', label: '3.1 Proyectos', matrixLabel: 'Proyectos', requiresCourse: false },
  { code: '3.2', componentCode: '3', label: '3.2 Programas', matrixLabel: 'Programas', requiresCourse: false },
  { code: '3.3', componentCode: '3', label: '3.3 Prácticas y Pasantías', matrixLabel: 'Prácticas y Pasantías', requiresCourse: false },
  { code: '3.4', componentCode: '3', label: '3.4 Educacion Continua', matrixLabel: 'Educacion Continua', requiresCourse: false },
  // 4.- Dirección y Gestión
  { code: '4.1', componentCode: '4', label: '4.1 Dirección', matrixLabel: 'Dirección', requiresCourse: false },
  { code: '4.2', componentCode: '4', label: '4.2 Gestión', matrixLabel: 'Gestión', requiresCourse: false },
  // 5.- Licencias y Permisos
  { code: '5.1', componentCode: '5', label: '5.1 Licencias y Permisos', matrixLabel: 'Licencias y Permisos', requiresCourse: false },
  // 6.- Feriados
  { code: '6.1', componentCode: '6', label: '6.1 Feriados', matrixLabel: 'Feriados', requiresCourse: false },
  // 7.- Actividades Extracurriculares
  { code: '7.1', componentCode: '7', label: '7.1 Seminarios', matrixLabel: 'Seminarios', requiresCourse: false },
  { code: '7.2', componentCode: '7', label: '7.2 Talleres', matrixLabel: 'Talleres', requiresCourse: false },
  { code: '7.3', componentCode: '7', label: '7.3 Casas Abiertas', matrixLabel: 'Casas Abiertas', requiresCourse: false },
  { code: '7.4', componentCode: '7', label: '7.4 Conferencias', matrixLabel: 'Conferencias', requiresCourse: false },
  { code: '7.5', componentCode: '7', label: '7.5 Charlas', matrixLabel: 'Charlas', requiresCourse: false },
];

export const TEACHING_METHODS: string[] = [
  'Aprendizaje basado en problemas (ABP)',
  'Aprendizaje basado en proyectos (ABPro)',
  'Aprendizaje basado en retos',
  'Estudio de casos',
  'Clase invertida',
  'Aprendizaje cooperativo',
  'Gamificación',
  'Clase magistral participativa',
  'Demostración práctica guiada',
  'Simulación / roles',
  'Seminario / Debate estructurado',
  'ABP',
  'ABPro',
];

export const SOFT_SKILLS: string[] = [
  'Adaptación al cambio',
  'Alfabetización digital',
  'Trabajo en equipo',
  'Toma de decisiones',
  'Pensamiento crítico',
  'Comunicación efectiva/asertiva',
  'Liderazgo',
  'Resolución de problemas',
  'Gestión del tiempo',
  'Inteligencia emocional',
];

export const DIDACTIC_TECHNIQUES: string[] = [
  'Estudio de caso',
  'Debate académico',
  'Mesa redonda',
  'Taller/laboratorio',
  'Portafolio',
  'Lluvia de ideas',
  'Mapa conceptual',
  'Presentaciones orales',
  'Simulaciones',
  'Rúbrica de coevaluación',
  'Preguntas socráticas',
  'Organizador gráfico',
  'Práctica guiada en software',
  'Foro de discusión',
];

export const OBSERVATION_PRESETS: string[] = [
  'Clase Regular',
  'Evaluación',
  'Tutoría académica',
  'Práctica formativa',
  'Actividad de refuerzo',
  'Recuperación de clase',
  'Otra actividad académica',
];

export const TIME_SLOTS: string[] = Array.from({ length: 15 }, (_, i) => {
  const h = i + 7; // 07:00..21:00 (15 franjas, última 21:00-22:00)
  return `${String(h).padStart(2, '0')}:00`;
});

export const DAY_NAMES: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  0: 'Domingo',
};

export const DAY_SHORT: Record<number, string> = {
  1: 'Lun',
  2: 'Mar',
  3: 'Mié',
  4: 'Jue',
  5: 'Vie',
  6: 'Sáb',
  0: 'Dom',
};

export const MONTH_NAMES: Record<string, string> = {
  '2026-10': 'Octubre 2026',
  '2026-11': 'Noviembre 2026',
  '2026-12': 'Diciembre 2026',
  '2027-01': 'Enero 2027',
  '2027-02': 'Febrero 2027',
};

export const ACADEMIC_MONTHS = ['2026-10', '2026-11', '2026-12', '2027-01', '2027-02'];

export const ROLE_LABELS: Record<string, string> = {
  director_carrera: 'Director de Carrera',
  encargado_carga: 'Encargado de Carga',
  director_area: 'Director de Área',
  docente: 'Docente',
  estudiante: 'Estudiante',
};

export function getActivitiesByComponent(componentCode: string): ActivityOption[] {
  return ACTIVITIES.filter((a) => a.componentCode === componentCode);
}

export function activityRequiresCourse(activityCode: string): boolean {
  return activityCode === '1.1' || activityCode === '1.5';
}

export function calcHours(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  return Math.max(0, Math.round(((eh * 60 + em - (sh * 60 + sm)) / 60) * 100) / 100);
}



export const OCTOBER_WEEK_COLUMNS = [
  { key: 'prev1', label: 'SEM. PREVIA', desde: '01/10/2026', hasta: '03/10/2026', startIso: '2026-10-01', endIso: '2026-10-03', isTeaching: false },
  { key: 'prev2', label: 'SEM. PREVIA', desde: '05/10/2026', hasta: '10/10/2026', startIso: '2026-10-05', endIso: '2026-10-10', isTeaching: false },
  { key: 'w1', label: 'SEMANA 1', desde: '12/10/2026', hasta: '17/10/2026', startIso: '2026-10-12', endIso: '2026-10-17', isTeaching: true },
  { key: 'w2', label: 'SEMANA 2', desde: '19/10/2026', hasta: '24/10/2026', startIso: '2026-10-19', endIso: '2026-10-24', isTeaching: true },
  { key: 'w3', label: 'SEMANA 3', desde: '26/10/2026', hasta: '31/10/2026', startIso: '2026-10-26', endIso: '2026-10-31', isTeaching: true },
] as const;

export function getOctoberWeekKey(iso: string): 'prev1' | 'prev2' | 'w1' | 'w2' | 'w3' {
  if (iso <= '2026-10-04') return 'prev1';
  if (iso <= '2026-10-11') return 'prev2';
  if (iso <= '2026-10-18') return 'w1';
  if (iso <= '2026-10-25') return 'w2';
  return 'w3';
}
export function getOctoberWeekGroup(iso: string): 'previa' | 'w1' | 'w2' | 'w3' {
  if (iso < '2026-10-12') return 'previa';
  if (iso <= '2026-10-18') return 'w1';
  if (iso <= '2026-10-25') return 'w2';
  return 'w3';
}
export function formatHoursDecimal(val: number): string {
  const safe = Number.isFinite(val) ? val : 0;
  return safe.toFixed(1).replace('.', ',');
}
export function formatHoursHHMM(val: number): string {
  const safe = Number.isFinite(val) ? Math.max(0, val) : 0;
  const totalMinutes = Math.round(safe * 60);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return String(h) + ':' + String(m).padStart(2, '0');
}
