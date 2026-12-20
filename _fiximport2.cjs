const fs=require('fs');
const p='C:/Users/user/Downloads/sigaf beta 1/src/views/ImportView.tsx';
let s=fs.readFileSync(p,'utf8');
// Fix common broken quote+angle patterns produced by bad replacement
s = s.replace(/className=\"([^\"]*?)\?\?\"/g,'className="$1"');
s = s.replace(/className=\?\?\"/g,'className="');
s = s.replace(/\?\?\">/g,'">');
s = s.replace(/\?\?\" \/>/g,'" />');
s = s.replace(/\?\?\"/g,'"');
s = s.replace(/title=\"([^\"]*?)\?\?\"/g,'title="$1"');
s = s.replace(/placeholder=\"([^\"]*?)\?\?\"/g,'placeholder="$1"');
s = s.replace(/value=\?\?\"/g,'value="');
s = s.replace(/type=\"button\?\?\"/g,'type="button"');
s = s.replace(/type=\"submit\?\?\"/g,'type="submit"');
s = s.replace(/type=\"text\?\?\"/g,'type="text"');
s = s.replace(/rel=\?\?\"noreferrer\?\?\"/g,'rel="noreferrer"');
s = s.replace(/target=\?\?\"_blank\?\?\"/g,'target="_blank"');
// generic cleanup of remaining �?" style artifacts
s = s.replace(/\uFFFD\?"\s*>/g,'">');
s = s.replace(/\uFFFD\?"\s*\/>/g,'" />');
s = s.replace(/\uFFFD\?\"/g,'"');
s = s.replace(/�\?\"/g,'"');
s = s.replace(/className=\"w-4 h-4 text-slate-400 absolute left-3 top-1\/2 -translate-y-1\/2\" \/>/g,'className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />');
fs.writeFileSync(p,s,'utf8');
console.log('ok');
