// Fotogrammi di controllo PRIMA del render.  node tools/stills.mjs <id> 0 150 900 ...  (numeri di frame) → out/<id>/stills/
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [id, ...rest] = process.argv.slice(2);
const frames = rest.map(Number);
// bundle sempre nella stessa cartella (prima ogni lancio lasciava ~400 MB in /tmp)
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('out/.stills-bundle')});
// stills: true → le composition possono saltare l'audio (i fotogrammi non ne hanno bisogno, e gli SFX possono non esistere ancora)
const inputProps = {stills: true};
// scene WebGL (three.js) senza GPU: GL=swangle node tools/stills.mjs …
const chromiumOptions = process.env.GL ? {gl: process.env.GL} : {};
const composition = await selectComposition({serveUrl, id, inputProps, chromiumOptions});
for (const frame of frames) {
  const t0 = Date.now();
  await renderStill({composition, serveUrl, frame, inputProps, output: `out/${id}/stills/f${String(frame).padStart(5, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, logLevel: 'error', chromiumOptions});
  console.log('ok', frame, `${Date.now() - t0} ms`);
}
