const fs=require('fs');
function fix(p, reps){
  let s=fs.readFileSync(p,'utf8');
  for(const [a,b] of reps) s=s.split(a).join(b);
  fs.writeFileSync(p,s,'utf8'); console.log('ok',p);
}
fix('src/components/RoleSelectorScreen.tsx',[
  ["Paredes NA�A�ez Alejandro A� Consulta y estadA-sticas","Paredes Núñez Alejandro · Consulta y estadísticas"],
  ["Herrera GA3mez SofA-a A� Horarios, cursos y carga","Herrera Gómez Sofía · Horarios, cursos y carga"],
  ["Cevallos Ortiz Diego Fernando A� MT 20 h + Dir. A?rea","Cevallos Ortiz Diego Fernando · MT 20 h + Dir. Área"],
  ["Mendoza Vera Carlos AndrAcs A� TC 40 h","Mendoza Vera Carlos Andrés · TC 40 h"],
  ["Paredes Mateo SebastiA�n A� VerificaciA3n anA3nima","Paredes Mateo Sebastián · Verificación anónima"],
  ['SIGAD A� FCA �?" UCE','SIGAD · FCA — UCE'],
  ['PerA-odo','Período'],
  ['A�','·'],
]);
fix('src/components/ProfileModal.tsx',[
  ['Nombramiento','Nombramiento'],
  ['contrataciA3n','contratación'],
  ['Modalidad de contrataciA3n','Modalidad de contratación'],
  ['Tiempo de dedicaciA3n','Tiempo de dedicación'],
  ['DedicaciA3n','Dedicación'],
  ['CategorA-a docente','Categoría docente'],
  ['CategorA-a','Categoría'],
  ['RAcgimen','Régimen'],
  ['h/semana','h/semana'],
  ['pA�g. 6','pág. 6'],
  ['pA�g. 7','pág. 7'],
  ['�?"','—'],
  ['A�','·'],
]);
fix('src/views/ActivitySummaryView.tsx',[
  ['calculado automA�ticamente en vivo desde Mi PlanificaciA3n.','calculado automáticamente en vivo desde Mi Planificación.'],
  ['A�','·'],
]);
fix('src/views/MetricsView.tsx',[
  ['Mis MActricas','Mis Métricas'],
  ['sA-labo','sílabo'],
  ['anA3nimas','anónimas'],
  ['A�','·'],
]);
