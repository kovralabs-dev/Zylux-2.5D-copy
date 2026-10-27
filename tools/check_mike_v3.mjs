import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill,openBrowser} from '@remotion/renderer';
import {resolve} from 'node:path';
import {mkdirSync} from 'node:fs';
const root=process.cwd(), dest=resolve(root,'out/mike-v3/stills');mkdirSync(dest,{recursive:true});
const url=await bundle({entryPoint:resolve(root,'src/mike-v3-entry.tsx')});
const browser=await openBrowser('chrome',{logLevel:'error'});
const comp=await selectComposition({serveUrl:url,id:'MikeV3',browserInstance:browser});
const frames=process.argv.slice(2).length?process.argv.slice(2).map(Number):[0,32,70,114,177,264,388,468,570,651,735,854,921,1006,1073,1125,1215,1263,1335,1452];
try { for(const f of frames){await renderStill({serveUrl:url,composition:comp,output:resolve(dest,`${String(f).padStart(4,'0')}.png`),frame:f,scale:.5,browserInstance:browser});console.log('frame',f);} } finally {await browser.close({silent:true});}
