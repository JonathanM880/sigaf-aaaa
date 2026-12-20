import { Career, CareerCode, Syllabus, SyllabusUnit, SyllabusWeekContent } from '../types';

export const SEED_CAREERS: Career[] = [
  {
    code: 'AE',
    name: 'Administración de Empresas',
    modality: 'Presencial',
    faculty: 'Facultad de Ciencias Administrativas',
    semesters: 9,
  },
  {
    code: 'DAE',
    name: 'Administración de Empresas',
    modality: 'Distancia',
    faculty: 'Facultad de Ciencias Administrativas',
    semesters: 9,
  },
  {
    code: 'AP',
    name: 'Administración Pública',
    modality: 'Presencial',
    faculty: 'Facultad de Ciencias Administrativas',
    semesters: 9,
  },
  {
    code: 'DAP',
    name: 'Administración Pública',
    modality: 'Distancia',
    faculty: 'Facultad de Ciencias Administrativas',
    semesters: 9,
  },
  {
    code: 'CA',
    name: 'Contabilidad y Auditoría',
    modality: 'Presencial',
    faculty: 'Facultad de Ciencias Administrativas',
    semesters: 9,
  },
  {
    code: 'DCA',
    name: 'Contabilidad y Auditoría',
    modality: 'Distancia',
    faculty: 'Facultad de Ciencias Administrativas',
    semesters: 9,
  },
];

function buildWeekMap(units: SyllabusUnit[], hoursDoc = 2, hoursPrac = 2, hoursAuto = 4): SyllabusWeekContent[] {
  const result: SyllabusWeekContent[] = [];
  for (const unit of units) {
    unit.weeks.forEach((week, idx) => {
      const topicObj = unit.topics[idx % unit.topics.length];
      result.push({
        week,
        unitNumber: unit.number,
        topic: `${topicObj.code} ${topicObj.title}`,
        subtopics: topicObj.subtopics,
        learningOutcome: unit.learningOutcome,
        hoursDocencia: hoursDoc,
        hoursPractica: hoursPrac,
        hoursAutonomo: hoursAuto,
      });
    });
  }
  return result.sort((a, b) => a.week - b.week);
}

const DEP07PCL01_UNITS: SyllabusUnit[] = [
  {
    number: 1,
    title: 'Fundamentos de los Sistemas de Información en las Organizaciones',
    weeks: [1, 2, 3, 4],
    learningOutcome:
      'Analiza el rol estratégico de los sistemas de información y su alineación con los objetivos empresariales en entornos digitales.',
    topics: [
      {
        code: '1.1',
        title: 'Rol estratégico de los SIG',
        subtopics: [
          '1.1.1 Dato, información y conocimiento organizacional',
          '1.1.2 Dimensiones organizacional, administrativa y tecnológica',
          '1.1.3 Transformación digital en empresas ecuatorianas',
        ],
      },
      {
        code: '1.2',
        title: 'Tipos de sistemas empresariales',
        subtopics: [
          '1.2.1 Sistemas de procesamiento de transacciones (TPS)',
          '1.2.2 Sistemas de información gerencial (MIS) y soporte a decisiones (DSS)',
          '1.2.3 Sistemas para ejecutivos (ESS) e integración de datos',
        ],
      },
      {
        code: '1.3',
        title: 'Ventaja competitiva y estrategia',
        subtopics: [
          '1.3.1 Fuerzas competitivas de Porter aplicadas a TI',
          '1.3.2 Cadena de valor y automatización de procesos clave',
          '1.3.3 Alineación entre plan estratégico y arquitectura TI',
        ],
      },
      {
        code: '1.4',
        title: 'Aspectos éticos y gobierno de TI',
        subtopics: [
          '1.4.1 Privacidad y Ley Orgánica de Protección de Datos Personales',
          '1.4.2 Derechos digitales y responsabilidad corporativa',
          '1.4.3 Evaluación del caso de estudio de la Unidad 1',
        ],
      },
    ],
  },
  {
    number: 2,
    title: 'Infraestructura Tecnológica y Gestión de Datos',
    weeks: [5, 6, 7, 8],
    learningOutcome:
      'Evalúa arquitecturas de infraestructura tecnológica y modelos de bases de datos orientados a la integridad y disponibilidad de la información gerencial.',
    topics: [
      {
        code: '2.1',
        title: 'Infraestructura de TI y computación en la nube',
        subtopics: [
          '2.1.1 Componentes de hardware, software y plataformas',
          '2.1.2 Modelos IaaS, PaaS y SaaS para PYMEs',
          '2.1.3 Criterios de costos y escalabilidad tecnológica',
        ],
      },
      {
        code: '2.2',
        title: 'Bases de datos relacionales y modelado',
        subtopics: [
          '2.2.1 Conceptos de entidad, atributo y relación',
          '2.2.2 Normalización y calidad de datos maestros',
          '2.2.3 Integridad referencial y diccionarios de datos',
        ],
      },
      {
        code: '2.3',
        title: 'Inteligencia de negocios y analítica',
        subtopics: [
          '2.3.1 Data warehouses y data marts departamentales',
          '2.3.2 Tableros de control (KPIs) y visualización ejecutiva',
          '2.3.3 Introducción a la minería de datos aplicada',
        ],
      },
      {
        code: '2.4',
        title: 'Redes, conectividad y evaluación parcial',
        subtopics: [
          '2.4.1 Redes corporativas, VPN y acceso remoto seguro',
          '2.4.2 Integración de APIs en sistemas administrativos',
          '2.4.3 Repaso integrador y evaluación sumativa 1',
        ],
      },
    ],
  },
  {
    number: 3,
    title: 'Aplicaciones Empresariales e Integración de Procesos',
    weeks: [9, 10, 11, 12],
    learningOutcome:
      'Propone soluciones de integración mediante sistemas ERP, CRM y SCM que optimicen los flujos de valor y la relación con clientes.',
    topics: [
      {
        code: '3.1',
        title: 'Sistemas de planificación de recursos (ERP)',
        subtopics: [
          '3.1.1 Módulos financieros, talento humano y operaciones',
          '3.1.2 Criterios de selección de ERP en el mercado local',
          '3.1.3 Gestión del cambio durante la implementación',
        ],
      },
      {
        code: '3.2',
        title: 'Gestión de la cadena de suministro (SCM)',
        subtopics: [
          '3.2.1 Trazabilidad y coordinación con proveedores',
          '3.2.2 Sistemas de planificación de demanda e inventarios',
          '3.2.3 Indicadores logísticos y nivel de servicio',
        ],
      },
      {
        code: '3.3',
        title: 'Gestión de relaciones con clientes (CRM)',
        subtopics: [
          '3.3.1 CRM operativo y CRM analítico',
          '3.3.2 Embudo comercial, retención y experiencia de cliente',
          '3.3.3 Automatización de marketing y canales digitales',
        ],
      },
      {
        code: '3.4',
        title: 'Comercio electrónico y pagos digitales',
        subtopics: [
          '3.4.1 Modelos B2B, B2C y marketplaces regionales',
          '3.4.2 Facturación electrónica y pasarelas de pago',
          '3.4.3 Taller práctico de arquitectura de integración',
        ],
      },
    ],
  },
  {
    number: 4,
    title: 'Seguridad, Gestión de Proyectos TI y Toma de Decisiones',
    weeks: [13, 14, 15, 16],
    learningOutcome:
      'Diseña un plan de gestión de proyectos y control de seguridad informática para garantizar la continuidad operativa del negocio.',
    topics: [
      {
        code: '4.1',
        title: 'Seguridad y control de sistemas de información',
        subtopics: [
          '4.1.1 Amenazas, vulnerabilidades y gestión de riesgos',
          '4.1.2 Controles generales, de aplicación y respaldo',
          '4.1.3 Plan de continuidad del negocio (BCP) y recuperación',
        ],
      },
      {
        code: '4.2',
        title: 'Gestión de proyectos de sistemas',
        subtopics: [
          '4.2.1 Levantamiento de requerimientos funcionales',
          '4.2.2 Metodologías predictivas y ágiles (Scrum)',
          '4.2.3 Estimación de cronograma, presupuesto y ROI',
        ],
      },
      {
        code: '4.3',
        title: 'Auditoría y calidad del software',
        subtopics: [
          '4.3.1 Indicadores de desempeño y acuerdos de nivel de servicio (SLA)',
          '4.3.2 Pruebas de aceptación de usuario (UAT)',
          '4.3.3 Documentación y transferencia de conocimiento',
        ],
      },
      {
        code: '4.4',
        title: 'Sustentación de proyecto integrador',
        subtopics: [
          '4.4.1 Presentación de propuesta de solución SIG',
          '4.4.2 Defensa técnica de indicadores e impacto financiero',
          '4.4.3 Cierre académico y retroalimentación final',
        ],
      },
    ],
  },
];

const DEP02CON01_UNITS: SyllabusUnit[] = [
  {
    number: 1,
    title: 'Fundamentos de la Contabilidad de Costos',
    weeks: [1, 2, 3, 4],
    learningOutcome:
      'Diferencia los conceptos de costo, gasto y pérdida e identifica los elementos del costo de producción en empresas industriales y de servicios.',
    topics: [
      {
        code: '1.1',
        title: 'Naturaleza y clasificación de los costos',
        subtopics: [
          '1.1.1 Diferencia entre contabilidad financiera y de costos',
          '1.1.2 Costos fijos, variables, directos e indirectos',
          '1.1.3 Estado de costos de producción y ventas',
        ],
      },
      {
        code: '1.2',
        title: 'Elementos del costo de producción',
        subtopics: [
          '1.2.1 Materia prima directa e indirecta',
          '1.2.2 Mano de obra directa e indirecta',
          '1.2.3 Costos indirectos de fabricación (CIF)',
        ],
      },
      {
        code: '1.3',
        title: 'Control y valoración de materiales',
        subtopics: [
          '1.3.1 Ciclo de compras, recepción y requisición',
          '1.3.2 Métodos de valoración: promedio ponderado y FIFO',
          '1.3.3 Registro contable en kárdex',
        ],
      },
      {
        code: '1.4',
        title: 'Registro de nómina industrial',
        subtopics: [
          '1.4.1 Beneficios sociales y aportes al IESS en Ecuador',
          '1.4.2 Tarjetas de tiempo y distribución de mano de obra',
          '1.4.3 Taller práctico de integración de la Unidad 1',
        ],
      },
    ],
  },
  {
    number: 2,
    title: 'Costos Indirectos de Fabricación y Costeo por Órdenes',
    weeks: [5, 6, 7, 8],
    learningOutcome:
      'Aplica tasas predeterminadas de CIF y elabora hojas de costos por órdenes de producción para determinar costos unitarios reales.',
    topics: [
      {
        code: '2.1',
        title: 'Presupuesto y tasa predeterminada de CIF',
        subtopics: [
          '2.1.1 Bases de asignación: horas MOD, horas máquina, unidades',
          '2.1.2 CIF aplicados frente a CIF reales',
          '2.1.3 Tratamiento de sobre y subaplicación',
        ],
      },
      {
        code: '2.2',
        title: 'Sistema de costos por órdenes de producción',
        subtopics: [
          '2.2.1 Características de empresas que aplican costeo por órdenes',
          '2.2.2 Diseño y llenado de la hoja de costos',
          '2.2.3 Liquidación de órdenes y asiento de cierre',
        ],
      },
      {
        code: '2.3',
        title: 'Departamentalización de CIF',
        subtopics: [
          '2.3.1 Departamentos productivos y de servicios',
          '2.3.2 Método directo y escalonado de asignación',
          '2.3.3 Cálculo de tasas departamentales',
        ],
      },
      {
        code: '2.4',
        title: 'Integración y evaluación parcial',
        subtopics: [
          '2.4.1 Caso integral de costeo por órdenes',
          '2.4.2 Elaboración de estados financieros de manufactura',
          '2.4.3 Evaluación sumativa 1',
        ],
      },
    ],
  },
  {
    number: 3,
    title: 'Sistema de Costos por Procesos',
    weeks: [9, 10, 11, 12],
    learningOutcome:
      'Determina la producción equivalente y el costo unitario departamental bajo el sistema de costos por procesos continuos.',
    topics: [
      {
        code: '3.1',
        title: 'Flujo físico y unidades equivalentes',
        subtopics: [
          '3.1.1 Características de la producción en serie',
          '3.1.2 Inventarios iniciales y finales en proceso',
          '3.1.3 Cálculo de producción equivalente por elemento',
        ],
      },
      {
        code: '3.2',
        title: 'Informe de costo de producción',
        subtopics: [
          '3.2.1 Método promedio ponderado en procesos',
          '3.2.2 Transferencias entre departamentos sucesivos',
          '3.2.3 Unidades perdidas normales y anormales',
        ],
      },
      {
        code: '3.3',
        title: 'Costeo conjunto y subproductos',
        subtopics: [
          '3.3.1 Punto de separación y costos conjuntos',
          '3.3.2 Método de unidades físicas y valor de mercado',
          '3.3.3 Registro contable de subproductos',
        ],
      },
      {
        code: '3.4',
        title: 'Caso aplicado industrial',
        subtopics: [
          '3.4.1 Modelado de procesos en hoja de cálculo',
          '3.4.2 Análisis de variaciones de eficiencia',
          '3.4.3 Revisión de taller colaborativo',
        ],
      },
    ],
  },
  {
    number: 4,
    title: 'Costeo Estándar, Directo y Análisis CVU',
    weeks: [13, 14, 15, 16],
    learningOutcome:
      'Utiliza herramientas de costeo directo y punto de equilibrio para apoyar la fijación de precios y la toma de decisiones gerenciales.',
    topics: [
      {
        code: '4.1',
        title: 'Costeo estándar y análisis de variaciones',
        subtopics: [
          '4.1.1 Estándares de precio y cantidad',
          '4.1.2 Variaciones de materiales y mano de obra',
          '4.1.3 Interpretación gerencial de desviaciones',
        ],
      },
      {
        code: '4.2',
        title: 'Costeo directo frente a costeo absorbente',
        subtopics: [
          '4.2.1 Margen de contribución unitario y total',
          '4.2.2 Conciliación de utilidades entre ambos métodos',
          '4.2.3 Impacto tributario según normativa vigente',
        ],
      },
      {
        code: '4.3',
        title: 'Relación Costo-Volumen-Utilidad (CVU)',
        subtopics: [
          '4.3.1 Punto de equilibrio en unidades y dólares',
          '4.3.2 Mezcla de productos y margen de seguridad',
          '4.3.3 Simulación de escenarios de precios',
        ],
      },
      {
        code: '4.4',
        title: 'Cierre y presentación de caso final',
        subtopics: [
          '4.4.1 Diagnóstico de costos de una empresa local',
          '4.4.2 Recomendaciones de optimización de márgenes',
          '4.4.3 Evaluación final de aprendizajes',
        ],
      },
    ],
  },
];

const COM101_UNITS: SyllabusUnit[] = [
  {
    number: 1,
    title: 'Fundamentos de la Comunicación Académica',
    weeks: [1, 2, 3, 4],
    learningOutcome:
      'Aplica los elementos y barreras de la comunicación humana en contextos académicos y profesionales.',
    topics: [
      {
        code: '1.1',
        title: 'Proceso comunicativo y funciones del lenguaje',
        subtopics: [
          '1.1.1 Elementos del circuito de la comunicación',
          '1.1.2 Barreras semánticas, psicológicas y organizacionales',
          '1.1.3 Registro formal e informal en el ámbito universitario',
        ],
      },
      {
        code: '1.2',
        title: 'Comprensión lectora crítica',
        subtopics: [
          '1.2.1 Estrategias de prelectura, lectura y poslectura',
          '1.2.2 Identificación de tesis, argumentos e ideas secundarias',
          '1.2.3 Lectura inferencial de textos administrativos',
        ],
      },
      {
        code: '1.3',
        title: 'Normativa ortográfica y sintáctica',
        subtopics: [
          '1.3.1 Acentuación, puntuación y signos auxiliares',
          '1.3.2 Concordancia gramatical y vicios del lenguaje',
          '1.3.3 Precisión léxica en informes técnicos',
        ],
      },
      {
        code: '1.4',
        title: 'Escucha activa y comunicación no verbal',
        subtopics: [
          '1.4.1 Kinésica, proxémica y paralingüística',
          '1.4.2 Retroalimentación asertiva en equipos',
          '1.4.3 Taller integrador Unidad 1',
        ],
      },
    ],
  },
  {
    number: 2,
    title: 'Redacción de Textos Académicos y Normas APA',
    weeks: [5, 6, 7, 8],
    learningOutcome:
      'Produce párrafos cohesivos, ensayos cortos y resúmenes ejecutivos respetando normas de citación académica.',
    topics: [
      {
        code: '2.1',
        title: 'Estructura y cohesión del párrafo',
        subtopics: [
          '2.1.1 Conectores lógicos y progresión temática',
          '2.1.2 Párrafos expositivos, argumentativos y descriptivos',
          '2.1.3 Revisión y edición de estilo',
        ],
      },
      {
        code: '2.2',
        title: 'Normas APA 7.ª edición',
        subtopics: [
          '2.2.1 Citas textuales y parafraseo responsable',
          '2.2.2 Lista de referencias bibliográficas',
          '2.2.3 Integridad académica y prevención de plagio',
        ],
      },
      {
        code: '2.3',
        title: 'El ensayo académico',
        subtopics: [
          '2.3.1 Planificación y esquema de argumentos',
          '2.3.2 Introducción, desarrollo y conclusión',
          '2.3.3 Coevaluación de borradores',
        ],
      },
      {
        code: '2.4',
        title: 'Evaluación parcial de redacción',
        subtopics: [
          '2.4.1 Entrega y retroalimentación de ensayo',
          '2.4.2 Corrección de errores frecuentes',
          '2.4.3 Evaluación sumativa 1',
        ],
      },
    ],
  },
  {
    number: 3,
    title: 'Redacción Empresarial e Informes Ejecutivos',
    weeks: [9, 10, 11, 12],
    learningOutcome:
      'Redacta documentos administrativos claros y concisos conforme a protocolos institucionales.',
    topics: [
      {
        code: '3.1',
        title: 'Correspondencia corporativa y pública',
        subtopics: [
          '3.1.1 Oficio, memorando y circular institucional',
          '3.1.2 Correo electrónico profesional efectivo',
          '3.1.3 Claridad, cortesía y síntesis ejecutiva',
        ],
      },
      {
        code: '3.2',
        title: 'Actas, informes técnicos y resúmenes',
        subtopics: [
          '3.2.1 Estructura de un informe de gestión',
          '3.2.2 Presentación textual de tablas y hallazgos',
          '3.2.3 Redacción de conclusiones y recomendaciones',
        ],
      },
      {
        code: '3.3',
        title: 'Currículo y comunicación para empleabilidad',
        subtopics: [
          '3.3.1 Hoja de vida de alto impacto',
          '3.3.2 Carta de presentación y perfil profesional',
          '3.3.3 Entrevista laboral simulada',
        ],
      },
      {
        code: '3.4',
        title: 'Taller de comunicación institucional',
        subtopics: [
          '3.4.1 Análisis de casos de comunicación interna',
          '3.4.2 Redacción colaborativa de comunicado',
          '3.4.3 Revisión de portafolio',
        ],
      },
    ],
  },
  {
    number: 4,
    title: 'Oratoria y Presentaciones Profesionales',
    weeks: [13, 14, 15, 16],
    learningOutcome:
      'Expone argumentos y resultados ante audiencias académicas con seguridad, estructura y apoyos visuales sobrios.',
    topics: [
      {
        code: '4.1',
        title: 'Planificación del discurso oral',
        subtopics: [
          '4.1.1 Análisis de la audiencia y propósito',
          '4.1.2 Técnicas de apertura y cierre memorables',
          '4.1.3 Manejo de tiempo y ritmo vocal',
        ],
      },
      {
        code: '4.2',
        title: 'Diseño de apoyos visuales',
        subtopics: [
          '4.2.1 Principios de legibilidad y jerarquía visual',
          '4.2.2 Storytelling con datos',
          '4.2.3 Errores frecuentes en presentaciones',
        ],
      },
      {
        code: '4.3',
        title: 'Debate y argumentación oral',
        subtopics: [
          '4.3.1 Refutación respetuosa basada en evidencia',
          '4.3.2 Gestión de preguntas difíciles',
          '4.3.3 Práctica de panel grupal',
        ],
      },
      {
        code: '4.4',
        title: 'Presentación final integrada',
        subtopics: [
          '4.4.1 Sustentación de tema administrativo',
          '4.4.2 Evaluación con rúbrica oral',
          '4.4.3 Cierre del período',
        ],
      },
    ],
  },
];

const AP501_UNITS: SyllabusUnit[] = [
  {
    number: 1,
    title: 'Marco Normativo de las Finanzas Públicas',
    weeks: [1, 2, 3, 4],
    learningOutcome:
      'Interpreta el marco constitucional y el Código Orgánico de Planificación y Finanzas Públicas (COPLAFIP) aplicado al sector público ecuatoriano.',
    topics: [
      {
        code: '1.1',
        title: 'Fundamentos de economía y finanzas públicas',
        subtopics: [
          '1.1.1 Rol económico del Estado y bienes públicos',
          '1.1.2 Política fiscal y sostenibilidad presupuestaria',
          '1.1.3 Estructura del Presupuesto General del Estado (PGE)',
        ],
      },
      {
        code: '1.2',
        title: 'Normativa COPLAFIP y rectoría financiera',
        subtopics: [
          '1.2.1 Principios del Sistema Nacional de Finanzas Públicas',
          '1.2.2 Competencias del Ministerio de Economía y Finanzas',
          '1.2.3 Reglas fiscales y endeudamiento responsable',
        ],
      },
      {
        code: '1.3',
        title: 'Clasificador presupuestario de ingresos y gastos',
        subtopics: [
          '1.3.1 Ingresos permanentes y no permanentes',
          '1.3.2 Gastos corrientes, de inversión y de capital',
          '1.3.3 Ejercicios de codificación presupuestaria',
        ],
      },
      {
        code: '1.4',
        title: 'Articulación planificación-presupuesto',
        subtopics: [
          '1.4.1 Plan Nacional de Desarrollo y POA institucional',
          '1.4.2 Indicadores de desempeño presupuestario',
          '1.4.3 Taller práctico Unidad 1',
        ],
      },
    ],
  },
  {
    number: 2,
    title: 'Ciclo Presupuestario Público',
    weeks: [5, 6, 7, 8],
    learningOutcome:
      'Analiza las fases de programación, formulación, aprobación y ejecución del presupuesto en entidades públicas.',
    topics: [
      {
        code: '2.1',
        title: 'Programación y formulación presupuestaria',
        subtopics: [
          '2.1.1 Directrices presupuestarias y techos fiscales',
          '2.1.2 Estructura programática y metas físicas',
          '2.1.3 Caso práctico de proforma institucional',
        ],
      },
      {
        code: '2.2',
        title: 'Aprobación y ejecución presupuestaria',
        subtopics: [
          '2.2.1 Certificaciones, compromisos y devengado',
          '2.2.2 Reformas y traspasos de crédito',
          '2.2.3 Uso del sistema eSIGEF',
        ],
      },
      {
        code: '2.3',
        title: 'Seguimiento, evaluación y clausura',
        subtopics: [
          '2.3.1 Cédulas presupuestarias y niveles de ejecución',
          '2.3.2 Análisis de subejecución y cuellos de botella',
          '2.3.3 Informe de cierre fiscal',
        ],
      },
      {
        code: '2.4',
        title: 'Evaluación parcial aplicada',
        subtopics: [
          '2.4.1 Revisión de cédulas reales de GADs',
          '2.4.2 Retroalimentación de taller',
          '2.4.3 Evaluación sumativa 1',
        ],
      },
    ],
  },
  {
    number: 3,
    title: 'Tesorería, Contabilidad Gubernamental y Contratación',
    weeks: [9, 10, 11, 12],
    learningOutcome:
      'Aplica criterios de gestión de caja fiscal y normas de control previo al gasto en procesos de contratación pública.',
    topics: [
      {
        code: '3.1',
        title: 'Gestión de tesorería pública',
        subtopics: [
          '3.1.1 Cuenta Única del Tesoro Nacional',
          '3.1.2 Flujo de caja y programación financiera',
          '3.1.3 Gestión de anticipos y garantías',
        ],
      },
      {
        code: '3.2',
        title: 'Contabilidad gubernamental',
        subtopics: [
          '3.2.1 Principios y catálogo general de cuentas',
          '3.2.2 Asociación contable-presupuestaria',
          '3.2.3 Estados financieros del sector público',
        ],
      },
      {
        code: '3.3',
        title: 'Finanzas en la contratación pública (SERCOP)',
        subtopics: [
          '3.3.1 Plan Anual de Contratación (PAC)',
          '3.3.2 Disponibilidad presupuestaria y control previo',
          '3.3.3 Liquidación económica de contratos',
        ],
      },
      {
        code: '3.4',
        title: 'Estudio de caso en GAD municipal',
        subtopics: [
          '3.4.1 Diagnóstico de ingresos propios y transferencias',
          '3.4.2 Sostenibilidad de servicios públicos',
          '3.4.3 Presentación de avances',
        ],
      },
    ],
  },
  {
    number: 4,
    title: 'Endeudamiento, Transparencia y Control Fiscal',
    weeks: [13, 14, 15, 16],
    learningOutcome:
      'Evalúa riesgos fiscales, sostenibilidad de deuda pública y mecanismos de rendición de cuentas ciudadana.',
    topics: [
      {
        code: '4.1',
        title: 'Gestión de deuda pública y riesgos fiscales',
        subtopics: [
          '4.1.1 Deuda interna y externa: perfiles y servicio',
          '4.1.2 Pasivos contingentes y límites legales',
          '4.1.3 Indicadores de solvencia fiscal',
        ],
      },
      {
        code: '4.2',
        title: 'Control interno y auditoría gubernamental',
        subtopics: [
          '4.2.1 Normas de Control Interno de la CGE',
          '4.2.2 Exámenes especiales de ejecución presupuestaria',
          '4.2.3 Responsabilidades administrativas y civiles',
        ],
      },
      {
        code: '4.3',
        title: 'Transparencia y rendición de cuentas',
        subtopics: [
          '4.3.1 LOTAIP y portales de datos fiscales abiertos',
          '4.3.2 Presupuestos participativos locales',
          '4.3.3 Informe ejecutivo ciudadano',
        ],
      },
      {
        code: '4.4',
        title: 'Sustentación de caso integrador',
        subtopics: [
          '4.4.1 Exposición de análisis financiero institucional',
          '4.4.2 Recomendaciones de mejora presupuestaria',
          '4.4.3 Cierre del período',
        ],
      },
    ],
  },
];

const DEFAULT_EVAL = [
  { component: 'Evaluación formativa — Trabajo individual', weightPoints: 6, detail: 'Talleres, controles de lectura y ejercicios prácticos.' },
  { component: 'Evaluación formativa — Trabajo grupal', weightPoints: 5, detail: 'Estudios de caso, proyectos colaborativos y exposiciones.' },
  { component: 'Evaluación sumativa 1 (Semana 8–9)', weightPoints: 4, detail: 'Prueba escrita / práctica de las Unidades 1 y 2.' },
  { component: 'Evaluación sumativa final (Semana 17)', weightPoints: 5, detail: 'Examen integrador y sustentación de proyecto.' },
];

export const CORE_SYLLABI: Syllabus[] = [
  {
    code: 'DEP07PCL01',
    subjectName: 'Sistemas de Información Gerencial',
    careerCodes: ['AE', 'DAE'],
    semester: 7,
    credits: 3,
    hoursTotal: 144,
    locked: false,
    generalObjective:
      'Desarrollar capacidades analíticas y estratégicas para evaluar, diseñar e implementar sistemas de información gerencial que optimicen los procesos de negocio y respalden la toma de decisiones en las organizaciones.',
    prerequisites: 'Administración de Operaciones · Estadística Aplicada',
    corequisites: 'Dirección Estratégica',
    units: DEP07PCL01_UNITS,
    weekMap: buildWeekMap(DEP07PCL01_UNITS, 2, 2, 5),
    evaluation: DEFAULT_EVAL,
    bibliography: {
      basic: [
        'Laudon, K. C., & Laudon, J. P. (2022). Sistemas de información gerencial (16.ª ed.). Pearson Educación.',
        'O’Brien, J. A., & Marakas, G. M. (2020). Sistemas de información gerencial. McGraw-Hill.',
      ],
      complementary: [
        'Stair, R., & Reynolds, G. (2021). Principios de sistemas de información. Cengage Learning.',
        'Ley Orgánica de Protección de Datos Personales del Ecuador (Registro Oficial Suplemento 459, 2021).',
      ],
    },
    areaDirectorCedula: '1711223344',
  },
  {
    code: 'DEP02CON01',
    subjectName: 'Contabilidad de Costos',
    careerCodes: ['AE', 'DAE'],
    semester: 2,
    credits: 4,
    hoursTotal: 160,
    locked: false,
    generalObjective:
      'Aplicar sistemas de acumulación, registro y control de costos de producción para determinar el costo unitario y respaldar la fijación de precios y la toma de decisiones gerenciales.',
    prerequisites: 'Contabilidad General',
    corequisites: 'Matemática Financiera',
    units: DEP02CON01_UNITS,
    weekMap: buildWeekMap(DEP02CON01_UNITS, 3, 2, 5),
    evaluation: DEFAULT_EVAL,
    bibliography: {
      basic: [
        'Polimeni, R., Fabozzi, F., & Adelberg, A. (2019). Contabilidad de costos: Conceptos y aplicaciones. McGraw-Hill.',
        'Horngren, C., Datar, S., & Rajan, M. (2021). Contabilidad de costos: Un enfoque gerencial (16.ª ed.). Pearson.',
      ],
      complementary: [
        'Zapata Sánchez, P. (2020). Contabilidad de costos: Herramienta para la toma de decisiones. Alfaomega.',
      ],
    },
    areaDirectorCedula: '1711223344',
  },
  {
    code: 'COM101',
    subjectName: 'Comunicación Oral y Escrita',
    careerCodes: ['CA', 'DCA'],
    semester: 1,
    credits: 2,
    hoursTotal: 96,
    locked: true,
    generalObjective:
      'Fortalecer las competencias de lectura crítica, redacción académica e institucional y expresión oral efectiva aplicadas a la formación profesional en ciencias administrativas y contables.',
    prerequisites: 'Ninguno',
    corequisites: 'Metodología de la Investigación',
    units: COM101_UNITS,
    weekMap: buildWeekMap(COM101_UNITS, 2, 1, 3),
    evaluation: DEFAULT_EVAL,
    bibliography: {
      basic: [
        'American Psychological Association. (2020). Manual de publicaciones de la APA (7.ª ed.). Manual Moderno.',
        'Cassany, D. (2018). La cocina de la escritura. Anagrama.',
      ],
      complementary: [
        'Real Academia Española. (2019). Ortografía de la lengua española. Espasa.',
      ],
    },
    areaDirectorCedula: '1711223344',
  },
  {
    code: 'AP501',
    subjectName: 'Administración Financiera Pública',
    careerCodes: ['AP', 'DAP'],
    semester: 5,
    credits: 3,
    hoursTotal: 144,
    locked: false,
    generalObjective:
      'Comprender y aplicar la normativa y herramientas del ciclo presupuestario, tesorería y control fiscal en las instituciones del sector público ecuatoriano.',
    prerequisites: 'Finanzas Públicas Básicas · Presupuesto Público',
    corequisites: 'Contratación Pública',
    units: AP501_UNITS,
    weekMap: buildWeekMap(AP501_UNITS, 2, 2, 5),
    evaluation: DEFAULT_EVAL,
    bibliography: {
      basic: [
        'Código Orgánico de Planificación y Finanzas Públicas (COPLAFIP). Asamblea Nacional del Ecuador.',
        'Musgrave, R., & Musgrave, P. (2019). Hacienda pública teórica y aplicada. McGraw-Hill.',
      ],
      complementary: [
        'Ministerio de Economía y Finanzas del Ecuador. (2025). Directrices de programación y formulación presupuestaria.',
      ],
    },
    areaDirectorCedula: '1711223344',
  },
];

// Subject templates per career family and semester (3 subjects per semester)
const AE_CURRICULUM: Record<number, { code: string; name: string }[]> = {
  1: [
    { code: 'ADM101', name: 'Fundamentos de Administración' },
    { code: 'CON101', name: 'Contabilidad General' },
    { code: 'MAT101', name: 'Matemática Aplicada a los Negocios' },
  ],
  2: [
    { code: 'DEP02CON01', name: 'Contabilidad de Costos' },
    { code: 'ECO201', name: 'Microeconomía Aplicada' },
    { code: 'MAT201', name: 'Matemática Financiera' },
  ],
  3: [
    { code: 'ADM301', name: 'Administración de Talento Humano' },
    { code: 'EST301', name: 'Estadística Descriptiva e Inferencial' },
    { code: 'ECO301', name: 'Macroeconomía y Coyuntura' },
  ],
  4: [
    { code: 'FIN401', name: 'Administración Financiera I' },
    { code: 'MKT401', name: 'Marketing Estratégico' },
    { code: 'DER401', name: 'Derecho Mercantil y Societario' },
  ],
  5: [
    { code: 'FIN501', name: 'Administración Financiera II' },
    { code: 'OPE501', name: 'Gestión de Operaciones' },
    { code: 'INV501', name: 'Investigación de Mercados' },
  ],
  6: [
    { code: 'PRE601', name: 'Presupuestos Empresariales' },
    { code: 'EST601', name: 'Estadística Aplicada' },
    { code: 'PRO601', name: 'Formulación y Evaluación de Proyectos' },
  ],
  7: [
    { code: 'DEP07PCL01', name: 'Sistemas de Información Gerencial' },
    { code: 'ADM701', name: 'Dirección Estratégica' },
    { code: 'COM701', name: 'Comercio Internacional' },
  ],
  8: [
    { code: 'EMP801', name: 'Emprendimiento e Innovación' },
    { code: 'AUD801', name: 'Auditoría Administrativa' },
    { code: 'ETI801', name: 'Ética y Responsabilidad Social' },
  ],
  9: [
    { code: 'TIT901', name: 'Trabajo de Integración Curricular' },
    { code: 'GOB901', name: 'Gobierno Corporativo' },
    { code: 'SIM901', name: 'Simulación de Negocios' },
  ],
};

const AP_CURRICULUM: Record<number, { code: string; name: string }[]> = {
  1: [
    { code: 'AP101', name: 'Teoría del Estado y Administración Pública' },
    { code: 'AP102', name: 'Derecho Constitucional' },
    { code: 'AP103', name: 'Fundamentos de Economía Pública' },
  ],
  2: [
    { code: 'AP201', name: 'Derecho Administrativo I' },
    { code: 'AP202', name: 'Contabilidad Pública Básica' },
    { code: 'AP203', name: 'Estadística Social' },
  ],
  3: [
    { code: 'AP301', name: 'Talento Humano en el Sector Público' },
    { code: 'AP302', name: 'Políticas Públicas I' },
    { code: 'AP303', name: 'Derecho Administrativo II' },
  ],
  4: [
    { code: 'AP401', name: 'Presupuesto Público' },
    { code: 'AP402', name: 'Planificación y Ordenamiento Territorial' },
    { code: 'AP403', name: 'Gobernanza y Participación Ciudadana' },
  ],
  5: [
    { code: 'AP501', name: 'Administración Financiera Pública' },
    { code: 'AP502', name: 'Contratación Pública' },
    { code: 'AP503', name: 'Gestión de Gobiernos Locales (GAD)' },
  ],
  6: [
    { code: 'AP601', name: 'Evaluación de Políticas Públicas' },
    { code: 'AP602', name: 'Gestión de Proyectos de Desarrollo' },
    { code: 'AP603', name: 'Tributación y Política Fiscal' },
  ],
  7: [
    { code: 'AP701', name: 'Control y Auditoría Gubernamental' },
    { code: 'AP702', name: 'Gobierno Abierto y Transformación Digital' },
    { code: 'AP703', name: 'Cooperación Internacional' },
  ],
  8: [
    { code: 'AP801', name: 'Modernización del Estado' },
    { code: 'AP802', name: 'Ética Pública y Transparencia' },
    { code: 'AP803', name: 'Resolución de Conflictos Públicos' },
  ],
  9: [
    { code: 'AP901', name: 'Trabajo de Integración Curricular Público' },
    { code: 'AP902', name: 'Alta Dirección Pública' },
    { code: 'AP903', name: 'Seminario de Reforma Institucional' },
  ],
};

const CA_CURRICULUM: Record<number, { code: string; name: string }[]> = {
  1: [
    { code: 'COM101', name: 'Comunicación Oral y Escrita' },
    { code: 'CA102', name: 'Contabilidad Básica y NIIF' },
    { code: 'CA103', name: 'Matemática para Contadores' },
  ],
  2: [
    { code: 'CA201', name: 'Contabilidad Intermedia' },
    { code: 'CA202', name: 'Legislación Laboral y Societaria' },
    { code: 'CA203', name: 'Matemática Financiera Contable' },
  ],
  3: [
    { code: 'CA301', name: 'Contabilidad Superior I' },
    { code: 'CA302', name: 'Costos Industriales' },
    { code: 'CA303', name: 'Estadística Aplicada a Auditoría' },
  ],
  4: [
    { code: 'CA401', name: 'Tributación I' },
    { code: 'CA402', name: 'Contabilidad Superior II' },
    { code: 'CA403', name: 'Control Interno COSO' },
  ],
  5: [
    { code: 'CA501', name: 'Tributación II' },
    { code: 'CA502', name: 'Fundamentos de Auditoría Financiera' },
    { code: 'CA503', name: 'Análisis de Estados Financieros' },
  ],
  6: [
    { code: 'CA601', name: 'Auditoría Financiera Aplicada' },
    { code: 'CA602', name: 'Contabilidad Bancaria y de Seguros' },
    { code: 'CA603', name: 'Finanzas Corporativas' },
  ],
  7: [
    { code: 'CA701', name: 'Auditoría de Gestión' },
    { code: 'CA702', name: 'Auditoría Tributaria' },
    { code: 'CA703', name: 'Peritaje Contable y Judicial' },
  ],
  8: [
    { code: 'CA801', name: 'Auditoría de Sistemas Informáticos' },
    { code: 'CA802', name: 'NIIF Avanzadas y Consolidación' },
    { code: 'CA803', name: 'Ética del Contador Público' },
  ],
  9: [
    { code: 'CA901', name: 'Trabajo de Integración Curricular Contable' },
    { code: 'CA902', name: 'Práctica de Auditoría Integral' },
    { code: 'CA903', name: 'Normativa Internacional de Aseguramiento' },
  ],
};

export function getCurriculumForCareer(careerCode: CareerCode): Record<number, { code: string; name: string }[]> {
  if (careerCode === 'AE' || careerCode === 'DAE') return AE_CURRICULUM;
  if (careerCode === 'AP' || careerCode === 'DAP') return AP_CURRICULUM;
  return CA_CURRICULUM;
}

function generateGenericSyllabus(
  code: string,
  subjectName: string,
  careerCodes: CareerCode[],
  semester: number
): Syllabus {
  const units: SyllabusUnit[] = [1, 2, 3, 4].map((u) => {
    const startW = (u - 1) * 4 + 1;
    const unitTitle =
      u === 1
        ? `Fundamentos y marco conceptual de ${subjectName}`
        : u === 2
        ? `Métodos y herramientas aplicadas`
        : u === 3
        ? `Análisis de casos y práctica profesional`
        : `Integración estratégica y proyecto final`;
    return {
      number: u,
      title: unitTitle,
      weeks: [startW, startW + 1, startW + 2, startW + 3],
      learningOutcome: `Aplica los principios de la Unidad ${u} de ${subjectName} en escenarios reales de la administración y los negocios.`,
      topics: [0, 1, 2, 3].map((i) => ({
        code: `${u}.${i + 1}`,
        title:
          u === 1 && i === 0
            ? 'Conceptos generales y alcance'
            : u === 4 && i === 3
            ? 'Sustentación de proyecto integrador'
            : `Contenido clave ${u}.${i + 1} de ${subjectName}`,
        subtopics: [
          `${u}.${i + 1}.1 Marco teórico y normativa aplicable`,
          `${u}.${i + 1}.2 Metodología y ejercicios guiados`,
          `${u}.${i + 1}.3 Revisión práctica de aprendizaje`,
        ],
      })),
    };
  });

  return {
    code,
    subjectName,
    careerCodes,
    semester,
    credits: 3,
    hoursTotal: 144,
    locked: false,
    generalObjective: `Desarrollar competencias técnicas y analíticas en ${subjectName} acordes al perfil de egreso del semestre ${semester}.`,
    prerequisites: semester > 1 ? `Asignaturas del semestre ${semester - 1}` : 'Ninguno',
    corequisites: 'Ninguno',
    units,
    weekMap: buildWeekMap(units, 2, 2, 5),
    evaluation: DEFAULT_EVAL,
    bibliography: {
      basic: [
        `Texto guía institucional UCE — ${subjectName} (Edición vigente).`,
        'Robbins, S., & Coulter, M. (2020). Administración. Pearson Educación.',
      ],
      complementary: [
        'Recursos digitales y bases científicas disponibles en el repositorio bibliográfico UCE.',
      ],
    },
  };
}

export function buildAllSeedSyllabi(): Syllabus[] {
  const map = new Map<string, Syllabus>();
  for (const s of CORE_SYLLABI) {
    map.set(s.code, s);
  }

  const families: { codes: CareerCode[]; cur: Record<number, { code: string; name: string }[]> }[] = [
    { codes: ['AE', 'DAE'], cur: AE_CURRICULUM },
    { codes: ['AP', 'DAP'], cur: AP_CURRICULUM },
    { codes: ['CA', 'DCA'], cur: CA_CURRICULUM },
  ];

  for (const fam of families) {
    for (let sem = 1; sem <= 9; sem++) {
      for (const item of fam.cur[sem]) {
        if (!map.has(item.code)) {
          map.set(item.code, generateGenericSyllabus(item.code, item.name, fam.codes, sem));
        }
      }
    }
  }

  return Array.from(map.values());
}

