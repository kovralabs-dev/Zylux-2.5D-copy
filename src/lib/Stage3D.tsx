import React, {createContext, useContext} from 'react';
import {mix, ramp} from './anim';

/* =====================================================================
 * PALCO 3D "a teatrino di carta" (CSS 3D, nessun WebGL)
 * Il mondo è fatto di piani piatti (pavimento, pareti, quinte, personaggi-cartonati) disposti nello spazio;
 * la camera si muove davvero in 3D: gru, carrellate, orbite, dolly zoom, cambi di prospettiva.
 * Unità: pixel del mondo. Asse x → destra, y → GIÙ, z → verso lo spettatore. Il pavimento è il piano y = 0.
 *
 * Ordine di disegno deterministico (algoritmo del pittore): ogni piano è proiettato da solo e
 * ordinato per strato (`layer`: 0 pavimento/cielo, 1 pareti e decalcomanie, 2 oggetti) e poi per distanza
 * dalla camera. Il riordino 3D automatico del browser è inaffidabile con piani che si toccano.
 * ===================================================================== */

export type Cam3 = {
  x: number; y: number; z: number; // posizione della camera
  yaw?: number; // gradi, rotazione a sinistra/destra (0 = guarda verso -z)
  pitch?: number; // gradi, + = guarda in basso
  roll?: number;
  fov?: number; // campo visivo verticale in gradi
};

const W = 1080;
const H = 1920;
/** Dimensioni dell'inquadratura: verticale di default, 16:9 per i video lunghi (Stage3D size={WIDE}). */
type Size = {w: number; h: number};
const rad = (d: number) => (d * Math.PI) / 180;

/** Camera che guarda un punto (target) da una posizione: comoda per orbite e gru. */
export const lookAt = (pos: [number, number, number], target: [number, number, number], fov = 50, roll = 0): Cam3 => {
  const dx = target[0] - pos[0];
  const dy = target[1] - pos[1];
  const dz = target[2] - pos[2];
  const yaw = (Math.atan2(-dx, -dz) * 180) / Math.PI;
  const pitch = (Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI;
  return {x: pos[0], y: pos[1], z: pos[2], yaw, pitch, roll, fov};
};

/** Posizione su un'orbita attorno a un centro (raggio, azimut in gradi, altezza). */
export const orbit = (center: [number, number, number], radius: number, azimuth: number, height: number): [number, number, number] => [
  center[0] + Math.sin(rad(azimuth)) * radius,
  center[1] - height,
  center[2] + Math.cos(rad(azimuth)) * radius,
];

type K3 = [number, Cam3, string?];
/** Interpola chiavi di camera 3D [tempo, camera, easing]. */
export const cam3At = (t: number, keys: K3[]): Cam3 => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [tb, b, e] = keys[i];
    const [ta, a] = keys[i - 1];
    if (t <= tb) {
      const p = ramp(t, ta, tb, e ?? 'power2.inOut');
      const m = (k: keyof Cam3, d: number) => mix((a[k] as number) ?? d, (b[k] as number) ?? d, p);
      // yaw: percorso più breve
      let ya = a.yaw ?? 0;
      let yb = b.yaw ?? 0;
      if (yb - ya > 180) ya += 360;
      if (ya - yb > 180) yb += 360;
      return {x: m('x', 0), y: m('y', 0), z: m('z', 0), yaw: mix(ya, yb, p), pitch: m('pitch', 0), roll: m('roll', 0), fov: m('fov', 50)};
    }
  }
  return keys[keys.length - 1][1];
};

/** Distanza focale (px) per un campo visivo verticale. */
export const focal = (fov = 50, h = H) => h / 2 / Math.tan(rad(fov) / 2);

/** Profondità di un punto nello spazio della camera (distanza davanti alla camera). */
export const depthOf = (cam: Cam3, p: [number, number, number]) => {
  const x = p[0] - cam.x;
  const y = p[1] - cam.y;
  const z = p[2] - cam.z;
  const a = rad(-(cam.yaw ?? 0));
  const z1 = -x * Math.sin(a) + z * Math.cos(a);
  const b = rad(-(cam.pitch ?? 0));
  const z2 = y * Math.sin(b) + z1 * Math.cos(b);
  return -z2;
};

const StageCtx = createContext<{cam: Cam3; world: string; size: Size} | null>(null);

/* ---------------------------------------------------------------- PIANI */
export type PlaneProps = {
  x?: number; y?: number; z?: number; // centro del piano nel mondo (o centro del lato inferiore con anchor="bottom")
  w: number; h: number; // dimensioni (px del mondo = px dell'SVG interno)
  rx?: number; ry?: number; rz?: number; // rotazioni (gradi). Pavimento: rx = 90
  anchor?: 'center' | 'bottom'; // 'bottom' = cartonati in piedi sul pavimento
  billboard?: Cam3; // ruota attorno a Y per guardare sempre la camera (personaggi)
  face?: boolean; // con billboard: si inclina anche in verticale (visto dall'alto il cartonato "si sdraia" verso la camera)
  layer?: number; // ordine di disegno: 0 pavimento/cielo, 1 pareti/decalcomanie, 2 oggetti (default)
  depthBias?: number; // px aggiunti alla profondità (per forzare davanti/dietro un oggetto vicino)
  opacity?: number;
  children: React.ReactNode; // contenuto SVG in coordinate 0..w, 0..h
  viewBox?: string;
  style?: React.CSSProperties;
  px?: number; // densità di pixel del disegno (<1 per piani enormi come pavimenti e cieli: render più leggero)
};

export const Plane: React.FC<PlaneProps> = ({x = 0, y = 0, z = 0, w, h, rx = 0, ry = 0, rz = 0, anchor = 'center', billboard, face, layer, depthBias = 0, opacity = 1, children, viewBox, style, px = 1}) => {
  const ctx = useContext(StageCtx);
  if (!ctx) return null;
  const by = billboard ? billboard.yaw ?? 0 : 0;
  const bx = billboard && face ? billboard.pitch ?? 0 : 0;
  const oy = anchor === 'bottom' ? h : h / 2;
  const lay = layer ?? 2;
  const cy = anchor === 'bottom' && rx === 0 && !face ? y - h / 2 : y;
  const depth = depthOf(ctx.cam, [x, cy, z]) + depthBias;
  if (lay >= 2 && depth < 40) return null; // dietro la camera
  const zIndex = Math.round(lay * 100000 + 60000 - Math.min(59000, Math.max(0, depth * 4)));
  return (
    <div
      style={{
        position: 'absolute',
        left: ctx.size.w / 2,
        top: ctx.size.h / 2,
        width: w * px,
        height: h * px,
        transformOrigin: '0 0',
        transform: `${ctx.world} translate3d(${x}px, ${y}px, ${z}px) rotateY(${ry + by}deg) rotateX(${rx + bx}deg) rotateZ(${rz}deg) scale(${1 / px}) translate(${(-w * px) / 2}px, ${-oy * px}px)`,
        zIndex,
        opacity,
        backfaceVisibility: 'visible',
        ...style,
      }}
    >
      <svg width={w * px} height={h * px} viewBox={viewBox ?? `0 0 ${w} ${h}`} style={{display: 'block', overflow: 'visible'}}>
        {children}
      </svg>
    </div>
  );
};

/* ---------------------------------------------------------------- PALCO */
export const Stage3D: React.FC<{cam: Cam3; children: React.ReactNode; bg?: string; size?: Size}> = ({cam, children, bg = '#000', size = {w: W, h: H}}) => {
  const f = focal(cam.fov, size.h);
  const world = `translateZ(${f}px) rotateZ(${-(cam.roll ?? 0)}deg) rotateX(${-(cam.pitch ?? 0)}deg) rotateY(${-(cam.yaw ?? 0)}deg) translate3d(${-cam.x}px, ${-cam.y}px, ${-cam.z}px)`;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: bg, perspective: `${f}px`, perspectiveOrigin: `${size.w / 2}px ${size.h / 2}px`}}>
      <StageCtx.Provider value={{cam, world, size}}>{children}</StageCtx.Provider>
    </div>
  );
};
