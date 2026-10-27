import {bundle} from '@remotion/bundler';
import {renderMedia,selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const dir='out/mike-headless/revision-2';fs.mkdirSync(dir,{recursive:true});
const progressPath=path.join(dir,'render-progress.json');
fs.writeFileSync(progressPath,JSON.stringify({state:'bundling',updatedAt:new Date().toISOString()}));
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts')});
const inputProps={stills:true};const composition=await selectComposition({serveUrl,id:'mike-headless',inputProps});
const started=Date.now();let last=0;
await renderMedia({composition,serveUrl,inputProps,outputLocation:path.join(dir,'video.mkv'),codec:'h264',crf:18,x264Preset:'veryfast',imageFormat:'jpeg',jpegQuality:92,concurrency:4,muted:true,overwrite:true,logLevel:'error',onProgress:p=>{
 const now=Date.now();if(now-last<700&&p.progress<1)return;last=now;
 const elapsed=(now-started)/1000,fps=p.renderedFrames/Math.max(.001,elapsed);
 fs.writeFileSync(progressPath,JSON.stringify({state:p.renderedFrames<composition.durationInFrames?'rendering':'encoding',frames:p.renderedFrames,encodedFrames:p.encodedFrames,total:composition.durationInFrames,percent:Math.round(p.progress*1000)/10,fps,elapsedSeconds:elapsed,remainingSeconds:fps>0?(composition.durationInFrames-p.renderedFrames)/fps:null,updatedAt:new Date(now).toISOString()}));
}});
fs.writeFileSync(progressPath,JSON.stringify({state:'done',frames:composition.durationInFrames,total:composition.durationInFrames,percent:100,elapsedSeconds:(Date.now()-started)/1000,updatedAt:new Date().toISOString()}));
console.log('MIKE_V2_RENDER_DONE');
