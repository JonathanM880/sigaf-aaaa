const fs=require('fs');
let s=fs.readFileSync('src/components/Sidebar.tsx','utf8');
const old = `  // estudiante
  return [
    mk('calendario', 'Calendario'),
    mk('mis_cursos', 'Mis Cursos'),
    mk('carreras', 'Carreras'),
  ];`;
if(s.includes(old)){
  s=s.replace(old, `  // estudiante
  return [
    mk('calendario', 'Calendario'),
    mk('carreras', 'Cursos'),
  ];`);
}
// Encargado de carga: "Calendario, Cursos, Carga e Importación" (use Cursos label)
s=s.replace("mk('carreras', 'Carreras'),\n  ];\n\n  // docente / director_area","mk('carreras', 'Cursos'),\n  ];\n\n  // docente / director_area");
// But need to be careful not to break director_carrera which should keep Carreras (current) + extra.
// Director carrera block:
s=s.replace(`  if (role === 'director_carrera') {
    return [
      ...base,
      mk('carreras', 'Carreras'),
      mk('docentes', 'Docentes'),` , `  if (role === 'director_carrera') {
    return [
      ...base,
      mk('carreras', 'Carreras'),
      mk('docentes', 'Docentes'),`); // keep
// encargado_carga block
s=s.replace(`  if (role === 'encargado_carga') {
    return [
      ...base,
      mk('carreras', 'Cursos'),
      mk('carga', 'Carga e Importación'),
    ];
  }`, `  if (role === 'encargado_carga') {
    return [
      ...base,
      mk('carreras', 'Cursos'),
      mk('carga', 'Carga e Importación'),
    ];
  }`);
fs.writeFileSync('src/components/Sidebar.tsx',s,'utf8');
console.log('ok');
console.log(s.includes("mk('mis_cursos'"));
