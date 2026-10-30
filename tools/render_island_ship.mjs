import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(root);
const fontdir=path.join(root,'public/assets/fonts'),cache=path.join(root,'assets/fontcache');
try{await fs.access(path.join(fontdir,'montserrat-800.ttf'));}catch{
 execFileSync('python3',['-c',"from fontTools.ttLib import TTFont; f=TTFont('public/assets/fonts/montserrat-800.woff2'); f.flavor=None; f.save('public/assets/fonts/montserrat-800.ttf')"],{stdio:'inherit'});
}
await fs.mkdir(cache,{recursive:true});
await fs.writeFile('assets/fonts.conf','<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>'+fontdir+'</dir><dir>/usr/share/fonts</dir><cachedir>'+cache+'</cachedir></fontconfig>');
process.env.FONTCONFIG_FILE=path.join(root,'assets/fonts.conf');
const {default:sharp}=await import('sharp').catch(()=>import('./island-runtime/node_modules/sharp/lib/index.js'));
const {renderSVG}=await import('../src/videos/island-ship/render-svg.mjs');
sharp.concurrency(1);sharp.cache({memory:32,files:0,items:64});
const first=Number(process.argv[2]??0),last=Number(process.argv[3]??1569),parallel=Number(process.argv[4]??4);
await fs.mkdir('out/frames',{recursive:true});
let next=first,done=0,cached=0;const start=Date.now();
async function worker(){
 while(next<last){
  const frame=next++,target='out/frames/'+String(frame).padStart(5,'0')+'.png';
  try{await fs.access(target);cached++;}catch{
   const svg=renderSVG(frame/30);
   await sharp(Buffer.from(svg)).png({compressionLevel:1,adaptiveFiltering:false}).toFile(target);
  }
  done++;
  if(done%60===0||done===last-first)console.log(JSON.stringify({done,total:last-first,cached,seconds:Number(((Date.now()-start)/1000).toFixed(1))}));
 }
}
await Promise.all(Array.from({length:parallel},worker));
