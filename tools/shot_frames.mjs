// Fotogrammi rappresentativi delle inquadrature (per i fotogrammi di controllo): per ogni chiave di S stampa il
// fotogramma a una o più frazioni della sua durata. Uso: node tools/shot_frames.mjs <id> <da> <a> [frazioni, es. 0.35,0.8]
// (da/a = chiavi di S, estremi inclusi). Esempio: node tools/stills.mjs <id> $(node tools/shot_frames.mjs <id> rank6 sillier)
import {build} from 'esbuild';
import {createRequire} from 'node:module';

const [id, from, to, fr = '0.35,0.8'] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const out = `out/${id}/cues-check.cjs`;
await build({entryPoints: [`src/videos/${id}/cues.ts`], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error', loader: {'.json': 'json'}});
const {S} = require(`../${out}`);
const keys = Object.keys(S).filter((k) => k !== 'total');
const a = keys.indexOf(from);
const b = keys.indexOf(to);
const fracs = fr.split(',').map(Number);
const frames = [];
for (let i = a; i <= b; i++) {
  const s = S[keys[i]];
  const e = i + 1 < keys.length ? S[keys[i + 1]] : S.total;
  for (const f of fracs) frames.push(Math.round((s + (e - s) * f) * 30));
}
console.log(frames.join(' '));
