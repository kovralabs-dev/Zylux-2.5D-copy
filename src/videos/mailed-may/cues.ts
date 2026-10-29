import {TOTAL, cue, cueEnd} from './timeline';

/* =====================================================================
 * CUE del Short "Mailed May" (Idaho, 1914): ogni animazione, taglio ed effetto è agganciato a una parola.
 * ===================================================================== */

export const C = {
  these: cue('these'),
  parents: cue('parents'),
  mailed: cue('mailed'),
  daughter: cue('daughter'),
  to1: cue('to save'),
  save: cue('save'),
  train1: cue('train ticket'),
  ticket: cue('ticket'),
  it: cue("it was"),
  y1914: cue('1914'),
  in1: cue('in idaho'),
  idaho: cue('idaho'),
  little: cue('little'),
  may1: cue('may was'),
  visit: cue('visit'),
  grandparents: cue('grandparents'),
  about1: cue('about seventy-three'),
  seventy: cue('seventy-three'),
  miles: cue('miles'),
  away: cue('away'),
  her1: cue('her parents'),
  checked: cue('checked'),
  parcel: cue('parcel'),
  rules1: cue('rules'),
  the1: cue('the weight'),
  weight: cue('weight'),
  limit: cue('limit'),
  fifty: cue('fifty'),
  pounds: cue('pounds'),
  may2: cue('may weighed'),
  weighed: cue('weighed'),
  forty: cue('forty-eight'),
  half: cue('half'),
  and1: cue('and the rules'),
  nothing: cue('nothing'),
  sending: cue('sending'),
  people: cue('people'),
  so: cue('so they'),
  stuck: cue('stuck'),
  fiftyThree: cue('fifty-three'),
  cents: cue('cents'),
  stamps: cue('stamps'),
  on1: cue('on her coat'),
  coat: cue('coat'),
  and2: cue('and it gets'),
  better: cue('better'),
  on2: cue('on the paperwork'),
  paperwork: cue('paperwork'),
  she1: cue('she was reportedly'),
  reportedly: cue('reportedly'),
  listed: cue('listed'),
  as: cue('as a baby'),
  baby: cue('baby'),
  chick: cue('chick'),
  chickEnd: cueEnd('chick'),
  then: cue('then she rode'),
  rode: cue('rode'),
  train2: cue('train', 30),
  in2: cue('in the mail'),
  mail1: cue('mail car'),
  car: cue('car'),
  a1: cue('a cousin'),
  cousin: cue('cousin'),
  post: cue('post office'),
  kept: cue('kept'),
  eye: cue('eye'),
  and3: cue('and delivered'),
  delivered: cue('delivered'),
  right: cue('right'),
  grandmas1: cue("grandma's door"),
  door: cue('door'),
  and4: cue("and may wasn't"),
  even: cue('even'),
  only: cue('only'),
  kid: cue('kid'),
  sent: cue('sent'),
  mail2: cue('mail', 40.5),
  postal: cue('postal'),
  officials: cue('officials'),
  finally: cue('finally'),
  spell: cue('spell'),
  out: cue('out'),
  no: cue('no mailing'),
  mailing: cue('mailing'),
  humans: cue('humans'),
  may4: cue('may turned'),
  turned: cue('turned'),
  trip: cue('trip'),
  grandmas2: cue("grandma's", 46.5),
  into: cue('into'),
  special: cue('special'),
  delivery: cue('delivery'),
  and5: cue("and that's"),
  day: cue('day'),
};

const at = (x: number, d = 0.05) => Math.round((x - d) * 30) / 30;

/** Inizio di ogni inquadratura (secondi), arrotondato al fotogramma. */
export const S = {
  open: 0,
  ticket: at(C.to1, 0.1),
  year: at(C.it),
  trip: at(C.little),
  rules: at(C.her1),
  limit: at(C.the1),
  weigh: at(C.may2),
  nothing: at(C.and1),
  stamps: at(C.so),
  better: at(C.and2),
  paperwork: at(C.on2),
  chicks: at(C.as),
  train: at(C.then),
  mailcar: at(C.in2),
  cousin: at(C.a1),
  door: at(C.and3),
  others: at(C.and4),
  ban: at(C.postal),
  special: at(C.may4),
  loop: at(C.and5),
};

/** Eventi delle animazioni: li usano le scene E gli effetti sonori (una sola fonte, tutti agganciati alle parole). */
export const EV = {
  slam: C.mailed - 0.08, // l'impiegato timbra il cartellino di May (apertura e loop)
  jingle: C.save - 0.12, // papà fa tintinnare le monete del biglietto
  purse: C.ticket + 0.02, // il borsellino si chiude: soldi risparmiati
  postmark: C.y1914 - 0.06, // il timbro postale sulla cartolina
  kiss: C.grandparents + 0.3, // la nonna manda un bacio dalla finestra
  sign: C.seventy - 0.14, // il cartello "73 MI" spunta dal terreno
  pages: [S.rules + 0.3, C.checked - 0.12, C.parcel + 0.12], // pagine del regolamento
  taps: [C.fifty - 0.05, C.pounds - 0.05], // il dito batte sulla riga del limite
  step: C.may2 + 0.02, // May sale sulla bilancia
  needle: C.weighed + 0.05, // l'ago parte (molla)
  settle: C.half - 0.03, // l'ago si ferma a 48½: appena sotto
  look: C.nothing - 0.12, // i genitori si girano a guardarsi
  grin: C.people - 0.05, // sorriso furbo
  licks: [C.stuck - 0.2, C.fiftyThree + 0.02, C.cents - 0.14, C.stamps - 0.24, C.coat - 0.34], // leccata del francobollo
  slaps: [C.stuck + 0.04, C.fiftyThree + 0.26, C.cents + 0.1, C.stamps, C.coat - 0.1], // francobollo sul cappotto
  coins: C.fiftyThree - 0.3, // le monete dei 53 centesimi
  brow: C.better - 0.12, // l'impiegato alza il sopracciglio
  quill: S.paperwork + 0.25, // la penna scrive il modulo
  quillStop: C.listed + 0.3, // la penna si ferma (suspense)
  chick: C.chick - 0.02, // "BABY CHICK": May fa "pio"
  whistle: S.train - 0.45, // fischio della locomotiva
  sack: S.mailcar + 0.18, // il sacco della posta scivola
  sorts: [S.cousin + 0.25, S.cousin + 0.75, C.post + 0.05, C.kept + 0.15], // lettere nelle caselle
  wink: C.eye - 0.06, // il cugino fa l'occhiolino
  knock: C.delivered + 0.1, // May bussa (5 colpi nel file: +0, 0.3, 0.56, 0.86, 1.18)
  door: C.door - 0.1, // la porta si apre: la nonna
  hug: C.door + 0.45, // abbraccio
  pops: [C.even - 0.04, C.only + 0.02, C.kid + 0.06], // altri bambini spuntano da sacchi e casse
  crate: S.others + 0.3, // la cassa appoggiata
  typing: C.spell - 0.1, // "spell it out": la macchina da scrivere
  bans: [C.no - 0.04, C.mailing - 0.04, C.humans - 0.04], // tre timbri: NO / MAILING / HUMANS
  special: C.delivery - 0.06, // il timbro gigante SPECIAL DELIVERY
};

/** Punch (zoom 3,5% + scossa leggera) sulle parole chiave. */
export const PUNCHES = [
  C.mailed, C.ticket, C.y1914, C.seventy, C.parcel, C.fifty, C.half, C.nothing, C.people, C.stamps, C.coat, C.better, C.baby, C.chick,
  C.train2, C.mail1, C.cousin, C.door, C.only, C.no, C.humans, C.special, C.delivery,
];
/** Colpi forti: scossa grande + fotogramma d'impatto. */
export const SHAKES: number[] = [];

export {TOTAL};
