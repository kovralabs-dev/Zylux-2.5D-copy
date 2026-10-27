import React from 'react';
import {Cam, camTransform, clamp, ANCHOR} from './kit';
import {useScreenFraming} from './ScreenFraming';

/* =====================================================================
 * MONDO 2.5D: scenografie piatte dipinte su livelli a profondità diverse (parallasse),
 * camera 2D (x, y, zoom, rotazione) e sfocatura dello sfondo che cresce con lo zoom (profondità di campo).
 * È il look base della guida; il palco 3D (Stage3D) si usa per i momenti speciali.
 * ===================================================================== */

export type Layer2D = {
  depth: number; // <1 sfondo (si muove meno), 1 piano dei personaggi, >1 primo piano
  node: React.ReactNode;
  dof?: boolean; // sfocatura di profondità di campo
  zoomMul?: number; // moltiplica lo zoom di questo livello (dolly zoom / vertigine)
};

/** w/h/anchor: dimensioni dell'inquadratura (default verticale 1080×1920; per i video lunghi usa WIDE da kit.ts). */
export const World2D: React.FC<{cam: Cam; layers: Layer2D[]; bg: string; id: string; wobble?: number; t?: number; w?: number; h?: number; anchor?: {x: number; y: number}}> = ({
  cam:baseCam, layers, bg, id, wobble = 0, t = 0, w = 1080, h = 1920, anchor = ANCHOR,
}) => {
  const view=useScreenFraming();
  const angle=-(baseCam.r??0)*Math.PI/180;
  const dx=view?(view[0]-anchor.x)/baseCam.z:0,dy=view?(view[1]-anchor.y)/baseCam.z:0;
  const cam:Cam=view?{...baseCam,x:baseCam.x+Math.cos(angle)*dx-Math.sin(angle)*dy,y:baseCam.y+Math.sin(angle)*dx+Math.cos(angle)*dy,z:baseCam.z*view[2]}:baseCam;
  const dofScreen = clamp((cam.z - 1.25) * 4.2, 0, 10);
  const content = layers.map((l, i) => {
    const c = l.zoomMul ? {...cam, z: cam.z * l.zoomMul} : cam;
    const blur = l.dof ? dofScreen / Math.pow(c.z, l.depth) : 0;
    return (
      <g key={i} transform={camTransform(c, l.depth, anchor)} filter={blur > 0.3 ? `url(#${id}-dof${i})` : undefined}>
        {blur > 0.3 && (
          <defs>
            <filter id={`${id}-dof${i}`} x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation={blur} />
            </filter>
          </defs>
        )}
        {l.node}
      </g>
    );
  });
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0, background: bg}}>
      {wobble > 0.2 ? (
        <>
          <defs>
            <filter id={`${id}-wob`} filterUnits="userSpaceOnUse" x={0} y={0} width={w} height={h}>
              <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.006" numOctaves={2} seed={4} result="n" />
              <feOffset in="n" dx={t * 60} dy={t * -90} result="m" />
              <feDisplacementMap in="SourceGraphic" in2="m" scale={wobble} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g filter={`url(#${id}-wob)`}>{content}</g>
        </>
      ) : (
        content
      )}
    </svg>
  );
};

