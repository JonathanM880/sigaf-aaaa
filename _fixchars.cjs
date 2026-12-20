const fs = require('fs');
const files = [
  'src/components/MonthlyPlanTable.tsx','src/components/ActivitySummaryTable.tsx','src/utils/octoberWeeks.ts',
  'src/data/seedData.ts','src/views/CalendarView.tsx','src/views/ImportView.tsx','src/views/MetricsView.tsx',
  'src/views/PlanningView.tsx','src/components/RoleSelectorScreen.tsx','src/components/Sidebar.tsx',
  'src/components/TopBar.tsx','src/components/DocenteMetricsPanel.tsx','src/components/ExportReportModal.tsx',
  'src/views/TeacherStatsView.tsx','src/views/DocentesView.tsx','src/views/ActivitySummaryView.tsx','src/data/catalogs.ts',
  'src/context/AppContext.tsx','src/types/index.ts'
];
for (const f of files) {
  const p = `C:/Users/user/Downloads/sigaf beta 1/${f}`;
  if (!fs.existsSync(p)) continue;
  let s = fs.readFileSync(p, 'utf8');
  // common mojibake sequences
  s = s.replace(/A\uFFFD\?"|A\uFFFD\?\"|�\?"|�\?\"/g, '—');
  s = s.replace(/�?" /g, '— ');
  s = s.replace(/ �?" /g, ' — ');
  s = s.replace(/A�/g, '·');
  s = s.replace(/Per�odo/g, 'Período');
  s = s.replace(/perder�n/g, 'perderán');
  s = s.replace(/�Restablecer/g, '¿Restablecer');
  s = s.replace(/S�bado/g, 'Sábado');
  s = s.replace(/Mi�/g, 'Mié');
  s = s.replace(/N�\?ez|N��ez/g, 'Núñez');
  s = s.replace(/Andr�s/g, 'Andrés');
  s = s.replace(/Sof�a/g, 'Sofía');
  s = s.replace(/Sebasti�n/g, 'Sebastián');
  s = s.replace(/G�mez/g, 'Gómez');
  s = s.replace(/Comunicaci�n/g, 'Comunicación');
  s = s.replace(/Informaci�n/g, 'Información');
  s = s.replace(/Direcci�n/g, 'Dirección');
  s = s.replace(/Gesti�n/g, 'Gestión');
  s = s.replace(/Vinculaci�n/g, 'Vinculación');
  s = s.replace(/Investigaci�n/g, 'Investigación');
  s = s.replace(/Planificaci�n/g, 'Planificación');
  s = s.replace(/Evaluaci�n/g, 'Evaluación');
  s = s.replace(/Acad�mico/g, 'Académico');
  s = s.replace(/acad�mico/g, 'académico');
  s = s.replace(/Titulaci�n/g, 'Titulación');
  s = s.replace(/Impartici�n/g, 'Impartición');
  s = s.replace(/Pr�cticas/g, 'Prácticas');
  s = s.replace(/pr�cticas/g, 'prácticas');
  s = s.replace(/Pr�ctica/g, 'Práctica');
  s = s.replace(/pr�ctica/g, 'práctica');
  s = s.replace(/B�sica/g, 'Básica');
  s = s.replace(/b�sica/g, 'básica');
  s = s.replace(/P�blica/g, 'Pública');
  s = s.replace(/p�blica/g, 'pública');
  s = s.replace(/P�blico/g, 'Público');
  s = s.replace(/p�blico/g, 'público');
  s = s.replace(/Categor�a/g, 'Categoría');
  s = s.replace(/R�gimen/g, 'Régimen');
  s = s.replace(/r�gimen/g, 'régimen');
  s = s.replace(/D�a/g, 'Día');
  s = s.replace(/d�a/g, 'día');
  s = s.replace(/C�digo/g, 'Código');
  s = s.replace(/c�digo/g, 'código');
  s = s.replace(/C�dula/g, 'Cédula');
  s = s.replace(/c�dula/g, 'cédula');
  s = s.replace(/M�tricas/g, 'Métricas');
  s = s.replace(/m�tricas/g, 'métricas');
  s = s.replace(/Estad�sticas/g, 'Estadísticas');
  s = s.replace(/estad�sticas/g, 'estadísticas');
  s = s.replace(/S�labo/g, 'Sílabo');
  s = s.replace(/s�labo/g, 'sílabo');
  s = s.replace(/S�labos/g, 'Sílabos');
  s = s.replace(/s�labos/g, 'sílabos');
  s = s.replace(/A�o/g, 'Año');
  s = s.replace(/a�o/g, 'año');
  s = s.replace(/Educaci�n/g, 'Educación');
  s = s.replace(/educaci�n/g, 'educación');
  s = s.replace(/Administraci�n/g, 'Administración');
  s = s.replace(/administraci�n/g, 'administración');
  s = s.replace(/verificaci�n/g, 'verificación');
  s = s.replace(/Verificaci�n/g, 'Verificación');
  s = s.replace(/an�nima/g, 'anónima');
  s = s.replace(/an�nimo/g, 'anónimo');
  s = s.replace(/T�cnica/g, 'Técnica');
  s = s.replace(/t�cnica/g, 'técnica');
  s = s.replace(/Cap�tulo/g, 'Capítulo');
  s = s.replace(/cap�tulo/g, 'capítulo');
  s = s.replace(/R�brica/g, 'Rúbrica');
  s = s.replace(/r�brica/g, 'rúbrica');
  s = s.replace(/M�todo/g, 'Método');
  s = s.replace(/m�todo/g, 'método');
  s = s.replace(/l�gica/g, 'lógica');
  s = s.replace(/L�gica/g, 'Lógica');
  s = s.replace(/An�lisis/g, 'Análisis');
  s = s.replace(/an�lisis/g, 'análisis');
  s = s.replace(/Dise�o/g, 'Diseño');
  s = s.replace(/dise�o/g, 'diseño');
  s = s.replace(/B�squeda/g, 'Búsqueda');
  s = s.replace(/b�squeda/g, 'búsqueda');
  s = s.replace(/espec�fic/g, 'específic');
  s = s.replace(/Metodol�g/g, 'Metodológ');
  s = s.replace(/metodol�g/g, 'metodológ');
  s = s.replace(/estrat�g/g, 'estratég');
  s = s.replace(/tecnol�g/g, 'tecnológ');
  s = s.replace(/caracter�st/g, 'característ');
  s = s.replace(/diagn�st/g, 'diagnóst');
  s = s.replace(/estad�st/g, 'estadíst');
  s = s.replace(/num�ric/g, 'numéric');
  s = s.replace(/gr�fic/g, 'gráfic');
  s = s.replace(/�rea/g, 'Área');
  s = s.replace(/�/g, ''); // last-resort strip stray replacement chars
  fs.writeFileSync(p, s, 'utf8');
  console.log('fixed', f);
}
