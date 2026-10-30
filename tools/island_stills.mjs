import fs from 'node:fs/promises';
import path from 'node:path';
process.env.FONTCONFIG_FILE=path.resolve('assets/fonts.conf');
const {default:sharp}=await import('sharp').catch(()=>import('./island-runtime/node_modules/sharp/lib/index.js'));
const {renderSVG}=await import('../src/videos/island-ship/render-svg.mjs');
await fs.mkdir('out/stills',{recursive:true});
for(const arg of process.argv.slice(2)){
 const cover=arg==='cover',t=cover?.6:Number(arg);
 const name=cover?'cover':'frame-'+t.toFixed(2);
 const svg=renderSVG(t,{cover});
 await fs.writeFile('out/stills/'+name+'.svg',svg);
 await sharp(Buffer.from(svg)).png().toFile('out/stills/'+name+'.png');
 console.log(name,svg.length);
}
