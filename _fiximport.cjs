const fs=require('fs');
const p='C:/Users/user/Downloads/sigaf beta 1/src/views/ImportView.tsx';
let s=fs.readFileSync(p,'utf8');
// Fix broken className quotes like className=�?"..."�?"  (mojibake quotes around attributes)
s = s.replace(/className=\uFFFD\?\"/g, 'className="');
s = s.replace(/\uFFFD\?\"/g, '"');
// also replace the broken sequences literally by char code patterns
s = s.split('className=\uFFFD?"').join('className="');
// Replace remaining garbled quote pairs: �?" ... �?"
s = s.replace(/�\?\"/g, '"');
s = s.replace(/�\?">/g, '">');
s = s.replace(/�\?"\s*\/>/g, '" />');
s = s.replace(/�\?"\s*>/g, '">');
// Replace the en-dash-ish garble
s = s.replace(/ �?" /g, ' — ');
s = s.replace(/�?" /g, '— ');
// Common text garbles
s = s.replace(/A�/g, '·');
s = s.replace(/DA-a/g, 'Día');
s = s.replace(/dA-a/g, 'día');
s = s.replace(/SA-labo/g, 'Sílabo');
s = s.replace(/sA-labo/g, 'sílabo');
s = s.replace(/S�bado/g, 'Sábado');
s = s.replace(/Mi�/g, 'Mié');
s = s.replace(/A�rea/g, 'Área');
s = s.replace(/C�digo/g, 'Código');
s = s.replace(/c�digo/g, 'código');
s = s.replace(/C�dula/g, 'Cédula');
s = s.replace(/c�dula/g, 'cédula');
s = s.replace(/Gesti�n/g, 'Gestión');
s = s.replace(/Direcci�n/g, 'Dirección');
s = s.replace(/Administraci�n/g, 'Administración');
s = s.replace(/Comunicaci�n/g, 'Comunicación');
s = s.replace(/Evaluaci�n/g, 'Evaluación');
s = s.replace(/Planificaci�n/g, 'Planificación');
s = s.replace(/Acad�mico/g, 'Académico');
s = s.replace(/P�blica/g, 'Pública');
s = s.replace(/A�o/g, 'Año');
s = s.replace(/B�sica/g, 'Básica');
s = s.replace(/Pr�ctica/g, 'Práctica');
s = s.replace(/pr�ctica/g, 'práctica');
s = s.replace(/v�lido/g, 'válido');
s = s.replace(/matr�cula/g, 'matrícula');
s = s.replace(/importaci�n/g, 'importación');
s = s.replace(/Importaci�n/g, 'Importación');
s = s.replace(/Per�odo/g, 'Período');
s = s.replace(/Descripci�n/g, 'Descripción');
s = s.replace(/n�mero/g, 'número');
s = s.replace(/N�mero/g, 'Número');
s = s.replace(/selecci�n/g, 'selección');
s = s.replace(/también/g, 'también');
s = s.replace(/�/g, ''); // last resort
fs.writeFileSync(p,s,'utf8');
console.log('ok');
