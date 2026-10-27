// Elenco delle inquadrature (inizio e durata) e dei cue di un tratto del video, per scrivere le scene.
// Uso: node tools/shot_list.mjs <id> <da> <a> [cueDa] [cueA]   (da/a = chiavi di S, cueDa/cueA = chiavi di C)
import {build} from 'esbuild';
import {createRequire} from 'node:module';

const [id, from, to, cFrom, cTo] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const out = `out/${id}/cues-check.cjs`;
await build({entryPoints: [`src/videos/${id}/cues.ts`], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error', loader: {'.json': 'json'}});
const {S, C} = require(`../${out}`);
const keys = Object.keys(S);
for (let i = keys.indexOf(from); i <= keys.indexOf(to); i++) console.log(keys[i].padEnd(14), S[keys[i]].toFixed(2), (S[keys[i + 1]] - S[keys[i]]).toFixed(2));
if (cFrom) {
  const ck = Object.keys(C);
  console.log(ck.slice(ck.indexOf(cFrom), ck.indexOf(cTo) + 1).map((k) => `${k}=${C[k].toFixed(2)}`).join(' '));
}
