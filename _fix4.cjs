const fs=require('fs');
function R(p,a){let s=fs.readFileSync(p,'utf8'); for(const [x,y] of a) s=s.split(x).join(bFix(s,x,y)); fs.writeFileSync(p,s,'utf8'); console.log('ok',p);} 
function bFix(s,x,y){return s.split(x).join(y)}
const P='src/data/seedData.ts';
let s=fs.readFileSync(P,'utf8');
const reps=[
['Mendoza Vera Carlos AndrAcs','Mendoza Vera Carlos Andrés'],
['Cevallos Ortiz Diego Fernando','Cevallos Ortiz Diego Fernando'],
['Torres Andrade Valeria SofA-a','Torres Andrade Valeria Sofía'],
['Paredes NA�A�ez Alejandro','Paredes Núñez Alejandro'],
['Herrera GA3mez SofA-a','Herrera Gómez Sofía'],
['Paredes Mateo SebastiA�n','Paredes Mateo Sebastián'],
['LOES �?" Carrera y EscalafA3n','LOES'],
['LOES �?" Ocasional','LOES'],
['Sistemas de InformaciA3n Gerencial','Sistemas de Información Gerencial'],
['Contabilidad de Costos','Contabilidad de Costos'],
['ComunicaciA3n Oral y Escrita','Comunicación Oral y Escrita'],
['AdministraciA3n Financiera PA�blica','Administración Financiera Pública'],
['TeorA-a del Estado y AdministraciA3n PA�blica','Teoría del Estado y Administración Pública'],
['Lab-RedacciA3n','Lab-Redacción'],
['Lab-PA�blico 1','Lab-Público 1'],
['1�?"11 oct 2026','1–11 oct 2026'],
['PlanificaciA3n docente','Planificación docente'],
['PerA-odo de clases: 12 oct 2026 �?" 14 feb 2027','Período de clases: 12 oct 2026 – 14 feb 2027'],
['Inicio de clases','Inicio de clases'],
['Fin de clases','Fin de clases'],
['Evaluaciones Sumativa 1: 30 nov �?" 13 dic 2026','Evaluaciones Sumativa 1: 30 nov – 13 dic 2026'],
['Evaluaciones Finales: 15�?"21 feb 2027','Evaluaciones Finales: 15–21 feb 2027'],
['ExA�menes finales','Exámenes finales'],
['AA�o Nuevo','Año Nuevo'],
['FundaciA3n de Quito','Fundación de Quito'],
['DA-a de los Difuntos','Día de los Difuntos'],
['Mon�?"Sat','Lun–Sáb'],
['01�?"03, 05�?"10 oct','01–03, 05–10 oct'],
['12�?"31 oct','12–31 oct'],
['Apertura oficial de actividades acadAcmicas en todas las carreras de la FCA.','Apertura oficial de actividades académicas en todas las carreras de la FCA.'],
['EvaluaciA3n Sumativa 1','Evaluación Sumativa 1'],
['Receso docente de fin de aA�o','Receso docente de fin de año'],
['La semana del 28 dic al 3 ene no consume semana del sA-labo universal.','La semana del 28 dic al 3 ene no consume semana del sílabo universal.'],
['EvaluaciA3n sumativa final de las Unidades 3 y 4.','Evaluación sumativa final de las Unidades 3 y 4.'],
['ReuniA3n de inicio de perA-odo con coordinadores de A�rea �?" 10:00.','Reunión de inicio de período con coordinadores de área — 10:00.'],
['1.1 Rol estratAcgico de los SIG','1.1 Rol estratégico de los SIG'],
['1.2 Arquitectura y componentes TI','1.2 Arquitectura y componentes TI'],
['1.2 Elementos del costo de producciA3n','1.2 Elementos del costo de producción'],
['1.1 Naturaleza y clasificaciA3n de los costos','1.1 Naturaleza y clasificación de los costos'],
['1.2 TipologA-a textual acadAcmica','1.2 Tipología textual académica'],
['1.3 Infraestructura y bases de datos','1.3 Infraestructura y bases de datos'],
['1.1 Fundamentos de economA-a y finanzas pA�blicas','1.1 Fundamentos de economía y finanzas públicas'],
['Sílabos','Sílabos'],
['sílabo','sílabo'],
];
for(const [a,b] of reps){ s=s.split(a).join(b); }
fs.writeFileSync(P,s,'utf8');
console.log('ok');
