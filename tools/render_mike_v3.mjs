import {bundle} from '@remotion/bundler';
import {renderMedia,renderStill,selectComposition} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const dir='out/mike-v3';fs.mkdirSync(dir,{recursive:true});
const progressPath=path.join(dir,'render-progress.json');
fs.writeFileSync(progressPath,JSON.stringify({state:'bundling',updatedAt:new Date().toISOString()}));
const serveUrl=await bundle({entryPoint:path.resolve('src/mike-v3-entry.tsx')});
const composition=await selectComposition({serveUrl,id:'MikeV3'});
const cover=await selectComposition({serveUrl,id:'MikeV3Cover'});
await renderStill({serveUrl,composition:cover,output:path.join(dir,'mike-headless-cover-v3.jpg'),frame:0,imageFormat:'jpeg',jpegQuality:95});
const started=Date.now();let last=0;
await renderMedia({composition,serveUrl,outputLocation:path.join(dir,'video-silent.mp4'),codec:'h264',crf:19,x264Preset:'veryfast',imageFormat:'jpeg',jpegQuality:94,concurrency:4,muted:true,overwrite:true,logLevel:'error',onProgress:p=>{
 const now=Date.now();if(now-last<1200&&p.progress<1)return;last=now;
 const elapsed=(now-started)/1000,fps=p.renderedFrames/Math.max(.001,elapsed);
 fs.writeFileSync(progressPath,JSON.stringify({state:p.renderedFrames<composition.durationInFrames?'rendering':'encoding',frames:p.renderedFrames,encodedFrames:p.encodedFrames,total:composition.durationInFrames,percent:Math.round(p.progress*1000)/10,fps,elapsedSeconds:elapsed,remainingSeconds:fps>0?(composition.durationInFrames-p.renderedFrames)/fps:null,updatedAt:new Date(now).toISOString()}));
}});
fs.writeFileSync(progressPath,JSON.stringify({state:'done',frames:composition.durationInFrames,total:composition.durationInFrames,percent:100,elapsedSeconds:(Date.now()-started)/1000,updatedAt:new Date().toISOString()}));
console.log('MIKE_V3_RENDER_DONE');
