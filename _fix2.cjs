const fs=require('fs');
function R(p, arr){ let s=fs.readFileSync(p,'utf8'); for(const [a,b] of arr) s=s.split(a).join(b); fs.writeFileSync(p,s,'utf8'); console.log('ok',p); }

R('src/views/PlanningView.tsx', [
  ["PlanificaciA3n mensual de octubre 2026 conforme al formato DAC-AC-F2-003. Consulta o cambia el docente desde{' '}", "Planificación mensual de octubre 2026 conforme al formato DAC-AC-F2-003. Consulta o cambia el docente desde{' '}"],
  ["PlanificaciA3n mensual de octubre 2026", "Planificación mensual de octubre 2026"],
  ['PlanificaciA3n', 'Planificación']
]);

R('src/views/ActivitySummaryView.tsx', [
  ['Resumen de Actividades', 'Resumen de Actividades'],
  ['Consolidado mensual calculado automA�ticamente en vivo desde Mi PlanificaciA3n.', 'Consolidado mensual calculado automáticamente en vivo desde Mi Planificación.'],
  ['Vista de consulta en solo lectura.', 'Vista de consulta en solo lectura.'],
  ['A� Solo lectura', '· Solo lectura'],
]);

R('src/views/MetricsView.tsx', [
  ['Mis MActricas','Mis Métricas'],
  ['Seguimiento de horas, avance del sA-labo y verificaciones anA3nimas de','Seguimiento de horas, avance del sílabo y verificaciones anónimas de'],
  ['(d.dedication || \'Docente\')','(d.dedication || \'Docente\')'],
]);

R('src/views/DocentesView.tsx', [
  ['MActricas','Métricas'],
  ['PlanificaciA3n (solo lectura)','Planificación (solo lectura)'],
  ['inspecciA3n en vivo de su planificaciA3n semanal.','inspección en vivo de su planificación semanal.'],
  ['A� Solo lectura','· Solo lectura'],
]);

R('src/views/TeacherStatsView.tsx', [
  ['EstadA-sticas Docentes','Estadísticas Docentes'],
  ['estadA-sticas docentes','estadísticas docentes'],
  ['PlanificaciA3n (solo lectura)','Planificación (solo lectura)'],
  ['MActricas','Métricas'],
  ['mActricas','métricas'],
  ['sA-labo','sílabo'],
  ['SA-labo','Sílabo'],
  ['A�','·'],
  ['Comparativa porcentual justa entre TC (40 h), MT (20 h) y TP (12 h). Datos anA3nimos y en solo lectura.','Comparativa porcentual justa entre TC (40 h), MT (20 h) y TP (12 h). Datos anónimos y en solo lectura.'],
]);

R('src/views/CalendarView.tsx', [
  ['PlanificaciA3n docente','Planificación docente'],
  ['Independencia de Guayaquil','Independencia de Guayaquil'],
]);

R('src/components/MonthlyPlanTable.tsx', [
  ['PlanificaciA3n','Planificación'],
  ['A�','·'],
  ['ManualA�mA�ltiple','Manual·múltiple'],
  ['ManualA�elegir','Manual·elegir'],
  ['ManualA�texto','Manual·texto'],
  ['PrecargadoA�editable','Precargado·editable'],
  ['Resumen mensual de horas por Componente (1�?"7) A� Octubre 2026','Resumen mensual de horas por Componente (1–7) · Octubre 2026'],
  ['Horas Acumuladas por Componente','Horas Acumuladas por Componente'],
  ['Registro diario/semanal y resumen por componente A� PerA-odo','Registro diario/semanal y resumen por componente · Período'],
  ['Consolidado Acumulado A� PerA-odo','Consolidado Acumulado · Período'],
  ['Octubre 2026 con valores reales; otros meses en estado Pendiente','Octubre 2026 con valores reales; otros meses en estado Pendiente'],
  ['Contenido por Semana','Contenido por Semana'],
  ['Actividad / Feriado','Actividad / Feriado'],
  ['Seleccionar...','Seleccionar...'],
]);

R('src/components/ActivitySummaryTable.tsx', [
  ['PlanificaciA3n','Planificación'],
  ['A�','·'],
  ['PerA-odo','Período'],
  ['A�o','Año'],
]);

R('src/components/ExportReportModal.tsx', [
  ['A�','·'],
  ['InformaciA3n agregada A� Sin identidad estudiantil','Información agregada · Sin identidad estudiantil'],
  ['Vista previa imprimible �?"','Vista previa imprimible —'],
  ['diA�logo de impresiA3n','diálogo de impresión'],
]);

R('src/data/seedData.ts', [
  ['Independencia de Guayaquil','Independencia de Guayaquil'],
  ['PlanificaciA3n docente','Planificación docente'],
  ['Inicio de clases','Inicio de clases'],
]);

R('src/views/ImportView.tsx', [
  ['SA-labos','Sílabos'],['SA-labo','Sílabo'],['sA-labo','sílabo'],['sA-labos','sílabos'],
  ['A�','·'],['�?"','—'],['DA-a','Día'],['CA3digo','Código'],['cA3digo','código'],['matrA-cula','matrícula'],
  ['CAccdula','Cédula'],['cAcdula','cédula'],['vA�lido','válido'],['importaciA3n','importación'],['ImportaciA3n','Importación'],
]);

R('src/views/UsersView.tsx', [
  ['A�','·'],['DirecciA3n','Dirección'],['�rea','Área'],
]);
R('src/views/MySyllabiView.tsx', [
  ['A�','·'],['DirecciA3n','Dirección'],['�rea','Área'],['SA-labo','Sílabo'],['SA-labos','Sílabos'],['sA-labo','sílabo']
]);
R('src/views/MyCoursesView.tsx', [
  ['A�','·'],['�?"','—'],['PlanificaciA3n','Planificación'],['verificaciA3n','verificación'],['anA3nima','anónima']
]);
R('src/views/SyllabusFullView.tsx', [
  ['A�','·'],['�?"','—'],['SA-labo','Sílabo'],['sA-labo','sílabo'],
  ['PlanificaciA3n','Planificación'],['EvaluaciA3n','Evaluación'],['DescripciA3n','Descripción'],['descripciA3n','descripción'],
  ['CrA�ditos','Créditos'],['AcadAcmico','Académico'],['acadAcmico','académico'],['BAsica','Básica'],['bAsica','básica'],
  ['EpistemologA-a','Epistemología'],['MetodolA3g','Metodolog'],['TAccnica','Técnica'],['tAccnica','técnica'],
  ['didA�ctica','didáctica'],['DidA�ctica','Didáctica'],['BibliografA-a','Bibliografía'],['bibliografA-a','bibliografía'],
  ['PrA�cticas','Prácticas'],['prA�cticas','prácticas'],['CA3digo','Código'],['cA3digo','código'],
  ['RA�brica','Rúbrica'],['MActodo','Método'],['mActodo','método'],['PerA-odo','Período'],
  ['A�ticas','éticas'],['A�tica','Ética'],['F�sica','Física'],['f�sica','física'],['FAsica','Física'],
  ['CaracterizaciA3n','Caracterización'],['VinculaciA3n','Vinculación'],['Gestio�n','Gestión'],
]);

R('src/components/SyllabusModal.tsx', [
  ['SA-labo','Sílabo'],['sA-labo','sílabo'],['A�','·'],['�?"','—'],['PlanificaciA3n','Planificación'],
  ['EvaluaciA3n','Evaluación'],['DescripciA3n','Descripción'],['AcadAcmico','Académico'],['BAsica','Básica'],
  ['EpistemologA-a','Epistemología'],['MetodolA3g','Metodolog'],['TAccnica','Técnica'],['didA�ctica','didáctica'],
  ['BibliografA-a','Bibliografía'],['PrA�cticas','Prácticas'],['CA3digo','Código'],['RA�brica','Rúbrica'],
  ['MActodo','Método'],['PerA-odo','Período'],['A�ticas','éticas'],['A�tica','Ética'],['FAsica','Física'],['CaracterizaciA3n','Caracterización'],
]);

R('src/context/AppContext.tsx', [
  ['PlanificaciA3n','Planificación'],['A�','·'],['SA-labo','Sílabo'],['sA-labo','sílabo'],
  ['aA�adido','añadido'],['AA�adido','Añadido'],['anA3nimo','anónimo'],['anA3nima','anónima'],
  ['VerificaciA3n anA3nima registrada.','Verificación anónima registrada.'],
  ['matriculado','matriculado'],['Matriculado','Matriculado'],
  ['No se encontrA3','No se encontró'],['Ya estA�s','Ya estás'],
  ['Guardado correctamente.','Guardado correctamente.'],
  ['Bloque eliminado.','Bloque eliminado.'],
  ['Datos restablecidos al estado inicial.','Datos restablecidos al estado inicial.'],
]);
