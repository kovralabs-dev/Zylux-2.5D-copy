import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/* Font locali (public/assets/fonts, Google Fonts – licenza OFL). */
loadFont({family: 'Montserrat', url: staticFile('assets/fonts/montserrat-800.woff2'), weight: '800', format: 'woff2'});
loadFont({family: 'Permanent Marker', url: staticFile('assets/fonts/permanentmarker-400.woff2'), weight: '400', format: 'woff2'});
loadFont({family: 'Caveat', url: staticFile('assets/fonts/caveat-700.woff2'), weight: '700', format: 'woff2'});
loadFont({family: 'Oswald', url: staticFile('assets/fonts/oswald-700.woff2'), weight: '700', format: 'woff2'});
// titoli delle copertine (Luckiest Guy, licenza Apache 2.0)
loadFont({family: 'Luckiest Guy', url: staticFile('assets/fonts/luckiestguy-400.ttf'), weight: '400', format: 'truetype'});

export const FONT_CAPTION = '"Montserrat", "Arial Black", sans-serif';
export const FONT_MARKER = '"Permanent Marker", "Comic Sans MS", cursive';
export const FONT_HAND = '"Caveat", "Comic Sans MS", cursive';
export const FONT_PRINT = '"Oswald", "Arial Narrow", sans-serif';
export const FONT_TITLE = '"Luckiest Guy", "Arial Black", sans-serif';
// video lunghi WWII: macchina da scrivere (Special Elite, Apache 2.0), stencil (Stardos Stencil, OFL), timbri (Black Ops One, OFL)
loadFont({family: 'Special Elite', url: staticFile('assets/fonts/specialelite-400.ttf'), weight: '400', format: 'truetype'});
loadFont({family: 'Stardos Stencil', url: staticFile('assets/fonts/stardosstencil-700.ttf'), weight: '700', format: 'truetype'});
loadFont({family: 'Black Ops One', url: staticFile('assets/fonts/blackopsone-400.ttf'), weight: '400', format: 'truetype'});
export const FONT_TYPE = '"Special Elite", "Courier New", monospace';
export const FONT_STENCIL = '"Stardos Stencil", "Arial Black", sans-serif';
export const FONT_STAMP = '"Black Ops One", "Arial Black", sans-serif';
