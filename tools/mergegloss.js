// usage: node tools/mergegloss.js docs/glossary-parts/X.js VARNAME  — merge window.VARNAME into glossary.js (existing keys win; conflicts printed)
const fs=require('fs');global.window={};
eval(fs.readFileSync('glossary.js','utf8'));const G=window.ATLAS_GLOSSARY;
eval(fs.readFileSync(process.argv[2],'utf8'));const P=window[process.argv[3]];
let add=0;for(const k in P){ if(G[k]){ if(JSON.stringify(G[k])!==JSON.stringify(P[k])) console.log('CONFLICT',k,JSON.stringify(G[k]),'<>',JSON.stringify(P[k])); } else {G[k]=P[k];add++;} }
const keys=Object.keys(G).sort();
fs.writeFileSync('glossary.js','/* Global abbreviation glossary: KEY -> [English full name, 中文名, 一句话解释]. Lesson-specific symbols go in the lesson\'s own `gloss`. */\nwindow.ATLAS_GLOSSARY = {\n'+keys.map(k=>'  '+JSON.stringify(k)+': '+JSON.stringify(G[k])).join(',\n')+'\n};\n');
console.log('added',add,'total',keys.length);
