import type React from 'react';

/* Un'inquadratura del montaggio: inizio (s), disegno e transizione d'ingresso (centrata sul taglio).
 * Base: cut, dissolve, whip, whipUp, whipL, flash, dip, paper.
 * Nuove, nate dagli oggetti delle sei storie:
 *  rank    = il cartello del numero cala dall'alto e rimbalza (ingresso dei cartelli "Number six…")
 *  sail    = una vela gonfia attraversa lo schermo (Jenkins)
 *  water   = l'acqua del secchio rovesciato scende e scopre la scena nuova (la secchia)
 *  gate    = la saracinesca della porta di città cala e si rialza (la secchia)
 *  curtain = il sipario rosso dell'opera si chiude e si riapre
 *  clock   = la lancetta dell'orologio gira e scopre la scena nuova a spicchio (Zanzibar)
 *  smoke   = sbuffi di fumo coprono e si diradano (Zanzibar)
 *  wave    = un'onda del mare sale e scopre la scena (navi)
 *  fence   = la staccionata si chiude da destra e da sinistra (il maiale)
 *  mud     = schizzi di fango sulla camera che colano via (il maiale)
 *  emu / dust / bino / iris = dall'Emu War (emù che passa davanti, polvere rossa, binocolo, iris d'epoca)
 *  hat / cage / burrow / ink = da Napoleon and the Bunnies (bicorno col coniglio, porta della gabbia, tana, inchiostro) */
export type InType =
  | 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'whipL' | 'flash' | 'dip' | 'paper'
  | 'rank' | 'sail' | 'water' | 'gate' | 'curtain' | 'clock' | 'smoke' | 'wave' | 'fence' | 'mud'
  | 'emu' | 'dust' | 'bino' | 'iris' | 'hat' | 'cage' | 'burrow' | 'ink';

export type Seg = {start: number; render: (t: number) => React.ReactNode; in: {type: InType; d: number}};
