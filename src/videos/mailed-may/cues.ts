import {TOTAL, cue, cueEnd} from './timeline';

/* =====================================================================
 * CUE del Short "Mailed May" (Idaho, 1914) – VERSIONE 3, rifatta da zero dopo il feedback dell'utente
 * ("stavolta fa tutto schifo, rifai tutto da capo, diverso, e migliora la qualità di TANTO").
 * Ogni animazione, taglio ed effetto è agganciato a una parola della voce.
 *
 * STORYBOARD (25 inquadrature, inverno: Idaho, 19 febbraio 1914):
 *  open       ufficio postale caldo: primo piano del cartellino di May, il timbro dell'impiegato cala e colpisce
 *             ("mailed"), poi la camera arretra: May in piedi sulla bilancia dei pacchi sul bancone, i genitori salutano
 *  ticket     la biglietteria della stazione: papà guarda il prezzo, occhi a "O", stringe il borsellino; lampadina dell'idea
 *  year       Grangeville sotto la neve al crepuscolo: gru dal cielo alla strada principale (slitta, camino, vetrine)
 *  may        May alla finestra gelata con la foto dei nonni, la abbraccia
 *  map        mappa illustrata dell'Idaho: la linea del treno si disegna da Grangeville a Lewiston, timbro "73 MILES"
 *  rules      cucina di notte, lampada a olio: i genitori sbirciano sopra il grande libro delle regole, occhi che leggono
 *  limit      la pagina: la lente d'ingrandimento si ferma su "FIFTY POUNDS", la matita rossa sottolinea
 *  weigh      la bilancia a stadera: May sale, trattiene il fiato, il romano scorre fino a 48½ e il giogo si ferma in bolla
 *  nothing    l'elenco "MAY NOT BE MAILED": la lente scende voce per voce… e sotto non c'è niente sulle persone
 *  look       i genitori si guardano, sorriso furbo, poi guardano in camera (verso May)
 *  stamps     primo piano del cappotto: i francobolli arrivano e si incollano uno dopo l'altro, May sbatte le palpebre
 *  coat       May fiera, coperta di francobolli, sulla sedia; i genitori orgogliosi
 *  better     l'impiegato dietro la grata d'ottone alza il sopracciglio
 *  paperwork  l'impiegato scrive il modulo con il pennino; May spunta dal bordo del bancone
 *  form       il modulo da vicino: i campi si riempiono, il pennino si ferma su CONTENTS… poi "baby chick"
 *  chicks     May dentro una cassa di pulcini, un pulcino in testa: "pio!"
 *  train      il treno attraversa un alto ponte di legno nel canyon innevato al tramonto
 *  mailcar    nel vagone postale: May dentro un sacco, la lanterna che dondola, la neve dal finestrino
 *  cousin     il cugino smista le lettere; "kept an eye on her": il suo occhio spunta da una casella del casellario
 *  door       il portico della nonna al crepuscolo: bussano, la porta si apre, luce calda sulla neve, abbraccio
 *  papers     giornali che girano e si fermano: altri bambini spediti per posta
 *  ban        Washington: il funzionario legge il giornale, si arrabbia, monocolo che cade
 *  spell      la macchina da scrivere "scandisce" NO MAILING HUMANS lettera per lettera, timbro OFFICIAL
 *  special    la cucina della nonna: May coi biscotti; la camera arretra e l'immagine diventa un francobollo
 *             "SPECIAL DELIVERY" con l'annullo postale
 *  loop       l'apertura (t − durata): il timbro si alza di nuovo sul cartellino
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
  it: cue('it was'),
  y1914: cue('1914'),
  in1: cue('in idaho'),
  idaho: cue('idaho'),
  little: cue('little'),
  may1: cue('may was'),
  going: cue('going'),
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
  and0: cue('and a half'),
  half: cue('half'),
  and1: cue('and the rules'),
  said: cue('said'),
  nothing: cue('nothing'),
  about2: cue('about sending'),
  sending: cue('sending'),
  people: cue('people'),
  so: cue('so they'),
  stuck: cue('stuck'),
  fiftyThree: cue('fifty-three'),
  cents: cue('cents'),
  in3: cue('in stamps'),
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
  worked: cue('worked'),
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
  humansEnd: cueEnd('humans'),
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
  may: at(C.little),
  map: at(C.about1, 0.12),
  rules: at(C.her1),
  limit: at(C.the1),
  weigh: at(C.may2),
  nothing: at(C.and1),
  look: at(C.sending, 0.16),
  stamps: at(C.so),
  coat: at(C.on1, 0.06),
  better: at(C.and2),
  paperwork: at(C.on2),
  form: at(C.she1),
  chicks: at(C.baby, 0.1),
  train: at(C.then),
  mailcar: at(C.in2),
  cousin: at(C.a1),
  door: at(C.and3),
  papers: at(C.and4),
  ban: at(C.postal),
  spell: at(C.spell, 0.18),
  special: at(C.may4),
  loop: at(C.and5),
};

/** Eventi delle animazioni: li usano le scene E gli effetti sonori (una sola fonte, tutti agganciati alle parole). */
export const EV = {
  // open: il timbro dell'impiegato colpisce il cartellino di May (vale anche per il loop: si alza nel giro prima)
  slam: C.mailed - 0.06,
  pullback: C.mailed + 0.12, // la camera arretra e rivela la scena
  wave: C.daughter - 0.1, // i genitori salutano col fazzoletto e il cappello
  // ticket: il cartellino del prezzo gira, papà salta, stringe il borsellino; la lampadina dell'idea
  priceFlip: C.save + 0.15,
  gasp: C.save + 0.4,
  clutch: C.train1,
  idea: C.ticket + 0.22,
  // year: la slitta attraversa la strada
  sleigh: S.year + 0.4,
  // may: alza la foto e la abbraccia
  photoUp: C.visit - 0.15,
  hug: C.grandparents + 0.02,
  // map: la linea del treno si disegna; timbro "73 MILES"
  routeA: S.map + 0.15,
  routeB: C.miles - 0.05,
  miles73: C.seventy + 0.06,
  // rules: le pagine girano
  pageTurns: [C.her1 + 0.5, C.checked + 0.1, C.rules1 + 0.15],
  // limit: la lente si ferma, la matita sottolinea
  lensStop: C.fifty - 0.12,
  underline: C.pounds - 0.02,
  // weigh: May sale sulla pedana, il romano scorre, il giogo si ferma in bolla
  stepOn: C.may2 + 0.04,
  poise: [C.weighed + 0.06, C.forty + 0.05, C.and0 - 0.02],
  balance: C.half - 0.02,
  // nothing: la lente scende sull'elenco
  listItems: [C.and1 + 0.1, C.said - 0.05, C.nothing - 0.08],
  blank: C.nothing + 0.1,
  // look: si girano l'uno verso l'altra, poi verso la camera
  turnEach: S.look + 0.1,
  turnCam: C.people - 0.02,
  // stamps: i francobolli si incollano sul cappotto
  slaps: [C.stuck + 0.02, C.fiftyThree + 0.04, C.fiftyThree + 0.34, C.cents + 0.02, C.in3 + 0.04, C.stamps + 0.06],
  // coat: posa fiera
  proud: C.coat - 0.08,
  // better: sopracciglio
  brow: C.better - 0.14,
  // paperwork / form: il pennino scrive, si ferma, poi "baby chick"
  penStart: S.paperwork + 0.25,
  formFill: S.form + 0.15,
  penStop: C.listed + 0.3,
  writeChick: C.as + 0.02,
  // chicks: "pio!"
  peep: C.chick - 0.02,
  // train: il fischio prima dell'inquadratura
  whistle: S.train - 0.42,
  // cousin: lettere nelle caselle, l'occhio nella casella, l'occhiolino
  sorts: [S.cousin + 0.2, S.cousin + 0.55, S.cousin + 0.9, C.worked + 0.05, C.post - 0.15],
  duck: C.post + 0.12,
  eyeIn: C.kept - 0.05,
  wink: C.eye + 0.02,
  // door: bussano, la porta si apre, abbraccio
  knock: C.delivered + 0.12, // 5 colpi nel file: +0, 0.3, 0.56, 0.86, 1.18 (si usano i primi 3)
  doorOpen: C.grandmas1 - 0.08,
  hug2: C.door + 0.3,
  // papers: i tre giornali arrivano girando
  papers: [S.papers + 0.02, C.only - 0.25, C.sent - 0.2],
  // ban: il funzionario abbassa il giornale, monocolo, sbatte il giornale
  lower: C.officials - 0.05,
  monocle: C.finally - 0.1,
  // spell: la macchina da scrivere
  typeNo: C.no,
  typeMailing: C.mailing,
  typeHumans: C.humans,
  ding: C.humansEnd + 0.05,
  official: C.humansEnd + 0.28,
  // special: bacio della nonna, la camera arretra, il francobollo, l'annullo
  kiss: C.trip - 0.05,
  pullOut: C.into - 0.1,
  stampFrame: C.special - 0.04,
  cancel: C.delivery + 0.08,
};

/** Francobolli sul cappotto: quanti ne arrivano a ogni schiocco (6 schiocchi → 9 francobolli = 53 centesimi) e quando
 *  arriva ciascuno (lo usano la scena e gli effetti sonori). */
export const PER_SLAP = [1, 2, 1, 2, 1, 2];
export const STAMP_T: number[] = PER_SLAP.flatMap((n, i) => Array.from({length: n}, (_, k) => EV.slaps[i] + k * 0.05));

/** Macchina da scrivere: righe battute e quando (lettera per lettera, a tempo con le parole). */
export const TYPE_LINES = [
  {text: 'ORDER:', a: C.spell + 0.05, b: C.out + 0.25},
  {text: 'NO', a: EV.typeNo, b: EV.typeNo + 0.2},
  {text: 'MAILING', a: EV.typeMailing, b: EV.typeMailing + 0.42},
  {text: 'HUMANS.', a: EV.typeHumans, b: C.humansEnd},
];
/** Istante di ogni lettera battuta. */
export const TYPE_T: number[] = TYPE_LINES.flatMap((l) => Array.from({length: l.text.length}, (_, k) => l.a + (k * (l.b - l.a)) / l.text.length));

/** Punch (zoom 3,5% + scossa leggera) sulle parole chiave. */
export const PUNCHES = [
  C.mailed, C.ticket, C.y1914, C.seventy, C.parcel, C.fifty, C.half, C.nothing, C.people, C.stamps, C.coat, C.better, C.chick,
  C.train2, C.cousin, C.eye, C.door, C.only, C.no, C.humans, C.delivery,
];
/** Colpi forti: scossa grande. */
export const SHAKES: number[] = [];

export {TOTAL};
