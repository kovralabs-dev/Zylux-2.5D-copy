// Esporta i cue di uno Short (src/videos/<id>/cues.ts) in JSON per gli script Python (musica).
// Uso: node tools/export_cues.mjs <id>   → src/videos/<id>/data/cues.json
import {build} from 'esbuild';
import {writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';

const id = process.argv[2];
const dir = `src/videos/${id}`;
const require = createRequire(import.meta.url);
const load = async (entry, name) => {
  const out = `/tmp/${id}-${name}.cjs`;
  await build({entryPoints: [`${dir}/${entry}`], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error', loader: {'.json': 'json'}});
  return require(out);
};
const cues = await load('cues.ts', 'cues');
const tl = await load('timeline.ts', 'timeline');
writeFileSync(`${dir}/data/cues.json`, JSON.stringify({C: cues.C, S: cues.S, PUNCHES: cues.PUNCHES, total: tl.TOTAL}, null, 1));
console.log(`${dir}/data/cues.json`, Object.keys(cues.C).length, 'cue');
