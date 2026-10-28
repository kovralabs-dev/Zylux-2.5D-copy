// Copertine (miniature) degli Short: src/covers/Covers.tsx → out/covers/<id>-cover.jpg (1080×1920 per gli Short, 1920×1080 per i video lunghi).
// Uso: node tools/covers.mjs [id …]   (senza argomenti: tutte)
import {bundle} from '@remotion/bundler';
import {getCompositions, renderStill} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const only = process.argv.slice(2);
// bundle sempre nella stessa cartella (come stills.mjs): prima ogni lancio lasciava ~500 MB in /tmp
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('out/.stills-bundle')});
const comps = (await getCompositions(serveUrl)).filter((c) => c.id.startsWith('cover-') && (!only.length || only.includes(c.id.slice(6))));
mkdirSync('out/covers', {recursive: true});
for (const composition of comps) {
  const output = `out/covers/${composition.id.slice(6)}-cover.jpg`;
  await renderStill({composition, serveUrl, frame: 0, output, imageFormat: 'jpeg', jpegQuality: 92, logLevel: 'error'});
  console.log('ok', output);
}
