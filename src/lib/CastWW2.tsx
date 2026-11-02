import React from 'react';

/* =====================================================================
 * CAST DELLA SECONDA GUERRA MONDIALE (video lungo "Operation Mincemeat")
 * Stessa anatomia dei personaggi della guida (testa tonda, corpo a fagiolo, braccia a stecchino):
 * qui ci sono solo i "costumi", descritti da una scheda (SPECS) e disegnati a strati da Character.tsx:
 *   WWBody  → decorazioni sul corpo (colletto, cravatta, bottoni, cinturone, mostrine, medaglie…)
 *   WWHairBack / WWHead → capelli dietro e davanti alla testa, cappelli ed elmetti
 *   WWFace  → baffi, barba, occhiali, sigaro, bocchino (si spostano con la vista di profilo)
 *   WWRear  → testa vista di spalle
 * Hitler: caricatura riconoscibile (riga di lato con ciuffo, baffetto, giacca bruna, fascia rossa al braccio
 * con un disco bianco SENZA simboli). Niente simboli nazisti e niente saluti in nessuna scena.
 * ===================================================================== */

export type WWWho =
  | 'hitler' | 'churchill' | 'montagu' | 'cholmondeley' | 'fleming' | 'godfrey' | 'mountbatten' | 'spilsbury' | 'coroner' | 'martin' | 'glyndwr' | 'pam'
  | 'jewell' | 'sailor' | 'fisherman' | 'doctor' | 'consul' | 'spy' | 'navyES' | 'officerDE' | 'rommel' | 'general' | 'landser' | 'tommy' | 'driver' | 'historian' | 'officerRN' | 'officerRN2'
  // Australia 1932 (Short "The Emu War")
  | 'meredith' | 'sergeant' | 'gunner' | 'gunnerBare' | 'farmer' | 'birdman'
  // Francia, 1807 (Short "Napoleon and the Bunnies")
  | 'napoleon' | 'napoleonBare' | 'berthier' | 'grenadier' | 'huntsman' | 'peasant1807' | 'officerFR'
  // video lungo "6 Wars So Dumb": 1731 Jenkins, 1325 la secchia, 1896 Zanzibar, 1859 il maiale, 1872 il Kaiser
  | 'jenkins' | 'fandino' | 'sailorES' | 'mp1' | 'mp2' | 'mp3' | 'george2'
  | 'modenese' | 'bolognese' | 'podesta' | 'poet'
  | 'khalid' | 'hamud' | 'askari' | 'rawson'
  | 'cutlar' | 'griffin' | 'pickett' | 'usSoldier' | 'douglas' | 'baynes' | 'marine' | 'kaiser'
  // New York e Città del Capo, 1835 (Short "The Great Moon Hoax")
  | 'herschel' | 'poe' | 'editor' | 'newsboy' | 'nyGent' | 'nyGent2' | 'nyLady' | 'nyLady2' | 'nyWorker'
  // Idaho, 1914 (Short "Mailed May")
  | 'may' | 'mom1914' | 'dad1914' | 'clerk1914' | 'cousin1914' | 'grandma1914' | 'grandpa1914' | 'postmaster1914' | 'boy1914' | 'girl1914'
  // la stazione spaziale (Short "Space Helmet")
  | 'astro' | 'astro2' | 'crewA' | 'crewB' | 'capcom';

type Hair = 'hitler' | 'slick' | 'short' | 'wavy' | 'bald' | 'sides' | 'rolls' | 'messy' | 'forelock' | 'curly' | 'wig' | 'pigtails' | 'bun' | 'none';
type Hat = 'peak' | 'admiral' | 'navy' | 'navyWhite' | 'saddle' | 'rommel' | 'beret' | 'fedora' | 'panama' | 'flat' | 'brodie' | 'stahl' | 'sailor' | 'slouch' | 'bush' | 'bicorne' | 'bicornePlume' | 'bearskin' | 'tricorne' | 'cap1807'
  | 'turban' | 'fez' | 'kepi' | 'pickelhaube' | 'kettle' | 'shako' | 'crown' | 'tophat' | 'bonnet';
type FaceBit = 'tooth' | 'stache' | 'whiteStache' | 'handlebar' | 'thinStache' | 'beard' | 'stubble' | 'glasses' | 'roundGlasses' | 'cigar' | 'holder' | 'muttonchops' | 'goatee';
type Collar = 'tie' | 'bow' | 'roll' | 'open' | 'wing' | 'trench' | 'peter' | 'scarf' | 'none';

export type Spec = {
  coat: [string, string, string]; // giacca: [chiaro, base, ombra]
  brow: string;
  browW?: number;
  hair?: Hair;
  hairColor?: string;
  hat?: Hat;
  hatColor?: string;
  band?: string; // fascia del berretto
  face?: FaceBit[];
  collar?: Collar;
  tie?: string;
  dots?: boolean; // papillon a pois
  shirt?: string; // colore della camicia/colletto
  lapels?: string;
  buttons?: {color: string; double?: boolean};
  belt?: string;
  strap?: boolean; // bandoliera diagonale (Sam Browne)
  tabs?: string; // mostrine sul colletto
  medal?: 'iron' | 'wings' | 'ribbons' | 'pourlemerite' | 'legion';
  armband?: boolean;
  pockets?: boolean;
  pens?: boolean;
  chain?: boolean; // catenella dell'orologio
  stripes?: string; // maglia a righe
  patches?: boolean;
  lips?: string;
  skin?: 'tan' | 'brown' | 'dark';
  tabard?: {a: string; b: string; cross?: string}; // sopravveste medievale a due colori (con croce)
  suspenders?: string; // bretelle
  epaulettes?: string; // spalline con la frangia (colore)
  vest?: string; // panciotto visibile tra i risvolti
  sash?: string; // fascia in vita
  braid?: string; // ricami dorati sul petto
  ribbon?: string; // nastri delle trecce
};

const NAVY: [string, string, string] = ['#2f3d60', '#243252', '#18233a'];
const NAVY_BTN = {color: '#e2b84a', double: true};
const FIELD: [string, string, string] = ['#7c806a', '#6a6d59', '#55584a'];
const KHAKI: [string, string, string] = ['#9c8a5c', '#887749', '#6c5d38'];
const LAB: [string, string, string] = ['#ffffff', '#f1efea', '#d9d5cc'];
const AUS: [string, string, string] = ['#958556', '#807146', '#655934'];

export const SPECS: Record<WWWho, Spec> = {
  hitler: {coat: ['#9a8358', '#86704a', '#6a5636'], brow: '#17110e', browW: 20, hair: 'hitler', hairColor: '#17110e', face: ['tooth'], collar: 'tie', tie: '#2e2418', belt: '#3a2416', strap: true, buttons: {color: '#c9b27a'}, medal: 'iron', armband: true, pockets: true},
  churchill: {coat: ['#30303a', '#24242c', '#17171d'], brow: '#c9a27a', browW: 16, hair: 'bald', hairColor: '#dcb58c', face: ['cigar'], collar: 'bow', tie: '#2f5da8', dots: true, lapels: '#17171d', buttons: {color: '#0e0e12'}, chain: true},
  montagu: {coat: NAVY, brow: '#1d1410', hair: 'slick', hairColor: '#1d1410', collar: 'tie', tie: '#111', buttons: NAVY_BTN, lapels: '#18233a'},
  cholmondeley: {coat: ['#7387a8', '#617596', '#4b5d7b'], brow: '#6a4426', hair: 'short', hairColor: '#7a5030', face: ['handlebar', 'glasses'], collar: 'tie', tie: '#262b36', buttons: {color: '#d9c27a'}, belt: '#4b5d7b', medal: 'wings', pockets: true},
  fleming: {coat: NAVY, brow: '#2a1a12', hair: 'wavy', hairColor: '#2a1a12', face: ['holder'], collar: 'tie', tie: '#111', buttons: NAVY_BTN, lapels: '#18233a'},
  godfrey: {coat: NAVY, brow: '#e0dbd2', browW: 22, hair: 'short', hairColor: '#e9e4da', hat: 'admiral', hatColor: '#15151b', band: '#15151b', collar: 'tie', tie: '#111', buttons: NAVY_BTN, lapels: '#18233a', medal: 'ribbons'},
  mountbatten: {coat: NAVY, brow: '#2a1a12', hair: 'slick', hairColor: '#2e2016', collar: 'tie', tie: '#111', buttons: NAVY_BTN, lapels: '#18233a', medal: 'ribbons'},
  spilsbury: {coat: LAB, brow: '#a8a196', hair: 'short', hairColor: '#b9b2a6', face: ['glasses'], collar: 'wing', tie: '#2a2a32', shirt: '#ffffff', lapels: '#d9d5cc', pens: true},
  coroner: {coat: ['#3a3a40', '#2c2c32', '#1e1e24'], brow: '#3a3430', hair: 'sides', hairColor: '#4a4440', face: ['roundGlasses'], collar: 'tie', tie: '#6a1f24', lapels: '#1e1e24', chain: true},
  martin: {coat: KHAKI, brow: '#3a2a1e', hair: 'short', hairColor: '#3a2a1e', collar: 'tie', tie: '#5a4a2a', belt: '#5e5235', pockets: true, buttons: {color: '#b8a46a'}},
  glyndwr: {coat: ['#7a6450', '#65523f', '#4c3d2f'], brow: '#2a1a12', hair: 'messy', hairColor: '#2a1a12', hat: 'flat', hatColor: '#4f4c44', face: ['stubble'], collar: 'scarf', tie: '#7a3a2a', patches: true},
  pam: {coat: ['#6d9ad6', '#5585c6', '#3f6aa4'], brow: '#4a2a18', browW: 14, hair: 'rolls', hairColor: '#4a2a18', collar: 'peter', shirt: '#ffffff', lips: '#c0303a', buttons: {color: '#ffffff'}},
  jewell: {coat: NAVY, brow: '#2a1a12', hair: 'short', hairColor: '#2a1a12', hat: 'navy', hatColor: '#15151b', band: '#15151b', face: ['beard'], collar: 'roll', shirt: '#efeae0', buttons: NAVY_BTN},
  sailor: {coat: ['#f4f1ea', '#e6e1d6', '#ccc6b8'], brow: '#5a3a22', hair: 'short', hairColor: '#5a3a22', hat: 'sailor', hatColor: '#1b2238', collar: 'roll', shirt: '#e6e1d6'},
  fisherman: {coat: ['#f2efe6', '#e6e1d6', '#cfc8b8'], stripes: '#27406e', brow: '#1d1410', browW: 20, hair: 'short', hairColor: '#1d1410', hat: 'beret', hatColor: '#1b1b22', face: ['stache'], collar: 'open', shirt: '#e6e1d6', skin: 'tan'},
  doctor: {coat: LAB, brow: '#17110e', hair: 'slick', hairColor: '#17110e', face: ['thinStache'], collar: 'tie', tie: '#2a2a32', lapels: '#d9d5cc', pens: true, skin: 'tan'},
  consul: {coat: ['#efe6cf', '#e2d6b8', '#c9bb98'], brow: '#6a5a4a', hair: 'short', hairColor: '#8a7a68', hat: 'panama', hatColor: '#efe3c4', band: '#2a2420', face: ['glasses'], collar: 'tie', tie: '#2f4f7a', lapels: '#c9bb98'},
  spy: {coat: ['#c8b48a', '#b39e74', '#94805a'], brow: '#2a1a12', hair: 'slick', hairColor: '#2a1a12', hat: 'fedora', hatColor: '#3a3530', band: '#1a1614', face: ['thinStache'], collar: 'trench', tie: '#2a2a2a', belt: '#94805a', buttons: {color: '#5a4a34', double: true}},
  navyES: {coat: ['#ffffff', '#f2f0ea', '#d9d6cc'], brow: '#17110e', hair: 'slick', hairColor: '#17110e', hat: 'navyWhite', hatColor: '#ffffff', band: '#15151b', face: ['stache'], collar: 'tie', tie: '#111', buttons: {color: '#e2b84a', double: true}, skin: 'tan'},
  officerDE: {coat: FIELD, brow: '#3a2a1e', hair: 'short', hairColor: '#4a3626', hat: 'saddle', hatColor: '#6a6d59', band: '#2f4436', collar: 'tie', tie: '#2a2a2a', tabs: '#2f4436', buttons: {color: '#c9cbc0'}, belt: '#1d1a18', pockets: true},
  rommel: {coat: FIELD, brow: '#3a2a1e', browW: 20, hair: 'short', hairColor: '#4a3626', hat: 'rommel', hatColor: '#6a6d59', band: '#2f4436', collar: 'scarf', tie: '#e9e4da', tabs: '#2f4436', buttons: {color: '#c9cbc0'}, belt: '#1d1a18', medal: 'pourlemerite', pockets: true},
  general: {coat: KHAKI, brow: '#e0dbd2', browW: 22, hair: 'short', hairColor: '#d9d4cc', hat: 'peak', hatColor: '#887749', band: '#b02a2a', face: ['whiteStache'], collar: 'tie', tie: '#5a4a2a', tabs: '#b02a2a', buttons: {color: '#d4b45a'}, belt: '#5a3a22', strap: true, medal: 'ribbons', pockets: true},
  landser: {coat: FIELD, brow: '#5a3a22', hair: 'short', hairColor: '#5a3a22', hat: 'stahl', hatColor: '#5f6352', collar: 'none', belt: '#1d1a18', strap: true, buttons: {color: '#9a9c90'}},
  tommy: {coat: KHAKI, brow: '#5a3a22', hair: 'short', hairColor: '#5a3a22', hat: 'brodie', hatColor: '#6c6a44', collar: 'none', belt: '#a8a07a', strap: true, pockets: true},
  driver: {coat: ['#6a4630', '#573826', '#422a1c'], brow: '#2a1a12', hair: 'short', hairColor: '#2a1a12', hat: 'flat', hatColor: '#5a5248', collar: 'scarf', tie: '#e9e4da', buttons: {color: '#2a1a12'}},
  officerRN: {coat: NAVY, brow: '#5a3a22', hair: 'short', hairColor: '#5a3a22', hat: 'navy', hatColor: '#15151b', band: '#15151b', collar: 'roll', shirt: '#efeae0', buttons: NAVY_BTN},
  officerRN2: {coat: NAVY, brow: '#2a1a12', hair: 'short', hairColor: '#2a1a12', hat: 'navy', hatColor: '#15151b', band: '#15151b', face: ['stache'], collar: 'tie', tie: '#111', buttons: NAVY_BTN},
  historian: {coat: ['#6f8e6c', '#5d7b5a', '#4a6448'], brow: '#9a948a', hair: 'short', hairColor: '#bdb6aa', face: ['glasses'], collar: 'open', shirt: '#e9e4da'},
  // Australia 1932: il maggiore (berretto con visiera, baffi, nastrini della Grande Guerra), i due artiglieri col cappello
  // "slouch" (falda sinistra rialzata), il contadino reduce (cappello da bush, camicia scolorita, nastrino), l'ornitologo
  meredith: {coat: AUS, brow: '#3a2416', browW: 20, hair: 'short', hairColor: '#4a2e1c', hat: 'peak', hatColor: '#7f7048', band: '#5b2a22', face: ['stache'], collar: 'tie', tie: '#4f4528', tabs: '#9b2f26', buttons: {color: '#d9bd6a'}, belt: '#5a3820', strap: true, medal: 'ribbons', pockets: true},
  sergeant: {coat: AUS, brow: '#2a1a12', browW: 21, hair: 'short', hairColor: '#2a1a12', hat: 'slouch', hatColor: '#86744c', band: '#6b5a36', face: ['stache'], collar: 'none', belt: '#a8946a', strap: true, pockets: true, buttons: {color: '#c9ad5c'}},
  gunner: {coat: AUS, brow: '#7a4426', hair: 'short', hairColor: '#8a4e2a', hat: 'slouch', hatColor: '#86744c', band: '#6b5a36', collar: 'none', belt: '#a8946a', pockets: true, buttons: {color: '#c9ad5c'}},
  gunnerBare: {coat: AUS, brow: '#7a4426', hair: 'messy', hairColor: '#8a4e2a', collar: 'none', belt: '#a8946a', pockets: true, buttons: {color: '#c9ad5c'}},
  farmer: {coat: ['#d4b27c', '#bf9b62', '#9c7c48'], brow: '#5a3a22', browW: 20, hair: 'short', hairColor: '#6a4426', hat: 'bush', hatColor: '#6e4c2e', band: '#3a2a1e', face: ['stubble'], collar: 'open', shirt: '#e8dcc0', medal: 'ribbons', pockets: true, skin: 'tan'},
  // 1807: Napoleone (giacca blu, panciotto bianco, spalline d'oro, bicorno di traverso senza galloni), Berthier (ricami
  // d'oro, bicorno con le piume bianche, capelli ricci), granatiere della Guardia (risvolti bianchi, colbacco), battitore
  // della caccia in livrea verde col tricorno, contadino, ufficiale d'ordinanza
  napoleon: {coat: ['#36559a', '#2a4682', '#1d3160'], brow: '#2a1a12', browW: 20, hair: 'forelock', hairColor: '#3a2618', hat: 'bicorne', hatColor: '#141318', collar: 'wing', tie: '#fffaf0', shirt: '#fffaf0', lapels: '#1d3160', vest: '#fbf6ea', epaulettes: '#e2b84a', buttons: {color: '#e2b84a'}, medal: 'legion'},
  napoleonBare: {coat: ['#36559a', '#2a4682', '#1d3160'], brow: '#2a1a12', browW: 20, hair: 'forelock', hairColor: '#3a2618', collar: 'wing', tie: '#fffaf0', shirt: '#fffaf0', lapels: '#1d3160', vest: '#fbf6ea', epaulettes: '#e2b84a', buttons: {color: '#e2b84a'}, medal: 'legion'},
  berthier: {coat: ['#36559a', '#2a4682', '#1d3160'], brow: '#5a3420', browW: 18, hair: 'curly', hairColor: '#6a4426', hat: 'bicornePlume', hatColor: '#141318', band: '#e2b84a', collar: 'wing', tie: '#fffaf0', shirt: '#fffaf0', braid: '#e2b84a', epaulettes: '#e2b84a', sash: '#c0392b', buttons: {color: '#e2b84a', double: true}},
  grenadier: {coat: ['#36559a', '#2a4682', '#1d3160'], brow: '#2a1a12', browW: 22, hair: 'short', hairColor: '#2a1a12', hat: 'bearskin', hatColor: '#141318', face: ['stache'], collar: 'none', lapels: '#fbf6ea', epaulettes: '#c0392b', strap: true, belt: '#fbf6ea', buttons: {color: '#e2b84a', double: true}},
  huntsman: {coat: ['#4a7a47', '#3c6639', '#2b4a29'], brow: '#5a3a22', browW: 20, hair: 'short', hairColor: '#7a4a26', hat: 'tricorne', hatColor: '#1a181c', band: '#e2b84a', face: ['stubble'], collar: 'wing', tie: '#fffaf0', shirt: '#fffaf0', braid: '#e2b84a', belt: '#5a3820', buttons: {color: '#e2b84a'}},
  peasant1807: {coat: ['#d9cfb4', '#c8bc9c', '#a89a78'], brow: '#5a3a22', browW: 20, hair: 'messy', hairColor: '#7a5030', hat: 'cap1807', hatColor: '#6a3a2a', face: ['stubble'], collar: 'open', shirt: '#efe6d0', belt: '#5a3820', patches: true, skin: 'tan'},
  officerFR: {coat: ['#36559a', '#2a4682', '#1d3160'], brow: '#2a1a12', hair: 'short', hairColor: '#2a1a12', hat: 'bicorne', hatColor: '#141318', face: ['thinStache'], collar: 'wing', tie: '#fffaf0', shirt: '#fffaf0', lapels: '#c0392b', epaulettes: '#e2b84a', buttons: {color: '#e2b84a'}},
  // 1731–1739: la guerra dell'orecchio di Jenkins
  jenkins: {coat: ['#5d6d8e', '#4b5877', '#37415a'], brow: '#4a2e1a', browW: 20, hair: 'short', hairColor: '#6a4426', hat: 'tricorne', hatColor: '#1d1a1e', band: '#c9a24a', face: ['stubble'], collar: 'scarf', tie: '#fbf6ea', vest: '#e6d7b4', buttons: {color: '#c9a24a'}},
  fandino: {coat: ['#bd463c', '#a2352b', '#7a261e'], brow: '#17110e', browW: 22, hair: 'slick', hairColor: '#17110e', hat: 'tricorne', hatColor: '#1a1418', band: '#e2b84a', face: ['handlebar'], collar: 'wing', vest: '#e9c46a', epaulettes: '#e2b84a', buttons: {color: '#e2b84a'}, skin: 'tan'},
  sailorES: {coat: ['#ece4d0', '#ddd2b8', '#bfb294'], stripes: '#a83228', brow: '#1d1410', browW: 20, hair: 'messy', hairColor: '#1d1410', hat: 'cap1807', hatColor: '#a83228', face: ['stubble'], collar: 'open', belt: '#5a3820', skin: 'tan'},
  mp1: {coat: ['#5f7c4c', '#4d673b', '#3b4f2c'], brow: '#8a8580', hair: 'wig', hairColor: '#efebe3', collar: 'scarf', tie: '#fbf6ea', vest: '#e6d7b4', buttons: {color: '#c9a24a'}},
  mp2: {coat: ['#7c4c6c', '#673b59', '#4e2b43'], brow: '#8a8580', hair: 'wig', hairColor: '#e8e2d6', face: ['glasses'], collar: 'scarf', tie: '#fbf6ea', vest: '#d9c9a4', buttons: {color: '#c9a24a'}},
  mp3: {coat: ['#8c6c4a', '#765838', '#5a4229'], brow: '#8a8580', hair: 'wig', hairColor: '#f2eee6', face: ['stubble'], collar: 'scarf', tie: '#fbf6ea', vest: '#c94a3a', buttons: {color: '#c9a24a'}},
  george2: {coat: ['#c63d30', '#a82e22', '#7c2018'], brow: '#8a8580', hair: 'wig', hairColor: '#f2eee6', hat: 'crown', hatColor: '#e2b84a', collar: 'scarf', tie: '#fbf6ea', sash: '#2f5aa8', epaulettes: '#e2b84a', buttons: {color: '#e2b84a'}},
  // 1325: la guerra della secchia (Modena giallo-blu, Bologna croce rossa su bianco)
  modenese: {coat: ['#9aa0a6', '#848a90', '#686d72'], tabard: {a: '#2f5aa8', b: '#e8c14a'}, brow: '#3a2416', browW: 22, hair: 'short', hairColor: '#4a2e1a', hat: 'kettle', hatColor: '#a9b1b6', face: ['stubble'], collar: 'none', belt: '#5a3820'},
  bolognese: {coat: ['#9aa0a6', '#848a90', '#686d72'], tabard: {a: '#f4efe2', b: '#f4efe2', cross: '#c0392b'}, brow: '#3a2416', browW: 22, hair: 'short', hairColor: '#2a1a12', hat: 'kettle', hatColor: '#a9b1b6', face: ['stache'], collar: 'none', belt: '#5a3820'},
  podesta: {coat: ['#b8433a', '#9c3229', '#76231c'], brow: '#5a3a22', hair: 'short', hairColor: '#5a3a22', hat: 'beret', hatColor: '#7a1d1d', face: ['beard'], collar: 'none', belt: '#e2b84a', tabard: {a: '#f4efe2', b: '#f4efe2', cross: '#c0392b'}},
  poet: {coat: ['#3a3440', '#2c2732', '#1e1a22'], brow: '#2a1a12', hair: 'wavy', hairColor: '#2a1a12', face: ['thinStache', 'goatee'], collar: 'wing', vest: '#e6d7b4'},
  // 1896: la guerra anglo-zanzibariana
  khalid: {coat: ['#2f2c34', '#232027', '#17151b'], brow: '#17110e', browW: 22, hair: 'none', hairColor: '#17110e', hat: 'turban', hatColor: '#f4efe2', band: '#b8433a', face: ['beard'], collar: 'none', vest: '#f4efe2', sash: '#c9a24a', skin: 'brown'},
  hamud: {coat: ['#6a5640', '#56452f', '#3e3121'], brow: '#c9c4ba', hair: 'none', hairColor: '#e8e4dc', hat: 'turban', hatColor: '#e9e1cf', band: '#2f6d5a', face: ['beard'], collar: 'none', vest: '#f4efe2', skin: 'brown'},
  askari: {coat: ['#ece6d6', '#dcd3bd', '#bdb39a'], brow: '#17110e', hair: 'none', hat: 'fez', hatColor: '#b8312a', collar: 'none', belt: '#5a3820', strap: true, buttons: {color: '#c9a24a'}, skin: 'dark'},
  rawson: {coat: NAVY, brow: '#6a6560', hair: 'sides', hairColor: '#8a8580', hat: 'admiral', hatColor: '#1d2233', band: '#1d2233', face: ['beard'], collar: 'tie', tie: '#111', epaulettes: '#e2b84a', buttons: NAVY_BTN},
  // 1859–1872: la guerra del maiale (isola di San Juan)
  cutlar: {coat: ['#c79a5e', '#b0844a', '#8a6634'], brow: '#5a3a22', browW: 20, hair: 'messy', hairColor: '#7a5030', hat: 'panama', hatColor: '#dcc78c', band: '#5a3a22', face: ['beard'], collar: 'open', shirt: '#e8dcc0', suspenders: '#4a2e1a', patches: true, skin: 'tan'},
  griffin: {coat: ['#6c8452', '#586e40', '#43552f'], brow: '#a8481e', browW: 20, hair: 'short', hairColor: '#c0602a', hat: 'flat', hatColor: '#6a5a48', face: ['beard'], collar: 'open', shirt: '#e8dcc0', vest: '#8a6a4a'},
  pickett: {coat: ['#34456e', '#283860', '#1c2846'], brow: '#4a2e1a', browW: 20, hair: 'curly', hairColor: '#5a3a22', hat: 'kepi', hatColor: '#1f2a48', face: ['stache', 'goatee'], collar: 'roll', shirt: '#283860', belt: '#2a1e14', buttons: {color: '#e2b84a', double: true}},
  usSoldier: {coat: ['#34456e', '#283860', '#1c2846'], brow: '#3a2416', hair: 'short', hairColor: '#4a2e1a', hat: 'kepi', hatColor: '#1f2a48', face: ['stubble'], collar: 'roll', shirt: '#283860', belt: '#ece6d6', strap: true, buttons: {color: '#e2b84a'}},
  douglas: {coat: ['#3a3640', '#2c2832', '#1e1b22'], brow: '#c9c4ba', hair: 'sides', hairColor: '#cfcac0', collar: 'wing', tie: '#1a1a1a', vest: '#5a4a3a', chain: true},
  baynes: {coat: NAVY, brow: '#d9d4cc', hair: 'sides', hairColor: '#e8e4dc', hat: 'admiral', hatColor: '#1d2233', band: '#1d2233', face: ['whiteStache'], collar: 'tie', tie: '#111', epaulettes: '#e2b84a', buttons: NAVY_BTN},
  marine: {coat: ['#c63d30', '#a82e22', '#7c2018'], brow: '#3a2416', hair: 'short', hairColor: '#4a2e1a', hat: 'shako', hatColor: '#18161b', face: ['stache'], collar: 'roll', shirt: '#1d2233', belt: '#f4efe2', strap: true, buttons: {color: '#e2b84a'}},
  kaiser: {coat: ['#334064', '#283457', '#1c2540'], brow: '#e8e4dc', browW: 22, hair: 'none', hairColor: '#f4f1ea', hat: 'pickelhaube', hatColor: '#1a1a1e', face: ['muttonchops', 'whiteStache'], collar: 'roll', shirt: '#b8312a', epaulettes: '#e2b84a', buttons: {color: '#e2b84a', double: true}},
  // 1835: John Herschel (capelli arruffati, cravattone bianco, panciotto dorato con la catenella), Edgar Allan Poe (nero,
  // baffi, capelli mossi, cravatta nera), il direttore del Sun (papillon, panciotto, penne), lo strillone col berretto,
  // la folla di New York: signori col cilindro, signore con la cuffia, un operaio
  herschel: {coat: ['#5f6e52', '#4e5c43', '#3b4733'], brow: '#3a2416', browW: 20, hair: 'messy', hairColor: '#4a3020', collar: 'scarf', tie: '#fbf6ea', vest: '#d9b45a', chain: true, buttons: {color: '#c9a24a'}},
  poe: {coat: ['#2e2c32', '#232127', '#17161a'], brow: '#17110e', browW: 22, hair: 'wavy', hairColor: '#1d1612', face: ['stache'], collar: 'scarf', tie: '#141214', vest: '#3a3036', buttons: {color: '#2a2428'}},
  editor: {coat: ['#7a5a42', '#664834', '#4a3424'], brow: '#2a1a12', hair: 'slick', hairColor: '#2a1a12', face: ['thinStache', 'glasses'], collar: 'bow', tie: '#1d1a20', vest: '#c9a24a', pens: true, chain: true},
  newsboy: {coat: ['#a39272', '#8c7c5e', '#6c5e44'], brow: '#6a4426', browW: 18, hair: 'messy', hairColor: '#8a5530', hat: 'flat', hatColor: '#5e5248', collar: 'open', shirt: '#efe6d0', suspenders: '#5a3820', patches: true},
  nyGent: {coat: ['#3e4c70', '#313e5e', '#232d46'], brow: '#3a2416', hair: 'short', hairColor: '#4a2e1a', hat: 'tophat', hatColor: '#1d1b20', band: '#3a3438', face: ['muttonchops'], collar: 'scarf', tie: '#fbf6ea', vest: '#b8433a', buttons: {color: '#c9a24a'}},
  nyGent2: {coat: ['#6a5a48', '#574838', '#403428'], brow: '#8a8580', hair: 'sides', hairColor: '#b9b2a6', hat: 'tophat', hatColor: '#4a4044', band: '#1d1a1e', face: ['roundGlasses', 'whiteStache'], collar: 'scarf', tie: '#fbf6ea', vest: '#d9c48a', chain: true},
  nyLady: {coat: ['#b8607a', '#a24e68', '#7e3a50'], brow: '#4a2a18', browW: 14, hair: 'rolls', hairColor: '#5a3420', hat: 'bonnet', hatColor: '#f2e6c8', band: '#c0392b', collar: 'peter', shirt: '#fffaf0', lips: '#c0303a'},
  nyLady2: {coat: ['#4f9a96', '#3f8480', '#2e6460'], brow: '#8a5a2a', browW: 14, hair: 'rolls', hairColor: '#b07a3a', hat: 'bonnet', hatColor: '#f5d77a', band: '#2f5aa8', collar: 'peter', shirt: '#fffaf0', lips: '#c0303a'},
  nyWorker: {coat: ['#8a6a4a', '#755838', '#5a4229'], brow: '#2a1a12', browW: 20, hair: 'short', hairColor: '#2a1a12', hat: 'cap1807', hatColor: '#3a3a40', face: ['stubble'], collar: 'open', shirt: '#e8dcc0', suspenders: '#3a2a1e', patches: true},
  birdman: {coat: ['#8f7d5e', '#7b6a4c', '#61533a'], brow: '#2e2018', hair: 'wavy', hairColor: '#2e2018', face: ['roundGlasses'], collar: 'tie', tie: '#2f5d3a', lapels: '#61533a', pens: true, pockets: true},
  // Idaho, 1914: May (bambina, usa kid), i genitori, l'impiegato postale, il cugino Leonard (postino del treno), i nonni,
  // il direttore delle Poste severo, un altro bambino spedito
  may: {coat: ['#de4b3c', '#c63c2f', '#982b22'], brow: '#6a3a1e', browW: 16, hair: 'pigtails', hairColor: '#b8742e', ribbon: '#f5c842', collar: 'peter', shirt: '#fffaf0', buttons: {color: '#f6e7c4', double: true}},
  mom1914: {coat: ['#6688b4', '#52739f', '#3c5a80'], brow: '#4a2a18', browW: 14, hair: 'bun', hairColor: '#5a3420', collar: 'peter', shirt: '#fffaf0', lips: '#b83a3a', buttons: {color: '#fffaf0'}},
  dad1914: {coat: ['#d9c9a4', '#c4b38a', '#a3926a'], brow: '#3a2416', browW: 20, hair: 'short', hairColor: '#4a2e1a', hat: 'fedora', hatColor: '#6a5440', band: '#2a1e14', face: ['stache'], collar: 'open', shirt: '#e8dcc0', suspenders: '#5a3820', skin: 'tan'},
  clerk1914: {coat: ['#76808e', '#646d7a', '#4c535e'], brow: '#2a1a12', hair: 'slick', hairColor: '#2a1a12', hat: 'peak', hatColor: '#2b3348', band: '#2b3348', face: ['thinStache', 'roundGlasses'], collar: 'tie', tie: '#1d2233', vest: '#3a3f4a', buttons: {color: '#c9a24a'}, pens: true},
  cousin1914: {coat: ['#40527a', '#334468', '#25314c'], brow: '#6a4426', hair: 'short', hairColor: '#8a5530', hat: 'peak', hatColor: '#1f2740', band: '#c9a24a', collar: 'tie', tie: '#8a2a2a', buttons: {color: '#c9a24a'}, pockets: true},
  grandma1914: {coat: ['#a888b6', '#9273a2', '#745a82'], brow: '#9a948a', browW: 14, hair: 'bun', hairColor: '#dedad2', face: ['roundGlasses'], collar: 'peter', shirt: '#fffaf0', buttons: {color: '#fffaf0'}},
  grandpa1914: {coat: ['#76654f', '#62533f', '#4a3e2f'], brow: '#d9d4cc', browW: 20, hair: 'sides', hairColor: '#e8e4dc', face: ['whiteStache'], collar: 'open', shirt: '#efe6d0', vest: '#9a7a4a', chain: true},
  postmaster1914: {coat: ['#34323a', '#28262d', '#1b1a1f'], brow: '#c9c4ba', browW: 24, hair: 'sides', hairColor: '#cfcac0', face: ['whiteStache'], collar: 'wing', tie: '#1a1a1a', vest: '#4a4048', chain: true, buttons: {color: '#2a2428'}},
  girl1914: {coat: ['#4fa39a', '#3f8a82', '#2e6a64'], brow: '#4a2a18', browW: 15, hair: 'pigtails', hairColor: '#4a2a18', ribbon: '#f07aa0', collar: 'peter', shirt: '#fffaf0', buttons: {color: '#fffaf0'}},
  astro: {coat: ['#3d4f78', '#2f3f63', '#22304d'], brow: '#2a1a12', browW: 20, hair: 'short', hairColor: '#2a1a12', collar: 'open', shirt: '#3d4f78'},
  astro2: {coat: ['#3d4f78', '#2f3f63', '#22304d'], brow: '#6a4a2a', browW: 18, hair: 'bald', hairColor: '#6a4a2a', collar: 'open', shirt: '#3d4f78'},
  crewA: {coat: ['#5a7fa8', '#4a6d94', '#38557a'], brow: '#8a6a3a', browW: 14, hair: 'bun', hairColor: '#d9b56a', collar: 'open', shirt: '#5a7fa8', lips: '#c0605a'},
  crewB: {coat: ['#3f6a52', '#33583f', '#264430'], brow: '#8a8a8a', browW: 18, hair: 'sides', hairColor: '#a8a8a8', face: ['whiteStache'], collar: 'open', shirt: '#3f6a52'},
  capcom: {coat: ['#f4f4f0', '#e6e6e0', '#cfcfc8'], brow: '#4a2a18', browW: 18, hair: 'wavy', hairColor: '#5a3a22', face: ['glasses'], collar: 'tie', tie: '#2a3a6a', shirt: '#ffffff', pens: true},
  boy1914: {coat: ['#6f9460', '#5b7f4d', '#46623a'], brow: '#7a5a2a', browW: 16, hair: 'messy', hairColor: '#c9a050', hat: 'flat', hatColor: '#6a5a48', collar: 'open', shirt: '#efe6d0', suspenders: '#5a3820'},
};

export const WW_WHO = Object.keys(SPECS) as WWWho[];
export const isWW = (who: string): who is WWWho => who in SPECS;

/** Colori della pelle: normale, abbronzata (Spagna), pallida (il corpo di Major Martin). */
export const skinStops = (spec: Spec | null, pale: number): [string, string, string] => {
  const base: [string, string, string] =
    spec?.skin === 'tan' ? ['#f2cfa8', '#e4b488', '#cc9566'] : spec?.skin === 'brown' ? ['#dcaa7e', '#c48f62', '#a06c44'] : spec?.skin === 'dark' ? ['#ae7a52', '#93613d', '#70462a'] : ['#fde8d3', '#f7d8bb', '#e9b791'];
  if (pale <= 0) return base;
  const P: [string, string, string] = ['#eceee8', '#d6dad2', '#b9bfb6'];
  const mixHex = (a: string, b: string, k: number) => {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const ch = (s: number) => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
    return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
  };
  return [mixHex(base[0], P[0], pale), mixHex(base[1], P[1], pale), mixHex(base[2], P[2], pale)];
};

/* ---------------------------------------------------------------- CORPO (coordinate del personaggio: piedi in 0,0) */
export const WWBody: React.FC<{who: WWWho; line: string; back: boolean; uid: string; bean: string}> = ({who, line, back, uid, bean}) => {
  const s = SPECS[who];
  const sh = s.shirt ?? '#fffaf0';
  return (
    <g>
      {s.stripes && (
        <g>
          <defs>
            <pattern id={`str${uid}`} width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="40" height="40" fill="none" />
              <rect y="0" width="40" height="15" fill={s.stripes} />
            </pattern>
          </defs>
          <path d={bean} fill={`url(#str${uid})`} opacity={0.9} />
          <path d={bean} fill="none" stroke={line} strokeWidth={10} strokeLinejoin="round" />
        </g>
      )}
      {s.tabard && (
        <g>
          <defs>
            <clipPath id={`tb${uid}`}>
              <path d={bean} />
            </clipPath>
          </defs>
          <g clipPath={`url(#tb${uid})`}>
            <rect x={-150} y={back ? -470 : -420} width={150} height={300} fill={back ? s.tabard.b : s.tabard.a} />
            <rect x={0} y={back ? -470 : -420} width={150} height={300} fill={back ? s.tabard.a : s.tabard.b} />
            {!back && <path d="M -70 -420 L 0 -380 L 70 -420" fill="none" stroke={line} strokeWidth={5} opacity={0.6} />}
            {s.tabard.cross && (
              <g fill={s.tabard.cross}>
                <rect x={-17} y={-410} width={34} height={240} />
                <rect x={-120} y={-342} width={240} height={34} />
              </g>
            )}
            <path d="M -150 -260 L 150 -260" stroke={line} strokeWidth={4} opacity={0.35} />
          </g>
          <path d={bean} fill="none" stroke={line} strokeWidth={10} strokeLinejoin="round" />
        </g>
      )}
      {s.suspenders && !back && <path d="M -62 -448 L -48 -196 M 62 -448 L 48 -196" stroke={s.suspenders} strokeWidth={16} strokeLinecap="round" />}
      {s.suspenders && back && <path d="M -62 -448 L 0 -320 L 62 -448 M 0 -320 L 0 -196" stroke={s.suspenders} strokeWidth={16} strokeLinecap="round" fill="none" />}
      {s.patches && (
        <g>
          <path d="M -96 -300 l 46 -8 l 6 44 l -48 6 Z" fill="#8a7458" stroke={line} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 48 -250 l 40 4 l -4 40 l -42 -6 Z" fill="#5a4a38" stroke={line} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
      {!back && s.lapels && <path d="M -84 -446 L -14 -310 L -64 -416 Z M 84 -446 L 14 -310 L 64 -416 Z" fill={s.lapels} stroke={line} strokeWidth={5} strokeLinejoin="round" />}
      {/* colletto */}
      {!back && (s.collar === 'tie' || s.collar === 'wing') && (
        <g>
          <path d="M -40 -452 L 0 -398 L 40 -452 Z" fill={sh} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {s.collar === 'wing' && <path d="M -40 -452 L -22 -424 L -6 -440 Z M 40 -452 L 22 -424 L 6 -440 Z" fill="#ffffff" stroke={line} strokeWidth={4} strokeLinejoin="round" />}
          <path d="M -11 -420 L 11 -420 L 15 -336 L 0 -316 L -15 -336 Z" fill={s.tie ?? '#222'} stroke={line} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -10 -420 L 10 -420 L 7 -404 L -7 -404 Z" fill={s.tie ?? '#222'} stroke={line} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
      {!back && s.collar === 'bow' && (
        <g>
          <path d="M -40 -452 L 0 -404 L 40 -452 Z" fill={sh} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <path d="M 0 -424 L -46 -446 L -46 -398 Z M 0 -424 L 46 -446 L 46 -398 Z" fill={s.tie} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {s.dots && [[-30, -432], [-34, -410], [30, -432], [34, -410], [-20, -420], [20, -420]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#ffffff" />)}
          <rect x={-9} y={-434} width={18} height={20} rx={4} fill={s.tie} stroke={line} strokeWidth={5} />
        </g>
      )}
      {s.collar === 'roll' && <path d="M -96 -440 Q 0 -404 96 -440 L 92 -468 Q 0 -432 -92 -468 Z" fill={sh} stroke={line} strokeWidth={6} strokeLinejoin="round" />}
      {!back && s.collar === 'open' && <path d="M -44 -452 L 0 -392 L 44 -452 M -44 -452 L -30 -420 L 0 -392 M 44 -452 L 30 -420 L 0 -392" fill="#d9a87e" stroke={line} strokeWidth={6} strokeLinejoin="round" />}
      {!back && s.collar === 'peter' && (
        <g>
          <path d="M 0 -440 C -30 -454 -80 -452 -84 -428 C -70 -406 -26 -408 0 -440 Z M 0 -440 C 30 -454 80 -452 84 -428 C 70 -406 26 -408 0 -440 Z" fill={sh} stroke={line} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
      {s.collar === 'trench' && (
        <g>
          <path d="M -104 -450 L -70 -520 L -30 -470 L -10 -380 Z M 104 -450 L 70 -520 L 30 -470 L 10 -380 Z" fill={s.coat[0]} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {!back && <path d="M -26 -452 L 0 -400 L 26 -452 Z" fill={sh} stroke={line} strokeWidth={5} strokeLinejoin="round" />}
        </g>
      )}
      {s.collar === 'scarf' && (
        <g>
          <path d="M -86 -452 Q 0 -414 86 -452 Q 92 -430 80 -418 Q 0 -388 -80 -418 Q -92 -430 -86 -452 Z" fill={s.tie} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {!back && <path d="M 30 -414 L 44 -330 L 70 -336 L 58 -418 Z" fill={s.tie} stroke={line} strokeWidth={5} strokeLinejoin="round" />}
        </g>
      )}
      {!back && s.tabs && <path d="M -64 -446 l 34 6 l -6 22 l -34 -6 Z M 64 -446 l -34 6 l 6 22 l 34 -6 Z" fill={s.tabs} stroke={line} strokeWidth={4} strokeLinejoin="round" />}
      {!back && s.medal === 'pourlemerite' && (
        <g transform="translate(0 -392)">
          <path d="M 0 -18 L 6 -6 L 18 0 L 6 6 L 0 18 L -6 6 L -18 0 L -6 -6 Z" fill="#2f6db3" stroke="#e2b84a" strokeWidth={4} strokeLinejoin="round" />
        </g>
      )}
      {!back && s.vest && (
        <g>
          <path d="M -46 -448 L 46 -448 L 58 -236 L -58 -236 Z" fill={s.vest} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -84 -446 L -34 -300 L -56 -236 L -112 -250 C -120 -330 -112 -420 -84 -446 Z M 84 -446 L 34 -300 L 56 -236 L 112 -250 C 120 -330 112 -420 84 -446 Z" fill={s.coat[1]} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {[-410, -370, -330, -290].map((y) => <circle key={y} cx={0} cy={y} r={5} fill="#d9cfb8" stroke={line} strokeWidth={2} />)}
        </g>
      )}
      {!back && s.braid && (
        <g stroke={s.braid} strokeWidth={6} fill="none" strokeLinecap="round">
          {[-410, -370, -330, -290].map((y) => <path key={y} d={`M -86 ${y} q 30 -10 58 0 M 86 ${y} q -30 -10 -58 0`} />)}
          <path d="M -40 -450 Q 0 -430 40 -450" />
        </g>
      )}
      {!back && s.medal === 'legion' && (
        <g transform="translate(-58 -360)">
          <path d="M -8 -26 L 8 -26 L 8 -6 L -8 -6 Z" fill="#c0392b" stroke={line} strokeWidth={3} />
          <path d="M 0 -8 L 5 2 L 15 2 L 7 8 L 10 18 L 0 12 L -10 18 L -7 8 L -15 2 L -5 2 Z" fill="#fffaf0" stroke="#e2b84a" strokeWidth={3} strokeLinejoin="round" />
        </g>
      )}
      {s.sash && <path d="M -124 -236 Q 0 -218 124 -236 L 124 -206 Q 0 -190 -124 -206 Z" fill={s.sash} stroke={line} strokeWidth={6} strokeLinejoin="round" />}
      {s.sash && !back && <path d="M 100 -216 L 116 -150 L 92 -146 L 86 -206 Z M 112 -214 L 140 -156 L 120 -148 L 100 -206 Z" fill={s.sash} stroke={line} strokeWidth={5} strokeLinejoin="round" />}
      {/* bottoni */}
      {!back && s.buttons &&
        (s.buttons.double ? [-34, 34] : [0]).map((x) =>
          [-372, -322, -272, -222].map((y) => <circle key={`${x}${y}`} cx={x + (s.collar === 'tie' && !s.buttons?.double ? 0 : 0)} cy={y} r={7} fill={s.buttons!.color} stroke={line} strokeWidth={3} />),
        )}
      {!back && s.pockets && (
        <g fill="none" stroke={line} strokeWidth={5} strokeLinejoin="round" opacity={0.75}>
          <path d="M -92 -380 L -44 -380 L -44 -334 L -92 -334 Z M -92 -380 L -68 -366 L -44 -380" />
          <path d="M 44 -380 L 92 -380 L 92 -334 L 44 -334 Z M 44 -380 L 68 -366 L 92 -380" />
        </g>
      )}
      {!back && s.pens && (
        <g>
          <path d="M 52 -360 L 96 -360 L 96 -322 L 52 -322 Z" fill="none" stroke={line} strokeWidth={5} />
          <path d="M 62 -378 L 62 -350 M 76 -384 L 76 -350" stroke="#2f5da8" strokeWidth={7} strokeLinecap="round" />
        </g>
      )}
      {!back && s.chain && <path d="M -86 -280 Q -50 -250 -10 -276" stroke="#d4b45a" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {!back && s.medal === 'iron' && (
        <g transform="translate(66 -312)">
          <path d="M -6 -22 L 6 -22 L 4 -6 L 20 -8 L 20 6 L 4 4 L 6 22 L -6 22 L -4 4 L -20 6 L -20 -8 L -4 -6 Z" fill="#141414" stroke="#d9d4cc" strokeWidth={4} strokeLinejoin="round" />
        </g>
      )}
      {!back && s.medal === 'wings' && (
        <g transform="translate(64 -394)">
          <path d="M 0 0 C -20 -14 -44 -12 -56 -4 C -40 -2 -20 4 0 8 C 20 4 40 -2 56 -4 C 44 -12 20 -14 0 0 Z" fill="#f4f1ea" stroke={line} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={0} cy={0} r={9} fill="#d4b45a" stroke={line} strokeWidth={3} />
        </g>
      )}
      {!back && s.medal === 'ribbons' && (
        <g transform="translate(40 -400)">
          {['#b02a2a', '#2f6db3', '#e2b84a', '#3f8a4a', '#7a2a6a', '#e9e4da'].map((c, i) => (
            <rect key={i} x={(i % 3) * 18} y={Math.floor(i / 3) * 12} width={17} height={11} fill={c} stroke={line} strokeWidth={2} />
          ))}
        </g>
      )}
      {s.belt && (
        <g>
          <path d="M -124 -240 Q 0 -226 124 -240 L 122 -212 Q 0 -198 -122 -212 Z" fill={s.belt} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {!back && <rect x={-16} y={-238} width={32} height={30} rx={4} fill="none" stroke="#c9b27a" strokeWidth={5} />}
        </g>
      )}
      {s.strap && <path d={back ? 'M 80 -446 L -100 -236' : 'M -80 -446 L 100 -236'} stroke={s.belt ?? '#3a2416'} strokeWidth={15} strokeLinecap="round" />}
      {s.strap && <path d={back ? 'M 80 -446 L -100 -236' : 'M -80 -446 L 100 -236'} stroke={line} strokeWidth={3} strokeLinecap="round" opacity={0.5} />}
      {s.epaulettes && [-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 96} -444)`}>
          {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-26 + i * 8.6} 6 L ${-28 + i * 9.2} 40`} stroke={s.epaulettes} strokeWidth={6} strokeLinecap="round" />)}
          <ellipse cx={0} cy={2} rx={36} ry={16} fill={s.epaulettes} stroke={line} strokeWidth={6} />
        </g>
      ))}
    </g>
  );
};

/** Fascia al braccio sinistro di Hitler: banda rossa con un disco bianco, SENZA simboli. Punti lungo la curva del braccio. */
export const Armband: React.FC<{sx: number; sy: number; mx: number; my: number; ex: number; ey: number; line: string}> = ({sx, sy, mx, my, ex, ey, line}) => {
  const q = (t: number) => ({
    x: (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * ex,
    y: (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ey,
  });
  const a = q(0.2);
  const b = q(0.36);
  const c = q(0.28);
  return (
    <g>
      <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke={line} strokeWidth={30} strokeLinecap="butt" />
      <path d={`M ${a.x} ${a.y} L ${b.x} ${b.y}`} stroke="#c42a24" strokeWidth={22} strokeLinecap="butt" />
      <circle cx={c.x} cy={c.y} r={8} fill="#ffffff" />
    </g>
  );
};

/* ---------------------------------------------------------------- TESTA (coordinate della testa: centro 0,0, raggio 165) */
const sideHair = (c: string, line: string) => (
  <g>
    <path d="M -166 -10 C -172 -70 -158 -110 -128 -128 L -112 -96 Q -140 -70 -146 -16 Z" fill={c} stroke={line} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 166 -10 C 172 -70 158 -110 128 -128 L 112 -96 Q 140 -70 146 -16 Z" fill={c} stroke={line} strokeWidth={7} strokeLinejoin="round" />
  </g>
);

/** Parrucca incipriata del Settecento: boccoli orizzontali ai lati della testa (anche sotto la corona). */
const wigRolls = (c: string, line: string) => (
  <g>
    {[-1, 1].map((sd) =>
      [0, 1].map((i) => (
        <g key={`${sd}${i}`}>
          <ellipse cx={sd * (172 - i * 4)} cy={-56 + i * 50} rx={40} ry={26} fill={c} stroke={line} strokeWidth={7} />
          <path d={`M ${sd * (150 - i * 4)} ${-62 + i * 50} q ${sd * 22} -10 ${sd * 44} 0`} stroke="#c9c2b4" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      )),
    )}
  </g>
);

const HairFront: React.FC<{s: Spec; line: string}> = ({s, line}) => {
  const c = s.hairColor ?? '#2a1a12';
  switch (s.hair) {
    case 'hitler':
      return (
        <g>
          {/* calotta con riga a sinistra e ciuffo che scende di traverso sulla fronte (verso destra) */}
          <path d="M -165 -6 C -176 -142 -82 -180 8 -176 C 112 -172 174 -110 165 -6 C 156 -40 146 -60 128 -62 C 96 -64 52 -84 4 -112 C -40 -132 -64 -128 -86 -120 C -124 -104 -152 -70 -165 -6 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          <path d="M -70 -170 Q -66 -146 -78 -122" stroke="#3a3330" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M -40 -150 Q 30 -130 104 -86 M -10 -164 Q 60 -146 130 -100" stroke="#3a3330" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'slick':
      return (
        <g>
          <path d="M -163 -16 C -174 -150 -70 -182 20 -176 C 122 -170 174 -110 163 -16 C 152 -88 112 -118 40 -118 C -12 -118 -50 -126 -78 -114 C -118 -100 -150 -66 -163 -16 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          <path d="M -56 -172 Q -58 -146 -74 -118" stroke="#ffffff" strokeOpacity={0.25} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M -20 -160 Q 50 -150 110 -120" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'short':
      return <path d="M -163 -24 C -172 -150 -76 -180 0 -178 C 76 -180 172 -150 163 -24 C 148 -96 100 -124 0 -122 C -100 -124 -148 -96 -163 -24 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />;
    case 'wavy':
      return (
        <g>
          <path d="M -163 -20 C -176 -150 -100 -196 -30 -196 C 20 -214 70 -200 96 -186 C 150 -170 176 -110 163 -20 C 150 -86 120 -112 60 -116 C 30 -136 -10 -128 -40 -116 C -100 -116 -146 -80 -163 -20 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          <path d="M -60 -176 Q -20 -150 -40 -122 M 20 -190 Q 60 -170 50 -132" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'bald':
      return (
        <g>
          <path d="M -166 10 C -172 -40 -160 -76 -140 -92 C -134 -60 -144 -20 -150 20 Z M 166 10 C 172 -40 160 -76 140 -92 C 134 -60 144 -20 150 20 Z" fill={c} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -30 -164 Q -4 -186 20 -166 M 0 -166 Q 30 -184 50 -160" stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M -70 -120 Q -20 -146 40 -132" stroke="#ffffff" strokeOpacity={0.45} strokeWidth={12} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'sides':
      return (
        <g>
          <path d="M -166 0 C -172 -60 -156 -100 -120 -120 C -116 -80 -140 -40 -146 6 Z M 166 0 C 172 -60 156 -100 120 -120 C 116 -80 140 -40 146 6 Z" fill={c} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -60 -130 Q -10 -150 40 -138" stroke="#ffffff" strokeOpacity={0.4} strokeWidth={11} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'rolls':
      return (
        <g>
          <path d="M -166 0 C -178 -110 -120 -170 -30 -170 C 60 -176 160 -140 166 0 C 146 -80 100 -104 30 -110 C -40 -114 -130 -96 -166 0 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          <circle cx={-78} cy={-150} r={52} fill={c} stroke={line} strokeWidth={9} />
          <circle cx={74} cy={-152} r={52} fill={c} stroke={line} strokeWidth={9} />
          <path d="M -100 -170 Q -80 -186 -58 -170 M 52 -172 Q 74 -188 96 -172" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'forelock':
    case 'curly':
      return (
        <g>
          <path d="M -163 -24 C -172 -150 -76 -180 0 -178 C 76 -180 172 -150 163 -24 C 148 -96 100 -124 0 -122 C -100 -124 -148 -96 -163 -24 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          {s.hair === 'forelock' && <path d="M -10 -130 C -30 -96 6 -76 22 -96 C 30 -108 16 -118 8 -108" fill="none" stroke={c} strokeWidth={13} strokeLinecap="round" />}
        </g>
      );
    case 'wig':
      return (
        <g>
          <path d="M -166 -14 C -180 -168 -76 -198 0 -196 C 76 -198 180 -168 166 -14 C 150 -100 100 -128 0 -126 C -100 -128 -150 -100 -166 -14 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          <path d="M -90 -170 Q -40 -186 10 -178 M 30 -182 Q 80 -178 120 -156" stroke="#c9c2b4" strokeWidth={6} fill="none" strokeLinecap="round" />
          {wigRolls(c, line)}
        </g>
      );
    case 'pigtails':
      return (
        <g>
          <path d="M -163 -20 C -172 -150 -76 -182 0 -180 C 76 -182 172 -150 163 -20 C 150 -86 104 -112 16 -118 L 0 -166 L -16 -118 C -104 -112 -150 -86 -163 -20 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          <path d="M -40 -168 Q -70 -150 -96 -120 M 40 -168 Q 70 -150 96 -120" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={7} fill="none" strokeLinecap="round" />
          {[-1, 1].map((sd) => <circle key={sd} cx={sd * 158} cy={-34} r={26} fill={s.ribbon ?? '#f5c842'} stroke={line} strokeWidth={7} />)}
        </g>
      );
    case 'bun':
      return (
        <g>
          <circle cx={0} cy={-196} r={56} fill={c} stroke={line} strokeWidth={9} />
          <path d="M -26 -222 Q 0 -238 24 -220" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M -165 -6 C -178 -146 -80 -178 0 -176 C 80 -178 178 -146 165 -6 C 150 -86 96 -118 0 -112 C -96 -118 -150 -86 -165 -6 Z" fill={c} stroke={line} strokeWidth={9} strokeLinejoin="round" />
          <path d="M -90 -150 Q -40 -128 0 -112 M 90 -150 Q 40 -128 0 -112" stroke="#000000" strokeOpacity={0.12} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'messy':
      return <path d="M -166 0 C -176 -120 -120 -160 -60 -150 L -40 -170 L -10 -150 L 30 -176 L 50 -150 L 100 -160 C 150 -130 176 -80 166 0 C 150 -60 120 -100 60 -100 C 0 -90 -100 -100 -166 0 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />;
    default:
      return null;
  }
};

/** Capelli che stanno dietro la testa (boccoli di Pam che scendono sulle spalle). */
/** Trecce con il nastro (May): quattro maglie che scendono di lato e un ciuffo finale. sway = gradi di oscillazione. */
export const Braids: React.FC<{c: string; ribbon: string; line: string; sway?: number}> = ({c, ribbon, line, sway = 0}) => (
  <g>
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`rotate(${sway} ${sd * 150} -40)`}>
        {[0, 1, 2, 3].map((i) => (
          <ellipse key={i} cx={sd * (166 + i * 9)} cy={-6 + i * 40} rx={28 - i * 2} ry={30} fill={c} stroke={line} strokeWidth={7} transform={`rotate(${-sd * 12} ${sd * (166 + i * 9)} ${-6 + i * 40})`} />
        ))}
        <path d={`M ${sd * 186} 140 L ${sd * 176} 196 L ${sd * 196} 180 L ${sd * 212} 198 L ${sd * 208} 140 Z`} fill={c} stroke={line} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${sd * 196} 136 L ${sd * 160} 116 L ${sd * 164} 156 Z M ${sd * 196} 136 L ${sd * 232} 116 L ${sd * 228} 156 Z`} fill={ribbon} stroke={line} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={sd * 196} cy={136} r={10} fill={ribbon} stroke={line} strokeWidth={5} />
      </g>
    ))}
  </g>
);

export const WWHairBack: React.FC<{who: WWWho; line: string; sway?: number}> = ({who, line, sway = 0}) => {
  const s = SPECS[who];
  if (s.hair === 'pigtails') return <Braids c={s.hairColor ?? '#b8742e'} ribbon={s.ribbon ?? '#f5c842'} line={line} sway={sway} />;
  if (s.hair !== 'rolls') return null;
  return <path d="M -176 -20 C -200 120 -170 210 -110 236 C -70 250 -40 214 -60 160 L 60 160 C 40 214 70 250 110 236 C 170 210 200 120 176 -20 Z" fill={s.hairColor} stroke={line} strokeWidth={9} strokeLinejoin="round" />;
};

const Visor: React.FC<{line: string; gold?: boolean}> = ({line, gold}) => (
  <g>
    <path d="M -142 -118 Q 0 -94 142 -118 Q 124 -76 0 -70 Q -124 -76 -142 -118 Z" fill="#141414" stroke={line} strokeWidth={7} strokeLinejoin="round" />
    {gold && <path d="M -110 -96 Q -60 -84 -20 -82 M 110 -96 Q 60 -84 20 -82" stroke="#e2b84a" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="10 7" />}
  </g>
);

const HatShape: React.FC<{s: Spec; line: string; rear?: boolean}> = ({s, line, rear = false}) => {
  const c = s.hatColor ?? '#333';
  const band = s.band ?? '#222';
  switch (s.hat) {
    case 'peak':
    case 'admiral':
    case 'navy':
    case 'navyWhite':
      return (
        <g>
          <path d="M -178 -150 C -196 -232 -104 -268 0 -268 C 104 -268 196 -232 178 -150 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -170 -160 Q 0 -138 170 -160 L 166 -118 Q 0 -98 -166 -118 Z" fill={band} stroke={line} strokeWidth={7} strokeLinejoin="round" />
          {!rear && <Visor line={line} gold={s.hat === 'admiral'} />}
          {!rear && s.hat !== 'peak' && (
            <g transform="translate(0 -168)">
              <ellipse rx={30} ry={24} fill="#e2b84a" stroke={line} strokeWidth={5} />
              <ellipse rx={13} ry={10} fill="#141414" />
            </g>
          )}
          {!rear && s.hat === 'peak' && <circle cx={0} cy={-170} r={18} fill="#d4b45a" stroke={line} strokeWidth={5} />}
        </g>
      );
    case 'saddle':
    case 'rommel':
      return (
        <g>
          <path d="M -174 -146 C -186 -196 -150 -300 0 -316 C 150 -300 186 -196 174 -146 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -168 -158 Q 0 -136 168 -158 L 164 -118 Q 0 -98 -164 -118 Z" fill={band} stroke={line} strokeWidth={7} strokeLinejoin="round" />
          {!rear && <path d="M -150 -150 Q 0 -128 150 -150" stroke="#c9cbc0" strokeWidth={5} fill="none" />}
          {!rear && <Visor line={line} />}
          {!rear && <ellipse cx={0} cy={-138} rx={14} ry={10} fill="#c9cbc0" stroke={line} strokeWidth={4} />}
          {s.hat === 'rommel' && !rear && (
            <g transform="translate(0 -206)">
              <path d="M -150 6 Q 0 -10 150 6" stroke="#2a2420" strokeWidth={12} fill="none" />
              {[-48, 48].map((x) => (
                <g key={x}>
                  <circle cx={x} cy={0} r={34} fill="#8fb8c9" stroke="#2a2420" strokeWidth={10} />
                  <path d={`M ${x - 16} -12 Q ${x - 4} -20 ${x + 8} -16`} stroke="#ffffff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
                </g>
              ))}
            </g>
          )}
        </g>
      );
    case 'beret':
      return (
        <g transform="rotate(-8)">
          <path d="M -176 -96 C -200 -190 -70 -236 40 -222 C 150 -210 200 -150 170 -100 Q 0 -70 -176 -96 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -10 -224 L -4 -250" stroke={line} strokeWidth={9} strokeLinecap="round" />
        </g>
      );
    case 'fedora':
    case 'panama':
      return (
        <g>
          <ellipse cx={0} cy={-122} rx={240} ry={44} fill={c} stroke={line} strokeWidth={8} />
          <path d="M -128 -128 C -134 -230 -80 -270 0 -250 C 80 -270 134 -230 128 -128 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -128 -150 Q 0 -136 128 -150 L 128 -128 Q 0 -114 -128 -128 Z" fill={band} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {!rear && <path d="M -30 -248 Q 0 -226 30 -248" stroke={line} strokeWidth={6} fill="none" />}
        </g>
      );
    case 'flat':
      return (
        <g>
          <path d="M -172 -100 C -184 -206 120 -236 184 -128 L 236 -104 Q 120 -82 -172 -100 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          {!rear && <path d="M 30 -112 Q 130 -116 230 -104" stroke={line} strokeWidth={5} fill="none" opacity={0.6} />}
        </g>
      );
    case 'brodie':
      return (
        <g>
          <ellipse cx={0} cy={-128} rx={236} ry={46} fill={c} stroke={line} strokeWidth={8} />
          <path d="M -150 -134 C -150 -250 150 -250 150 -134 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -90 -210 Q -20 -236 40 -222" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={10} fill="none" strokeLinecap="round" />
          {!rear && <path d="M -150 -110 Q -150 60 -60 120 M 150 -110 Q 150 60 60 120" stroke="#5a4a2a" strokeWidth={6} fill="none" opacity={0.6} />}
        </g>
      );
    case 'stahl':
      return (
        <g>
          <path d="M -180 -10 C -196 -170 -110 -256 0 -256 C 110 -256 196 -170 180 -10 L 150 -26 Q 146 -90 118 -106 Q 0 -96 -118 -106 Q -146 -90 -150 -26 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -100 -210 Q -30 -238 40 -226" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'slouch':
      // cappello australiano: falda destra larga, falda sinistra rialzata e fermata dal fregio a raggiera
      return (
        <g>
          <path d="M -118 -128 Q -196 -150 -190 -286 Q -150 -250 -96 -214 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <circle cx={-160} cy={-226} r={17} fill="#c9a24a" stroke={line} strokeWidth={5} />
          {Array.from({length: 8}, (_, i) => <path key={i} d={`M -160 -226 L ${-160 + Math.cos((i * Math.PI) / 4) * 13} ${-226 + Math.sin((i * Math.PI) / 4) * 13}`} stroke="#8a6a24" strokeWidth={3} />)}
          <path d="M -112 -112 Q 60 -88 244 -112 Q 250 -140 220 -146 Q 60 -150 -112 -142 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -130 -132 C -138 -236 -76 -262 0 -246 C 76 -262 138 -236 130 -132 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -36 -250 Q 0 -226 36 -250" stroke={line} strokeWidth={6} fill="none" opacity={0.55} />
          <path d="M -130 -158 Q 0 -140 130 -158 L 130 -132 Q 0 -116 -130 -132 Z" fill={band} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {!rear && <path d="M -110 -146 Q -40 -138 20 -140 M 30 -148 Q 80 -150 124 -146" stroke="#ffffff" strokeOpacity={0.22} strokeWidth={5} fill="none" />}
        </g>
      );
    case 'bush':
      return (
        <g>
          <path d="M -262 -100 Q -250 -140 -150 -142 Q 0 -150 150 -142 Q 250 -140 262 -100 Q 240 -118 150 -116 Q 0 -110 -150 -116 Q -240 -118 -262 -100 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -124 -134 C -132 -232 -70 -258 0 -242 C 70 -258 132 -232 124 -134 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -40 -246 Q 0 -222 40 -246" stroke={line} strokeWidth={6} fill="none" opacity={0.5} />
          <path d="M -124 -160 Q 0 -146 124 -160 L 124 -136 Q 0 -122 -124 -136 Z" fill={band} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -90 -200 Q -40 -224 20 -216" stroke="#ffffff" strokeOpacity={0.16} strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'bicorne':
    case 'bicornePlume':
      // bicorno portato "di traverso" (en bataille): mezzaluna larga con le punte ai lati, coccarda tricolore
      return (
        <g>
          {s.hat === 'bicornePlume' && <path d="M -268 -112 Q -230 -250 0 -300 Q 230 -250 268 -112 Q 220 -230 0 -270 Q -220 -230 -268 -112 Z" fill="#fffaf0" stroke={line} strokeWidth={6} strokeLinejoin="round" />}
          <path d="M -262 -108 Q -236 -232 0 -276 Q 236 -232 262 -108 Q 140 -148 0 -146 Q -140 -148 -262 -108 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          {s.hat === 'bicornePlume' && <path d="M -244 -118 Q -120 -154 0 -152 Q 120 -154 244 -118" stroke={s.band ?? '#e2b84a'} strokeWidth={8} fill="none" />}
          <path d="M -180 -190 Q -60 -240 40 -238" stroke="#ffffff" strokeOpacity={0.12} strokeWidth={14} fill="none" strokeLinecap="round" />
          {!rear && (
            <g transform="translate(-118 -186)">
              <circle r={30} fill="#2d4f9a" stroke={line} strokeWidth={5} />
              <circle r={20} fill="#fffaf0" />
              <circle r={10} fill="#c0392b" />
              <path d="M 0 30 L 0 64" stroke="#e2b84a" strokeWidth={7} />
            </g>
          )}
        </g>
      );
    case 'bearskin':
      return (
        <g>
          <path d="M -170 -96 C -200 -260 -150 -430 0 -440 C 150 -430 200 -260 170 -96 Q 0 -120 -170 -96 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-130 + i * 32} -150 q ${8 - (i % 3) * 6} -120 ${-4 + (i % 2) * 8} -240`} stroke="#2e2c34" strokeWidth={6} fill="none" strokeLinecap="round" />)}
          {!rear && <path d="M -60 -120 L -48 -210 L 48 -210 L 60 -120 Z" fill="#e2b84a" stroke={line} strokeWidth={6} strokeLinejoin="round" />}
          {!rear && <path d="M -26 -150 L 0 -190 L 26 -150 Z" fill="#c9a03a" />}
          <path d="M 150 -170 Q 200 -260 168 -360" stroke="#c0392b" strokeWidth={26} strokeLinecap="round" fill="none" />
          <path d="M -150 -150 Q -60 -110 30 -160" stroke="#fbf6ea" strokeWidth={8} fill="none" strokeDasharray="12 8" />
        </g>
      );
    case 'tricorne':
      return (
        <g>
          <path d="M -230 -118 Q -150 -150 -120 -230 Q 0 -280 120 -230 Q 150 -150 230 -118 Q 120 -90 0 -128 Q -120 -90 -230 -118 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -214 -122 Q -140 -148 -116 -220 M 214 -122 Q 140 -148 116 -220 M -200 -116 Q -110 -98 0 -132 Q 110 -98 200 -116" stroke={s.band ?? '#e2b84a'} strokeWidth={7} fill="none" />
        </g>
      );
    case 'cap1807':
      return (
        <g>
          <path d="M -160 -110 C -176 -210 -80 -246 10 -240 C 120 -236 180 -190 170 -110 Q 0 -90 -160 -110 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 100 -226 Q 200 -250 210 -170 Q 214 -140 190 -134" stroke={line} strokeWidth={8} fill={c} />
        </g>
      );
    case 'turban':
      // turbante avvolto (Zanzibar): cupola morbida, giri di stoffa in diagonale, fascia decorata alla base
      return (
        <g>
          <path d="M -176 -96 C -200 -196 -130 -284 0 -288 C 130 -284 200 -196 176 -96 Q 0 -66 -176 -96 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          {[-1, 0, 1, 2].map((i) => (
            <path key={i} d={`M ${-170 + i * 30} ${-120 - i * 40} Q ${-40 + i * 40} ${-170 - i * 40} ${150 - i * 20} ${-150 - i * 34}`} stroke="#c9c1ae" strokeWidth={7} fill="none" strokeLinecap="round" />
          ))}
          <path d="M -176 -124 Q 0 -94 176 -124 L 176 -96 Q 0 -66 -176 -96 Z" fill={band} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-150 + i * 37} ${-108 + Math.abs(i - 4) * 2.5} l 10 -8 l 10 8`} stroke="#e2b84a" strokeWidth={4} fill="none" />)}
          {!rear && <path d="M 120 -150 Q 170 -200 150 -250" stroke={line} strokeWidth={5} fill="none" opacity={0.45} />}
        </g>
      );
    case 'fez':
      return (
        <g transform="rotate(-6)">
          <path d="M -112 -116 L -92 -300 Q 0 -316 92 -300 L 112 -116 Q 0 -96 -112 -116 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <ellipse cx={0} cy={-302} rx={92} ry={16} fill="#c94236" stroke={line} strokeWidth={6} />
          <path d="M -70 -260 Q -40 -270 -10 -266" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M 0 -306 Q 60 -300 90 -240 L 96 -170" stroke="#141010" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M 86 -182 L 106 -150" stroke="#141010" strokeWidth={14} strokeLinecap="round" />
        </g>
      );
    case 'kepi':
      // berretto dell'esercito USA (1858): calotta morbida che si inclina in avanti, visiera, fregio a cornetta
      return (
        <g>
          <path d="M -150 -120 C -160 -220 -110 -300 10 -318 C 120 -300 166 -230 150 -120 Q 0 -100 -150 -120 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -150 -150 Q 0 -128 150 -150 L 150 -120 Q 0 -100 -150 -120 Z" fill={c} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -60 -290 Q 20 -300 90 -270" stroke="#ffffff" strokeOpacity={0.14} strokeWidth={12} fill="none" strokeLinecap="round" />
          {!rear && <Visor line={line} />}
          {!rear && (
            <g transform="translate(0 -196)">
              <path d="M -34 0 C -34 -24 34 -24 34 0 C 34 18 10 22 0 14" fill="none" stroke="#e2b84a" strokeWidth={8} strokeLinecap="round" />
              <circle cx={0} cy={0} r={8} fill="#e2b84a" />
            </g>
          )}
        </g>
      );
    case 'pickelhaube':
      return (
        <g>
          <path d="M -164 -100 C -176 -224 -96 -278 0 -280 C 96 -278 176 -224 164 -100 Q 0 -78 -164 -100 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -90 -250 Q -20 -272 50 -262" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M -34 -276 L -24 -296 L 24 -296 L 34 -276 Z" fill="#e2b84a" stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -18 -296 L 0 -390 L 18 -296 Z" fill="#e2b84a" stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {!rear && (
            <g transform="translate(0 -184)">
              <path d="M -46 -50 Q 0 -70 46 -50 L 40 20 Q 0 54 -40 20 Z" fill="#e2b84a" stroke={line} strokeWidth={6} strokeLinejoin="round" />
              <path d="M -22 -20 Q 0 -36 22 -20 M -26 4 Q 0 -10 26 4 M 0 -34 L 0 30" stroke="#a8821e" strokeWidth={5} fill="none" strokeLinecap="round" />
            </g>
          )}
          {!rear && <path d="M -150 -104 Q 0 -86 150 -104 Q 140 -80 0 -76 Q -140 -80 -150 -104 Z" fill="#141414" stroke={line} strokeWidth={6} strokeLinejoin="round" />}
        </g>
      );
    case 'kettle':
      // cappello d'arme medievale in ferro: tesa larga, calotta con la cresta
      return (
        <g>
          <ellipse cx={0} cy={-118} rx={236} ry={44} fill={c} stroke={line} strokeWidth={8} />
          <path d="M -136 -124 C -140 -262 140 -262 136 -124 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 0 -232 L 0 -126" stroke={line} strokeWidth={5} opacity={0.5} />
          <path d="M -96 -200 Q -40 -230 10 -222" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M -210 -110 Q 0 -80 210 -110" stroke="#ffffff" strokeOpacity={0.2} strokeWidth={6} fill="none" />
          {[-150, -75, 75, 150].map((x) => <circle key={x} cx={x} cy={-112 + Math.abs(x) * 0.04} r={6} fill="#6a7076" />)}
        </g>
      );
    case 'shako':
      return (
        <g>
          <path d="M -124 -118 L -112 -326 Q 0 -340 112 -326 L 124 -118 Q 0 -98 -124 -118 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <ellipse cx={0} cy={-328} rx={112} ry={18} fill="#2a272e" stroke={line} strokeWidth={6} />
          <circle cx={0} cy={-358} r={30} fill="#f4efe2" stroke={line} strokeWidth={6} />
          {!rear && <path d="M 0 -270 L 14 -238 L 48 -236 L 22 -214 L 30 -180 L 0 -198 L -30 -180 L -22 -214 L -48 -236 L -14 -238 Z" fill="#e2b84a" stroke={line} strokeWidth={5} strokeLinejoin="round" />}
          {!rear && <Visor line={line} />}
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M -142 -118 L -156 -268 L -96 -206 L -48 -296 L 0 -214 L 48 -296 L 96 -206 L 156 -268 L 142 -118 Q 0 -98 -142 -118 Z" fill="#b8312a" stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -142 -118 L -156 -268 L -96 -206 L -48 -296 L 0 -214 L 48 -296 L 96 -206 L 156 -268 L 142 -118" fill="none" stroke={c} strokeWidth={22} strokeLinejoin="round" />
          <path d="M -142 -118 L -156 -268 L -96 -206 L -48 -296 L 0 -214 L 48 -296 L 96 -206 L 156 -268 L 142 -118" fill="none" stroke={line} strokeWidth={5} strokeLinejoin="round" />
          {[-156, -48, 48, 156].map((x) => <circle key={x} cx={x} cy={x === -48 || x === 48 ? -300 : -272} r={16} fill="#fffaf0" stroke={line} strokeWidth={5} />)}
          <path d="M -150 -150 Q 0 -126 150 -150 L 148 -112 Q 0 -90 -148 -112 Z" fill="#f6f2ea" stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-120 + i * 40} ${-128 + Math.abs(i - 3) * 2} l 0 12`} stroke="#141010" strokeWidth={7} strokeLinecap="round" />)}
          {!rear && <circle cx={0} cy={-176} r={20} fill="#2f5aa8" stroke={line} strokeWidth={5} />}
        </g>
      );
    case 'tophat':
      // cilindro alto del 1835, leggermente svasato in cima, con la fascia
      return (
        <g transform="rotate(-4)">
          <path d="M -214 -112 Q -200 -146 -130 -142 L 130 -142 Q 200 -146 214 -112 Q 200 -96 130 -104 L -130 -104 Q -200 -96 -214 -112 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -124 -128 L -138 -420 Q 0 -440 138 -420 L 124 -128 Q 0 -112 -124 -128 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -126 -170 Q 0 -154 126 -170 L 126 -132 Q 0 -116 -126 -132 Z" fill={band} stroke={line} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={0} cy={-422} rx={138} ry={18} fill={c} stroke={line} strokeWidth={6} />
          <path d="M -90 -380 Q -96 -260 -84 -190" stroke="#ffffff" strokeOpacity={0.14} strokeWidth={18} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'bonnet':
      // cuffia "a tettoia" che incornicia il viso, con il nastro annodato sotto il mento
      return (
        <g>
          <path d="M -214 40 C -250 -150 -130 -270 0 -272 C 130 -270 250 -150 214 40 L 168 30 C 186 -110 100 -196 0 -196 C -100 -196 -186 -110 -168 30 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -196 -40 C -196 -170 -100 -246 0 -248 C 100 -246 196 -170 196 -40" stroke={band} strokeWidth={12} fill="none" opacity={0.85} />
          {!rear && (
            <g>
              <path d="M -170 30 Q -140 140 -30 168 M 170 30 Q 140 140 30 168" stroke={band} strokeWidth={14} fill="none" strokeLinecap="round" />
              <path d="M -30 168 L -70 210 L -40 220 L 0 172 L 40 220 L 70 210 L 30 168 Z" fill={band} stroke={line} strokeWidth={5} strokeLinejoin="round" />
              <circle cx={0} cy={170} r={12} fill={band} stroke={line} strokeWidth={5} />
              <path d="M 120 -220 q 40 -30 70 0 q -30 10 -70 0" fill="#e86a7a" stroke={line} strokeWidth={5} />
            </g>
          )}
        </g>
      );
    case 'sailor':
      return (
        <g>
          <path d="M -150 -120 C -160 -170 -100 -190 0 -192 C 100 -190 160 -170 150 -120 Q 0 -100 -150 -120 Z" fill={c} stroke={line} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -150 -120 Q 0 -100 150 -120 L 148 -100 Q 0 -80 -148 -100 Z" fill="#141414" stroke={line} strokeWidth={6} strokeLinejoin="round" />
          {!rear && <text x={0} y={-104} textAnchor="middle" fontFamily="Oswald, sans-serif" fontWeight={700} fontSize={20} fill="#e2b84a" letterSpacing={3}>H.M.S.</text>}
        </g>
      );
    default:
      return null;
  }
};

/** Capelli e cappello davanti alla testa. */
export const WWHead: React.FC<{who: WWWho; line: string}> = ({who, line}) => {
  const s = SPECS[who];
  if (!s.hat) return <HairFront s={s} line={line} />;
  return (
    <g>
      {s.hair === 'wig' ? wigRolls(s.hairColor ?? '#efebe3', line) : s.hair !== 'none' && s.hair !== 'bald' && sideHair(s.hairColor ?? '#2a1a12', line)}
      {s.hair === 'curly' && [-1, 1].map((sd) => [0, 1, 2].map((i) => <circle key={`${sd}${i}`} cx={sd * (150 + (i % 2) * 14)} cy={-70 + i * 34} r={22} fill={s.hairColor} stroke={line} strokeWidth={6} />))}
      {s.hair === 'forelock' && <path d="M -26 -128 C -40 -98 -22 -66 8 -70 C -8 -82 -12 -100 4 -126 Z" fill={s.hairColor} stroke={line} strokeWidth={5} strokeLinejoin="round" />}
      <HatShape s={s} line={line} />
    </g>
  );
};

/** Testa vista di spalle: nuca (capelli) + cappello. */
export const WWRear: React.FC<{who: WWWho; line: string; skin: string}> = ({who, line, skin}) => {
  const s = SPECS[who];
  const bald = s.hair === 'bald' || s.hair === 'sides' || s.hair === 'none';
  return (
    <g>
      <circle r={165} fill={bald ? skin : s.hairColor ?? '#2a1a12'} stroke={line} strokeWidth={10} />
      {bald && <path d="M -166 10 C -160 80 -100 130 0 132 C 100 130 160 80 166 10 C 150 60 100 90 0 92 C -100 90 -150 60 -166 10 Z" fill={s.hairColor} stroke={line} strokeWidth={6} />}
      {s.hair === 'rolls' && <path d="M -176 -20 C -200 120 -170 210 -110 236 C -60 250 60 250 110 236 C 170 210 200 120 176 -20 Z" fill={s.hairColor} stroke={line} strokeWidth={9} strokeLinejoin="round" />}
      {s.hair === 'pigtails' && <Braids c={s.hairColor ?? '#b8742e'} ribbon={s.ribbon ?? '#f5c842'} line={line} />}
      {s.hair === 'bun' && <circle cx={0} cy={-150} r={58} fill={s.hairColor} stroke={line} strokeWidth={9} />}
      {s.hair === 'wig' && (
        <g>
          {wigRolls(s.hairColor ?? '#efebe3', line)}
          <path d="M -20 150 L -26 230 L 0 214 L 26 230 L 20 150 Z" fill="#1d1a1e" stroke={line} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
      {s.hat && <HatShape s={s} line={line} rear />}
    </g>
  );
};

/** Baffi, barba, occhiali, sigaro: dentro il gruppo del viso (si spostano col profilo). La bocca è a y ≈ 86. */
export const WWFace: React.FC<{who: WWWho; line: string; layer: 'under' | 'over'}> = ({who, line, layer}) => {
  const s = SPECS[who];
  const bits = s.face ?? [];
  const hc = s.hairColor ?? '#2a1a12';
  if (layer === 'under')
    return (
      <g>
        {bits.includes('stubble') && (
          <g fill="#3a2a22" opacity={0.35}>
            {Array.from({length: 46}, (_, i) => {
              const a = Math.PI * (0.12 + (i / 45) * 0.76);
              const rr = 120 + ((i * 37) % 30);
              return <circle key={i} cx={Math.cos(a) * rr * 0.95} cy={40 + Math.sin(a) * rr * 0.7} r={4} />;
            })}
          </g>
        )}
        {bits.includes('muttonchops') && (
          <g>
            {/* basettoni bianchi che scendono dalle tempie e si uniscono ai baffi (Guglielmo I) */}
            {[-1, 1].map((sd) => (
              <path
                key={sd}
                d={`M ${sd * 158} -50 C ${sd * 180} 20 ${sd * 178} 110 ${sd * 140} 156 C ${sd * 112} 186 ${sd * 66} 168 ${sd * 40} 100 C ${sd * 30} 80 ${sd * 40} 66 ${sd * 64} 70 C ${sd * 92} 76 ${sd * 118} 60 ${sd * 128} 20 C ${sd * 136} -10 ${sd * 140} -30 ${sd * 158} -50 Z`}
                fill={hc}
                stroke={line}
                strokeWidth={8}
                strokeLinejoin="round"
              />
            ))}
            {[-1, 1].map((sd) => <path key={`w${sd}`} d={`M ${sd * 150} 10 q ${sd * 10} 50 ${sd * -20} 110 M ${sd * 120} 60 q ${sd * 4} 40 ${sd * -30} 80`} stroke="#cfc9bd" strokeWidth={5} fill="none" strokeLinecap="round" />)}
          </g>
        )}
        {bits.includes('beard') && (
          <g>
            <path d="M -150 30 C -150 150 -80 204 0 208 C 80 204 150 150 150 30 C 120 84 80 70 40 62 Q 0 70 -40 62 C -80 70 -120 84 -150 30 Z" fill={hc} stroke={line} strokeWidth={8} strokeLinejoin="round" />
            <ellipse cx={0} cy={98} rx={44} ry={24} fill="#f2cfb0" />
          </g>
        )}
      </g>
    );
  return (
    <g>
      {bits.includes('tooth') && <rect x={-21} y={44} width={42} height={24} rx={6} fill="#141010" stroke={line} strokeWidth={3} />}
      {bits.includes('stache') && <path d="M -62 70 Q -24 46 0 60 Q 24 46 62 70 Q 32 84 0 72 Q -32 84 -62 70 Z" fill={hc} stroke={line} strokeWidth={5} strokeLinejoin="round" />}
      {bits.includes('whiteStache') && <path d="M -66 70 Q -26 44 0 58 Q 26 44 66 70 Q 34 86 0 72 Q -34 86 -66 70 Z" fill="#f4f1ea" stroke={line} strokeWidth={6} strokeLinejoin="round" />}
      {bits.includes('handlebar') && (
        <path d="M -78 50 Q -94 66 -80 76 Q -56 80 -30 64 Q -10 56 0 62 Q 10 56 30 64 Q 56 80 80 76 Q 94 66 78 50 Q 70 66 50 62 Q 20 46 0 54 Q -20 46 -50 62 Q -70 66 -78 50 Z" fill="#7a5030" stroke={line} strokeWidth={5} strokeLinejoin="round" />
      )}
      {bits.includes('goatee') && <path d="M -26 116 Q -18 150 0 196 Q 18 150 26 116 Q 0 128 -26 116 Z" fill={hc} stroke={line} strokeWidth={5} strokeLinejoin="round" />}
      {bits.includes('thinStache') && <path d="M -44 62 Q -20 52 0 58 Q 20 52 44 62" stroke={hc} strokeWidth={10} fill="none" strokeLinecap="round" />}
      {(bits.includes('glasses') || bits.includes('roundGlasses')) && (
        <g fill="rgba(255,255,255,0.18)" stroke={line} strokeWidth={6}>
          <circle cx={-56} cy={10} r={bits.includes('roundGlasses') ? 40 : 34} />
          <circle cx={56} cy={10} r={bits.includes('roundGlasses') ? 40 : 34} />
          <path d="M -22 6 Q 0 -4 22 6" fill="none" />
        </g>
      )}
      {bits.includes('cigar') && (
        <g>
          <path d="M 24 96 L 124 120" stroke={line} strokeWidth={28} strokeLinecap="round" />
          <path d="M 24 96 L 124 120" stroke="#7a4a26" strokeWidth={20} strokeLinecap="round" />
          <path d="M 60 104 L 66 106" stroke="#d4b45a" strokeWidth={22} />
          <circle cx={128} cy={121} r={11} fill="#ff6a2a" />
          <circle cx={128} cy={121} r={5} fill="#ffd27a" />
        </g>
      )}
      {bits.includes('holder') && (
        <g>
          <path d="M 22 90 L 150 40" stroke="#141414" strokeWidth={9} strokeLinecap="round" />
          <path d="M 150 40 L 196 22" stroke="#fffaf0" strokeWidth={13} strokeLinecap="round" />
          <path d="M 150 40 L 196 22" stroke={line} strokeWidth={2} strokeLinecap="round" opacity={0.4} />
          <circle cx={198} cy={21} r={6} fill="#ff6a2a" />
        </g>
      )}
    </g>
  );
};

/** Il bicorno di Napoleone da solo (per farlo volare via o sollevare dai capelli dritti). Origine = centro della testa. */
export const Bicorne: React.FC<{line?: string}> = ({line = '#3a2216'}) => <HatShape s={SPECS.napoleon} line={line} />;
