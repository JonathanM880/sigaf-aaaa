const fs=require('fs');
let s=fs.readFileSync('src/data/catalogs.ts','utf8');
// add matrixLabel to activities by duplicating label
s = s.replace(/(export const ACTIVITIES: ActivityOption\[\] = \[)/, `export interface ActivityOption2 extends ActivityOption { matrixLabel?: string; }
$1`);
// easier: inject matrixLabel per line
s = s.replace(/\{ code: '([^']+)', componentCode: '([^']+)', label: '([^']+)', requiresCourse: (true|false) \}/g, (m, code, comp, label, req)=>`{ code: '${code}', componentCode: '${comp}', label: '${label}', matrixLabel: '${label.replace(/^\d+\.\d+\s*/,"")}', requiresCourse: ${req} }`);
// update type
s = s.replace("export interface ActivityOption {\n  code: string;\n  componentCode: string;\n  label: string;\n  requiresCourse: boolean; // true only for 1.1 and 1.5\n}", "export interface ActivityOption {\n  code: string;\n  componentCode: string;\n  label: string;\n  matrixLabel: string;\n  requiresCourse: boolean; // true only for 1.1 and 1.5\n}");
// fix 3.4
s=s.replace("label: '3.4 Educacion Continua', matrixLabel: 'Educacion Continua'","label: '3.4 Educacion Continua', matrixLabel: 'Educacion Continua'");
fs.writeFileSync('src/data/catalogs.ts',s,'utf8');
console.log('ok');
