const fs=require('fs');
let s=fs.readFileSync('src/components/ActivitySummaryTable.tsx','utf8');
const reps=[
  ["01/10�?"03/10","01/10–03/10"],
  ["05/10�?"10/10","05/10–10/10"],
  ["12/10�?"17/10","12/10–17/10"],
  ["19/10�?"24/10","19/10–24/10"],
  ["26/10�?"31/10","26/10–31/10"],
  ["r.isHoliday ? 'FERIADO' : `${r.startTime}�?"${r.endTime}`","r.isHoliday ? 'FERIADO' : `${r.startTime}–${r.endTime}`"],
  ["r.activityCode || '�?"'","r.activityCode || '—'"],
  ["r.parallelId || '�?"'","r.parallelId || '—'"],
  ["r.observations || '�?"'","r.observations || '—'"],
  ["Reporte Mensual DAC-AC-F2-003 �?" Octubre 2026","Reporte Mensual DAC-AC-F2-003 — Octubre 2026"],
  ['PerA-odo','Período'],
  ['DedicaciA3n','Dedicación'],
  ['CategorA-a','Categoría'],
  ['RAcgimen','Régimen'],
  ["Resumen de Actividades �?" Mes de Octubre (7 Componentes)","Resumen de Actividades — Mes de Octubre (7 Componentes)"],
  ["{col.hasta}","{col.hasta}"],
  ["�?" ,","/* blank */"],
  ["totalPct} h","totalPct} h"],
  ["equivaldrA-a","equivaldría"],
  ["12�?"31 oct","12–31 oct"],
  ["Consolidado Acumulado �?" PerA-odo","Consolidado Acumulado — Período"],
  ["A� Firma del Docente","· Firma del Docente"],
  ["A� Solo lectura","· Solo lectura"],
  ["A� ","· "],
  ["�?"","—"],
  ["�?"","—"],
];
for(const [a,b] of reps) s=s.split(a).join(b);
fs.writeFileSync('src/components/ActivitySummaryTable.tsx',s,'utf8');
console.log('ok');
