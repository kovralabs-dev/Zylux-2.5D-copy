import {TOTAL, cue, cueEnd} from './timeline';

/* =====================================================================
 * CUE del Short "Space Helmet" – l'astronauta col casco che si riempie d'acqua durante un'uscita nello spazio.
 * Script e voce dell'utente (niente date, racconto al presente, tutto dentro l'azione).
 * Ogni animazione, taglio ed effetto è agganciato a una parola della voce.
 *
 * STORYBOARD (24 inquadrature):
 *  open      primissimo piano del casco: l'acqua striscia attorno alla testa, gocce che galleggiano, la Terra riflessa
 *  cant      i guanti salgono all'anello del collo, tirano: il casco non si apre (lucchetto), un colpo sulla visiera
 *  outside   gru all'indietro: dall'astronauta alla stazione intera sopra la Terra enorme
 *  houston   controllo missione: il controllore col cuffia parla al microfono, sul muro "EVA TERMINATED" lampeggia
 *  handrail  il guanto si chiude sul corrimano giallo e tira
 *  antenna   lungo il modulo: un'antenna gli sbarra la strada, si ferma
 *  flip      si capovolge attorno al corrimano per scavalcarla (la Terra passa sopra)
 *  nose      casco capovolto (la Terra in alto): l'acqua scorre sugli occhi e sul naso, trattiene il fiato
 *  shake     scuote la testa: l'acqua ondeggia ma resta
 *  sticks    macro: la pellicola d'acqua attaccata al viso, tremolante
 *  sunset    il Sole tocca il bordo della Terra, l'atmosfera si accende di arancio, poi il buio spazza la stazione
 *  reach     buio: solo le luci del casco; il guanto cerca il corrimano… la vista si annebbia (acqua)
 *  crew      dentro la stazione: l'equipaggio alla radio lo chiama, preoccupato
 *  reply     il casco al buio: lui risponde, le onde radio si rompono in fruscio (sul petto: COMM)
 *  tug       qualcosa tira il suo fianco sinistro: il cavo di sicurezza si tende
 *  tether    la camera segue il cavo fino alla luce calda del portello lontano
 *  follow    nel buio si tira lungo il cavo verso la luce
 *  rails     i guanti trovano un corrimano alla volta (ogni corrimano luccica al tocco)
 *  airlock   il portello rotondo, luce calda: scivola dentro a testa avanti
 *  hatch     il compagno (strisce rosse) chiude il portello e gira la maniglia
 *  pressure  il manometro: la lancetta sale, la goccia nel casco trema
 *  equal     la lancetta arriva nel verde: l'equipaggio gli sfila il casco e l'acqua resta a galleggiare come una sfera
 *  wipe      un asciugamano gli asciuga il viso, sorriso stanco; la sfera d'acqua galleggia
 *  loop      la camera entra nella sfera d'acqua e ne esce nel casco dell'apertura (t − durata)
 * ===================================================================== */

export const C = {
  helmet: cue('helmet'),
  filling: cue('filling'),
  water1: cue('water'),
  he1: cue("he can't"),
  take: cue('take'),
  off1: cue('off'),
  hes: cue("he's"),
  still: cue('still'),
  outside: cue('outside'),
  space: cue('space'),
  station: cue('station'),
  houston: cue('houston'),
  calls: cue('calls'),
  back: cue('back'),
  he2: cue('he grabs'),
  grabs: cue('grabs'),
  first: cue('first'),
  handrail: cue('handrail'),
  then1: cue('then an'),
  antenna: cue('antenna'),
  blocks: cue('blocks'),
  path: cue('path'),
  he3: cue('he flips'),
  flips: cue('flips'),
  upside: cue('upside'),
  down: cue('down'),
  clear: cue('clear'),
  and1: cue('and the water'),
  water2: cue('water rolls'),
  rolls: cue('rolls'),
  straight: cue('straight'),
  over: cue('over'),
  nose: cue('nose'),
  he4: cue('he shakes'),
  shakes: cue('shakes'),
  head: cue('head'),
  the2: cue('the water sticks'),
  sticks: cue('sticks'),
  then2: cue('then the sun'),
  sun: cue('sun'),
  sets: cue('sets'),
  he5: cue('he reaches'),
  reaches: cue('reaches'),
  next: cue('next'),
  rail1: cue('rail'),
  and2: cue("and can't"),
  see: cue('see'),
  he6: cue('he hears'),
  hears: cue('hears'),
  crew1: cue('crew'),
  calling: cue('calling'),
  they: cue('they'),
  hear: cue('hear his'),
  reply: cue('reply'),
  something: cue('something'),
  tugs: cue('tugs'),
  left: cue('left'),
  side: cue('side'),
  his2: cue('his safety'),
  safety: cue('safety'),
  tether: cue('tether'),
  he7: cue('he follows'),
  follows: cue('follows'),
  gentle: cue('gentle'),
  pull: cue('pull'),
  finding: cue('finding'),
  one: cue('one'),
  rail2: cue('rail at'),
  time: cue('time'),
  gloves: cue('gloves'),
  at: cue('at last'),
  last: cue('last'),
  slips: cue('slips'),
  inside: cue('inside'),
  airlock: cue('airlock'),
  his3: cue('his partner'),
  partner: cue('partner'),
  closes: cue('closes'),
  hatch: cue('hatch'),
  the3: cue('the pressure'),
  pressure: cue('pressure'),
  starts: cue('starts'),
  rise: cue('rise'),
  only: cue('only'),
  equalizes: cue('equalizes'),
  crew2: cue('crew lift'),
  lift: cue('lift'),
  helmet2: cue('helmet', 40),
  and3: cue('and wipe'),
  wipe: cue('wipe'),
  water3: cue('water from'),
  face: cue('face'),
  faceEnd: cueEnd('face'),
};

const at = (x: number, d = 0.05) => Math.round((x - d) * 30) / 30;

/** Inizio di ogni inquadratura (secondi), arrotondato al fotogramma. */
export const S = {
  open: 0,
  cant: at(C.he1),
  outside: at(C.hes),
  houston: at(C.houston, 0.08),
  handrail: at(C.he2),
  antenna: at(C.then1),
  flip: at(C.he3),
  nose: at(C.and1, 0.04),
  shake: at(C.he4),
  sticks: at(C.the2),
  sunset: at(C.then2),
  reach: at(C.he5),
  crew: at(C.he6),
  reply: at(C.they),
  tug: at(C.something, 0.08),
  tether: at(C.his2),
  follow: at(C.he7),
  rails: at(C.finding),
  airlock: at(C.at),
  hatch: at(C.his3),
  pressure: at(C.the3),
  equal: at(C.only, 0.08),
  wipe: at(C.and3),
  loop: Math.round((TOTAL - 0.5) * 30) / 30,
};

/** Eventi delle animazioni: li usano le scene E gli effetti sonori. */
export const EV = {
  // open: l'acqua cresce, una goccia si stacca
  grow: [0.2, C.filling, C.water1 + 0.1],
  // cant: i guanti tirano l'anello (due strattoni), poi bussano sulla visiera
  tug1: C.take - 0.05,
  tug2: C.off1 - 0.02,
  tap: C.off1 + 0.3,
  // outside: la gru all'indietro
  craneA: S.outside + 0.05,
  craneB: C.station + 0.4,
  // houston: il cartello lampeggia, il controllore parla
  sign: C.houston + 0.05,
  beep: C.calls - 0.1,
  // handrail: la mano si chiude e tira
  grip: C.grabs + 0.08,
  pullRail: C.handrail + 0.15,
  // antenna: si ferma
  reveal: C.antenna - 0.1,
  halt: C.blocks + 0.05,
  // flip: la capriola
  flipA: C.flips - 0.05,
  flipB: C.clear + 0.1,
  // nose: l'acqua scorre sul viso
  rollA: C.rolls - 0.1,
  rollB: C.nose + 0.1,
  // shake: tre scosse
  shakes: [C.shakes + 0.02, C.head - 0.05, C.head + 0.2],
  // sticks
  cling: C.sticks + 0.05,
  // sunset: il Sole tocca il bordo, poi il buio
  sunTouch: C.sun,
  dark: C.sets + 0.15,
  // reach: il braccio si allunga, la vista si annebbia
  reachA: C.reaches,
  blur: C.see - 0.15,
  // crew / reply
  radio1: S.crew + 0.15,
  radio2: C.calling + 0.05,
  speak: C.they - 0.1,
  breakup: C.hear,
  // tug: lo strattone del cavo
  tugT: C.tugs + 0.02,
  turnLeft: C.left,
  // tether: il cavo luccica fino al portello
  glint: C.safety,
  // rails: ogni corrimano al tocco
  railT: [C.one - 0.05, C.rail2, C.time + 0.05, C.gloves + 0.1],
  // airlock: entra
  enter: C.slips - 0.1,
  // hatch: il portello si chiude, la maniglia gira
  shut: C.closes + 0.05,
  clunk: C.hatch + 0.05,
  crank: C.hatch + 0.3,
  // pressure: la lancetta sale
  needleA: C.pressure,
  needleB: C.only + 0.3,
  // equal: verde, il casco si alza
  green: C.equalizes + 0.15,
  unlatch: C.crew2,
  liftOff: C.lift + 0.05,
  // wipe
  towel: C.wipe - 0.05,
  smile: C.face - 0.1,
};

/** Punch (zoom 3,5% + scossa leggera) sulle parole chiave. */
export const PUNCHES = [C.water1, C.off1, C.outside, C.houston, C.antenna, C.upside, C.nose, C.sticks, C.sets, C.see, C.reply, C.tugs, C.tether, C.inside, C.hatch, C.equalizes, C.face];
/** Colpi forti: scossa grande. */
export const SHAKES: number[] = [C.tugs + 0.02];

export {TOTAL};
