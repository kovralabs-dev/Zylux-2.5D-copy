// Controllo dei cue di un video: ogni cue esiste nella voce, le inquadrature sono in ordine, durate troppo lunghe/corte.
// Uso: node tools/check_cues.mjs <id>
import {build} from 'esbuild';
import {createRequire} from 'node:module';

const id = process.argv[2];
const require = createRequire(import.meta.url);
const out = `out/${id}/cues-check.cjs`;
await build({entryPoints: [`src/videos/${id}/cues.ts`], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error', loader: {'.json': 'json'}});
const {S} = require(`../${out}`);
const keys = Object.keys(S).filter((k) => k !== 'total');
let prev = -1;
let prevK = '';
for (const k of keys) {
  if (!(S[k] > prev)) console.log('FUORI ORDINE:', prevK, prev.toFixed(2), '→', k, S[k].toFixed(2));
  prev = S[k];
  prevK = k;
}
const durs = keys.map((k, i) => [k, (i + 1 < keys.length ? S[keys[i + 1]] : S.total) - S[k]]);
console.log('inquadrature', keys.length, '· media', (S.total / keys.length).toFixed(2), 's');
console.log('lunghe (> 6 s):', durs.filter((d) => d[1] > 6).map((d) => `${d[0]} ${d[1].toFixed(1)}`).join(', '));
console.log('brevi (< 1,6 s):', durs.filter((d) => d[1] < 1.6).map((d) => `${d[0]} ${d[1].toFixed(1)}`).join(', '));
