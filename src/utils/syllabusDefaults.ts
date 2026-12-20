import { BibliographyEntry, CacesIndicator, Syllabus, SyllabusEvaluationItem } from '../types';

export const DEFAULT_CACES_INDICATORS: CacesIndicator[] = [
  { id: 'caces-1', label: 'Alineación con el perfil de egreso y competencias profesionales', present: true },
  { id: 'caces-2', label: 'Articulación con investigación formativa o científica', present: true },
  { id: 'caces-3', label: 'Vinculación con la sociedad / casos del entorno ecuatoriano', present: true },
  { id: 'caces-4', label: 'Enfoque intercultural, igualdad de género y derechos humanos', present: true },
  { id: 'caces-5', label: 'Uso de tecnologías digitales y entornos virtuales de aprendizaje', present: true },
  { id: 'caces-6', label: 'Integración de habilidades blandas y ética profesional', present: true },
  { id: 'caces-7', label: 'Evaluación con rúbricas, retroalimentación y mejora continua', present: true },
];

export const DEFAULT_EVALUATION_20: SyllabusEvaluationItem[] = [
  {
    component: 'Evaluación formativa — Individual',
    percent: 35,
    weightPoints: 7,
    detail: 'Talleres individuales, controles de lectura, resolución de casos y participación en aula.',
  },
  {
    component: 'Evaluación formativa — Grupal',
    percent: 25,
    weightPoints: 5,
    detail: 'Trabajo colaborativo, exposiciones, informes técnicos y aprendizaje basado en proyectos.',
  },
  {
    component: 'Evaluación sumativa final 1',
    percent: 10,
    weightPoints: 2,
    detail: 'Prueba estructurada o práctica correspondiente a las Unidades 1 y 2.',
  },
  {
    component: 'Evaluación sumativa final 2',
    percent: 30,
    weightPoints: 6,
    detail: 'Examen integrador y sustentación de proyecto final (Unidades 3 y 4).',
  },
];

export const DEFAULT_NORMATIVE = {
  etica:
    'Todo trabajo académico deberá observar principios de honestidad intelectual y citación APA 7.ª edición. El plagio o suplantación se sanciona conforme al Código de Ética de la Universidad Central del Ecuador.',
  becas:
    'La UCE mantiene programas de becas y ayudas económicas por rendimiento académico, condición socioeconómica y mérito deportivo/cultural a través de la Dirección de Bienestar Universitario.',
  violenciaGenero:
    'La Facultad aplica el Protocolo de Prevención y Atención en casos de Violencia Sexual, Acoso y Discriminación por razones de Género. Cualquier denuncia puede canalizarse confidencialmente en Bienestar Universitario.',
  seguroEstudiantil:
    'Los estudiantes matriculados legalmente cuentan con cobertura de seguro estudiantil de accidentes personales durante actividades académicas presenciales, salidas de campo y prácticas preprofesionales.',
};

function parseBibString(raw: string, idx: number, prefix: string): BibliographyEntry {
  const yearMatch = raw.match(/\((\d{4})\)/);
  const year = yearMatch ? yearMatch[1] : '2022';
  const beforeYear = yearMatch ? raw.slice(0, yearMatch.index).trim().replace(/\.$/, '') : raw.split('.')[0];
  const afterYear = yearMatch ? raw.slice((yearMatch.index || 0) + yearMatch[0].length).replace(/^\.\s*/, '') : raw;
  const parts = afterYear.split('.');
  const title = (parts[0] || raw).trim();
  const editorial = (parts.slice(1).join('.').trim() || 'Editorial Universitaria').replace(/\.$/, '');
  const isVirtual = /ley|registro|repositorio|digital|ecuador|cge|mef/i.test(raw);
  return {
    id: `${prefix}-${idx + 1}`,
    author: beforeYear || 'Autor institucional',
    year,
    title,
    editorial,
    format: isVirtual ? 'Virtual' : 'Física',
    url: isVirtual ? 'https://www.uce.edu.ec/' : 'https://repositorio.uce.edu.ec/',
  };
}

/**
 * Returns a complete, normalized copy of a syllabus so the full-screen viewer
 * and full editor always have every real institutional field populated cleanly.
 */
export function normalizeSyllabus(raw: Syllabus): Syllabus {
  const hoursACD = raw.hoursACD ?? Math.round(raw.hoursTotal * 0.25);
  const hoursAPE = raw.hoursAPE ?? Math.round(raw.hoursTotal * 0.25);
  const hoursAA = raw.hoursAA ?? Math.max(0, raw.hoursTotal - hoursACD - hoursAPE);

  const hasExact20Eval =
    raw.evaluation &&
    raw.evaluation.length === 4 &&
    raw.evaluation[0].percent !== undefined;

  const evaluation = hasExact20Eval ? raw.evaluation : DEFAULT_EVALUATION_20;

  const bibliographyStructured = raw.bibliographyStructured ?? {
    basic: raw.bibliography.basic.map((b, i) => parseBibString(b, i, 'bib-b')),
    complementary: raw.bibliography.complementary.map((b, i) => parseBibString(b, i, 'bib-c')),
  };

  const units = raw.units.map((u) => ({
    ...u,
    softSkills:
      u.softSkills && u.softSkills.length > 0
        ? u.softSkills
        : ['Pensamiento crítico', 'Trabajo en equipo', 'Comunicación efectiva'],
    hoursACD: u.hoursACD ?? Math.round(hoursACD / 4),
    hoursAPE: u.hoursAPE ?? Math.round(hoursAPE / 4),
    hoursAA: u.hoursAA ?? Math.round(hoursAA / 4),
  }));

  const weekMap = raw.weekMap.map((w) => ({
    ...w,
    activitiesACD:
      w.activitiesACD || 'Clase magistral participativa, análisis guiado y resolución de dudas.',
    activitiesAPE:
      w.activitiesAPE || 'Taller práctico aplicado en laboratorio o estudio de caso grupal.',
    activitiesAA:
      w.activitiesAA || 'Lectura previa del texto guía, resumen ejecutivo y ejercicios autónomos.',
    resources:
      w.resources || 'Aula virtual Moodle UCE, diapositivas, hoja de cálculo y lecturas PDF.',
  }));

  return {
    ...raw,
    hoursACD,
    hoursAPE,
    hoursAA,
    curricularUnit:
      raw.curricularUnit ||
      (raw.semester <= 3
        ? 'Unidad Básica'
        : raw.semester >= 8
        ? 'Unidad de Integración Curricular'
        : 'Unidad Profesional'),
    formationField:
      raw.formationField ||
      (raw.semester <= 2 ? 'Fundamentos Teóricos' : 'Praxis Profesional'),
    period: raw.period || '2026-2027',
    description:
      raw.description ||
      `La asignatura ${raw.subjectName} forma parte de la malla curricular de la Facultad de Ciencias Administrativas (nivel ${raw.semester}). Proporciona herramientas teóricas y prácticas para comprender, analizar y resolver problemas organizacionales reales con criterio técnico y ético.`,
    specificObjectives:
      raw.specificObjectives && raw.specificObjectives.length > 0
        ? raw.specificObjectives
        : [
            `Comprender los fundamentos conceptuales y normativos de ${raw.subjectName}.`,
            'Aplicar metodologías e instrumentos técnicos en casos prácticos empresariales o públicos.',
            'Sustentar propuestas de mejora basadas en evidencia cuantitativa y criterio ético.',
          ],
    profileContribution:
      raw.profileContribution ||
      `Contribuye al desarrollo del pensamiento analítico, la gestión eficiente de recursos y la toma de decisiones fundamentada en contextos administrativos contemporáneos.`,
    generalLearningOutcome:
      raw.generalLearningOutcome ||
      `Integra los conocimientos de ${raw.subjectName} para diagnosticar situaciones reales y proponer soluciones viables acordes a los objetivos organizacionales.`,
    methodologies:
      raw.methodologies && raw.methodologies.length > 0
        ? raw.methodologies
        : [
            'Aprendizaje basado en problemas (ABP)',
            'Estudio de casos reales',
            'Aprendizaje colaborativo',
          ],
    strategies:
      raw.strategies && raw.strategies.length > 0
        ? raw.strategies
        : [
            'Activación de saberes previos',
            'Resolución guiada de ejercicios',
            'Retroalimentación formativa continua',
          ],
    teachingMethods:
      raw.teachingMethods && raw.teachingMethods.length > 0
        ? raw.teachingMethods
        : ['Inductivo–deductivo', 'Analítico–sintético', 'Clase magistral participativa'],
    didacticTechniques:
      raw.didacticTechniques && raw.didacticTechniques.length > 0
        ? raw.didacticTechniques
        : ['Mapa conceptual', 'Taller práctico', 'Debate estructurado', 'Exposición grupal'],
    resourcesList:
      raw.resourcesList && raw.resourcesList.length > 0
        ? raw.resourcesList
        : [
            'Plataforma Moodle UCE',
            'Proyector / pizarra interactiva',
            'Bases bibliográficas digitales',
            'Software de hoja de cálculo',
          ],
    cacesIndicators:
      raw.cacesIndicators && raw.cacesIndicators.length > 0
        ? raw.cacesIndicators
        : DEFAULT_CACES_INDICATORS.map((i) => ({ ...i })),
    evaluation,
    bibliographyStructured,
    normative: raw.normative || { ...DEFAULT_NORMATIVE },
    signatures: raw.signatures || {
      elaboratedBy: 'Cevallos Ortiz Diego Fernando — Director de Área',
      reviewedBy: 'Comisión Académica de Carrera FCA',
      approvedBy: 'Paredes Núñez Alejandro — Director de Carrera',
      approvalDate: '2026-10-05',
    },
    units,
    weekMap,
  };
}

