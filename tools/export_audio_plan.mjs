// Esporta il piano audio di uno Short (src/videos/<id>/Soundtrack.tsx: voce, musica, SFX, letti, ducking) in JSON,
// usato da tools/stems.py per creare le tracce separate da montare in CapCut.
// Uso: node tools/export_audio_plan.mjs <id>   → out/<id>/audio-plan.json
import {build} from 'esbuild';
import {mkdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';

const id = process.argv[2];
const require = createRequire(import.meta.url);
const load = async (entry, name) => {
  const out = `/tmp/${id}-${name}.cjs`;
  await build({entryPoints: [`src/videos/${id}/${entry}`], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error', jsx: 'automatic', loader: {'.json': 'json'}});
  return require(out);
};
const m = await load('Soundtrack.tsx', 'soundtrack');
const tl = await load('timeline.ts', 'timeline');
mkdirSync(`out/${id}`, {recursive: true});
writeFileSync(`out/${id}/audio-plan.json`, JSON.stringify({
  voice: m.VOICE, music: m.MUSIC, hits: m.HITS, beds: m.BEDS, duck: Array.from(m.DUCK), musicLevel: m.MUSIC_LEVEL, duckTo: m.DUCK_TO, fps: tl.FPS, total: tl.TOTAL,
}));
console.log(`out/${id}/audio-plan.json`, m.HITS.length, 'SFX');
