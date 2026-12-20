const fs=require('fs');
let s=fs.readFileSync('src/components/Sidebar.tsx','utf8');
const old = "  // estudiante\n  return [\n    mk('calendario', 'Calendario'),\n    mk('mis_cursos', 'Mis Cursos'),\n    mk('carreras', 'Carreras'),\n  ];";
const neu = "  // estudiante\n  return [\n    mk('calendario', 'Calendario'),\n    mk('carreras', 'Cursos'),\n  ];";
if(!s.includes(old)){console.log('NOT FOUND'); process.exit(1);} 
fs.writeFileSync('src/components/Sidebar.tsx', s.replace(old,neu),'utf8'); console.log('ok');
