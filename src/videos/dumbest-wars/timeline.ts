import {FPS} from '../../lib/kit';
import data from './data/words.json';
import meta from './data/meta.json';

/* Video lungo "6 Wars So Dumb They Sound Fake" (16:9): tempi di ogni parola della voce (tools/transcribe.py; prima della voce: tools/estimate_words.py). */
export type Word = {t: string; s: number; e: number};

export {FPS};
export const WORDS = data as Word[];
export const TOTAL: number = meta.duration;
export const DURATION_IN_FRAMES = Math.round(TOTAL * FPS);

const norm = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9]/g, '');
const NORMED = WORDS.map((w) => norm(w.t));

function find(phrase: string, after: number): number {
  const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
  for (let i = 0; i < WORDS.length; i++) {
    if (WORDS[i].s < after - 1e-3) continue;
    if (toks.every((tk, k) => NORMED[i + k] === tk)) return i;
  }
  throw new Error(`Cue non trovato: "${phrase}" (dopo ${after}s)`);
}

/** Secondo in cui inizia la prima parola della frase. */
export const cue = (phrase: string, after = 0) => WORDS[find(phrase, after)].s;
/** Secondo in cui finisce l'ultima parola della frase. */
export const cueEnd = (phrase: string, after = 0) => {
  const i = find(phrase, after);
  return WORDS[i + phrase.split(/\s+/).map(norm).filter(Boolean).length - 1].e;
};
