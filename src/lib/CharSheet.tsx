import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bug, Cat, Pig, PigExpr, Rat} from './Animals';
import {Character, Expr, Who} from './Character';
import {WW_WHO} from './CastWW2';

/* Foglio di controllo dei personaggi (composition "char-sheet"): pose intere, camminata ed espressioni. */
const EXPRS: Expr[] = ['neutral', 'sleepy', 'surprised', 'sly', 'happy', 'annoyed', 'excited', 'worried'];
const CAST: Who[] = ['gaia', 'darwin', 'nora', 'neuro', 'max', 'worsley'];

export const CharSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#efe7da'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {CAST.map((w, i) => (
        <g key={w} transform={`translate(${100 + i * 176} 720) scale(0.36)`}>
          <Character who={w} expr={i % 2 ? 'happy' : 'neutral'} walk={i === 0 ? 0.9 : undefined} />
        </g>
      ))}
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${130 + k * 260} 1180) scale(0.42)`}>
          <Character who="gaia" expr="neutral" walk={(k * Math.PI) / 2} look={0.6} />
        </g>
      ))}
      {EXPRS.map((e, i) => (
        <g key={e} transform={`translate(${120 + (i % 4) * 280} ${1400 + Math.floor(i / 4) * 300}) scale(0.5)`}>
          <Character who={(['gaia', 'darwin', 'neuro', 'nora'] as Who[])[i % 4]} expr={e} bodyless />
          <text y={160} textAnchor="middle" fontSize={44} fontFamily="sans-serif" fill="#333">{e}</text>
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

/* Foglio di controllo del cast medievale e degli animali (composition "med-sheet"; il frame fa avanzare il trotto). */
export const MedSheet: React.FC = () => {
  const f = useCurrentFrame();
  const ph = (f / 30) * Math.PI * 2 * 1.6;
  return (
    <AbsoluteFill style={{background: '#efe7da'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {(['judge', 'lawyer', 'bishop', 'villager', 'regent', 'regent2', 'secretary', 'noble', 'angel', 'emperor'] as Who[]).map((w, i) => (
          <g key={w} transform={`translate(${110 + (i % 5) * 215} ${i < 5 ? 560 : 880}) scale(0.32)`}>
            <Character who={w} expr={i % 2 ? 'sly' : 'neutral'} />
          </g>
        ))}
        {[0, 1, 2, 3].map((k) => (
          <g key={k} transform={`translate(${140 + k * 250} 260) scale(0.36)`}>
            <line x1={-300} x2={300} y1={0} y2={0} stroke="#999" strokeWidth={4} />
            <Character who={(['lawyer', 'judge', 'villager', 'max'] as Who[])[k]} expr="neutral" walk={ph + (k * Math.PI) / 2} side={k === 3 ? -1 : 1} />
          </g>
        ))}
        {(['neutral', 'worried', 'surprised', 'happy', 'sly', 'scared'] as PigExpr[]).map((e, i) => (
          <g key={e} transform={`translate(${190 + (i % 3) * 340} ${1010 + Math.floor(i / 3) * 290}) scale(0.62)`}>
            <Pig expr={e} phase={i === 0 ? ph : undefined} clothes={i === 3 ? 3 : 0} sweat={i === 1} />
            <text y={70} textAnchor="middle" fontSize={44} fontFamily="sans-serif" fill="#333">{e}</text>
          </g>
        ))}
        <g transform="translate(180 1640) scale(0.9)"><Rat phase={ph * 2} /></g>
        <g transform="translate(420 1640) scale(0.9)"><Rat phase={ph * 2 + 1} color="#6f6253" look={1} /></g>
        <g transform="translate(680 1700) scale(0.8)"><Cat tail={Math.sin(ph)} /></g>
        <g transform="translate(930 1700) scale(0.8)"><Cat color="#3b3b44" look={-1} blink /></g>
        <g transform="translate(540 1860) scale(1.2)"><Bug phase={ph * 3} /></g>
      </svg>
    </AbsoluteFill>
  );
};

/** Foglio di controllo del cast della Seconda guerra mondiale (video lungo 16:9). Frame 0 = espressioni varie, frame 1 = di spalle/profilo. */
export const WW2Sheet: React.FC = () => {
  const f = useCurrentFrame();
  const exprs: Expr[] = ['neutral', 'angry', 'sly', 'surprised', 'worried', 'happy', 'smug', 'sad', 'annoyed'];
  if (f === 2) {
    const big: [Who, Expr, number?][] = [['hitler', 'angry'], ['hitler', 'surprised'], ['hitler', 'smug'], ['churchill', 'smug'], ['martin', 'asleep', 1], ['montagu', 'sly'], ['cholmondeley', 'happy'], ['fleming', 'smug']];
    return (
      <AbsoluteFill style={{background: '#efe7da'}}>
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {big.map(([w, e, p], i) => (
            <g key={i} transform={`translate(${250 + (i % 4) * 470} ${i < 4 ? 540 : 1080}) scale(0.62)`}>
              <Character who={w} expr={e} pale={p ?? 0} armL={i === 0 ? 120 : 0} armR={i === 0 ? 40 : 0} />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: '#efe7da'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {WW_WHO.map((w, i) => (
          <g key={w} transform={`translate(${90 + (i % 13) * 145} ${i < 13 ? 470 : 1000}) scale(0.24)`}>
            <Character who={w} expr={f === 1 ? 'neutral' : exprs[i % exprs.length]} back={f === 1 && i % 2 === 0} side={f === 1 && i % 2 === 1 ? 1 : undefined} walk={f === 1 && i % 2 === 1 ? 1 : undefined} pale={w === 'martin' && f === 0 ? 1 : 0} />
            <text y={70} textAnchor="middle" fontSize={64} fontFamily="sans-serif" fill="#333">{w}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
