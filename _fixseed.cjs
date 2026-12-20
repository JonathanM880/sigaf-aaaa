const fs=require('fs');
const p='C:/Users/user/Downloads/sigaf beta 1/src/data/seedData.ts';
let s=fs.readFileSync(p,'utf8');
const reps=[
['EvaluaciA3n','Evaluación'],['A�o','Año'],['fin de aA o','fin de año'],['ExA menes','Exámenes'],['acadAcmicas','académicas'],
['estratAcgico','estratégico'],['clasificaciA3n','clasificación'],['producciA3n','producción'],['combinaciA3n','combinación'],
['informaciA3n','información'],['decisiA3n','decisión'],['aplicaciA3n','aplicación'],['IdentificaciA3n','Identificación'],
['integraciA3n','integración'],['PlaneaciA3n','Planeación'],['alineaciA3n','alineación'],['organizaciA3n','organización'],
['MetodolA3gica','Metodológica'],['DefiniciA3n','Definición'],['IntroducciA3n','Introducción'],['mA-tricos','métricos'],
['ProgramaciA3n','Programación'],['Programaci�n','Programación'],['funciA3n','función'],['atenciA3n','atención'],
['RevisiA3n','Revisión'],['comisiA3n','comisión'],['CoordinaciA3n','Coordinación'],['descripciA3n','descripción'],
['CapacitaciA3n','Capacitación'],['planificaciA3n','planificación'],['gestiA3n','gestión'],['InvestigaciA3n','Investigación'],
['SesiA3n','Sesión'],['preparaciA3n','preparación'],['lA-mite','límite'],['DiseA�o metodolA3gico','Diseño metodológico'],
['DiseA�o','Diseño'],['diseA�o','diseño'],['dise�ar','diseñar'],['acadAcmico','académico'],['AcadAcmico','Académico'],
['PrA!ctica','Práctica'],['prA!ctica','práctica'],['pA�blica','pública'],['P��blica','Pública'],['P�blica','Pública'],
['A�ea','Área'],['A�rea','Área'],['bA!sicos','básicos'],['bA!sica','básica'],['B��sica','Básica'],['B�sica','Básica'],
['EspecA-ficas','Específicas'],['prA!cticas','prácticas'],['investigaciA3n','investigación'],
['secciA3n','sección'],['tA-cnica','técnica'],['tA�cnica','técnica'],['nA�mero','número'],['N�mero','Número'],
['DescripciA3n','Descripción'],['descripciA3n','descripción'],['C�digo','Código'],['c�digo','código'],
['C�dula','Cédula'],['c�dula','cédula'],['Gesti�n','Gestión'],['Direcci�n','Dirección'],['Administraci�n','Administración'],
['Comunicaci�n','Comunicación'],['Planificaci�n','Planificación'],['Per�odo','Período'],['v�lido','válido'],
['matr�cula','matrícula'],['importaci�n','importación'],['Importaci�n','Importación'],['selecci�n','selección'],
['categorA-a','categoría'],['CategorA-a','Categoría'],['S�bado','Sábado'],['Mi�rcoles','Miércoles'],['Mi�','Mié'],
['Acad�mico','Académico'],['A�o','Año'],['A�',' '],['PAE  ','PAE — '],['PAE -','PAE —'],
['Educaci�n','Educación'],['Pol�ticas','Políticas'],['cr�tico','crítico'],['l�gica','lógica'],
['metodol�gico','metodológico'],['Estad�stica','Estadística'],['Contabilidad de Gesti�n','Contabilidad de Gestión'],
['Gesti�n de Proyectos','Gestión de Proyectos'],
];
for(const [a,b] of reps){ s=s.split(a).join(b); }
s=s.replace(/A\?o/g,'Año').replace(/A�/g,'').replace(/\uFFFD/g,'');
fs.writeFileSync(p,s,'utf8'); console.log('ok');
