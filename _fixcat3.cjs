const fs=require('fs');
let s=fs.readFileSync('src/data/catalogs.ts','utf8');
s=s.replace("export interface ActivityOption2 extends ActivityOption { matrixLabel?: string; }\n",'');
fs.writeFileSync('src/data/catalogs.ts',s,'utf8'); console.log('ok');
