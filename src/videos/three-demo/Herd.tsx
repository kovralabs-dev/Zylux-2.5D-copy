import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {DEG, GEO, clamp01, outline, rng, toon} from './toon';
import {V, napZ} from './shot';

/* Prova three.js – il branco: centinaia di conigli "cartone" disegnati con poche chiamate (InstancedMesh: una per
 * parte del corpo, con il suo contorno). Il salto è lo stesso di src/lib/Rabbit.tsx, a pose chiave:
 * RACCOLTO → SPINTA (P) → VOLO → ATTERRAGGIO (A) → RACCOLTA delle zampe → RACCOLTO.
 * Il corpo avanza solo nella prima metà del ciclo (come hopX), quindi i piedi non scivolano. */

const HOP = {D: 1.1, A: 0.5, P: 0.12};
const FUR = [
  {a: '#fffdf8', inner: '#f5b3bd'},
  {a: '#f9ead0', inner: '#f2aab2'},
  {a: '#c3c3cb', inner: '#e8a0aa'},
  {a: '#c49770', inner: '#e59ea4'},
  {a: '#5f575b', inner: '#d88f98'},
  {a: '#fffdf8', inner: '#f5b3bd'},
  {a: '#b48a5c', inner: '#d9978e'},
  {a: '#e9dccb', inner: '#f2aab2'},
];

type Bun = {d: number; x: number; k: number; s: number; ph0: number; fur: number; yaw: number; seed: number};

export const makeHerd = (): Bun[] => {
  const r = rng(1807);
  const out: Bun[] = [];
  // i primi, a ridosso dei talloni di Napoleone
  out.push({d: 1.25, x: -0.35, k: 1, s: 1.05, ph0: 0.05, fur: 0, yaw: 0, seed: 1});
  out.push({d: 1.7, x: 0.55, k: 1, s: 1, ph0: 0.55, fur: 3, yaw: 0, seed: 2});
  out.push({d: 2.2, x: -1.1, k: 1, s: 0.95, ph0: 0.3, fur: 2, yaw: 0, seed: 3});
  // poi un cuneo che si allarga: righe ogni ~1,35 m, posti ogni ~1 m, con disordine
  // (lato destro limitato: lì c'è il cartello "1807" che il branco sfiora)
  for (let row = 0; row < 30; row++) {
    const d = 2.9 + row * 1.25;
    const half = Math.min(6.2, 1.3 + d * 0.33);
    const cx = -0.4 - Math.max(0, half - 4.9);
    const n = Math.round((half * 2) / 1.0);
    for (let i = 0; i < n; i++) {
      if (r() < 0.1) continue;
      const x = cx - half + (i + 0.5) * ((half * 2) / n) + (r() - 0.5) * 0.85;
      out.push({d: d + (r() - 0.5) * 1.1, x, k: 0.88 + r() * 0.24, s: 0.86 + r() * 0.28, ph0: r(), fur: Math.floor(r() * FUR.length), yaw: (r() - 0.5) * 14, seed: Math.floor(r() * 1e6)});
    }
  }
  return out;
};

const keys = (u: number, k: [number, number][]) => {
  for (let i = 0; i < k.length - 1; i++) {
    const [u0, v0] = k[i];
    const [u1, v1] = k[i + 1];
    if (u >= u0 && u <= u1) {
      const x = (u - u0) / (u1 - u0);
      return v0 + (v1 - v0) * x * x * (3 - 2 * x);
    }
  }
  return k[k.length - 1][1];
};

const PITCH: [number, number][] = [[0, 6], [HOP.P, -24], [0.3, -4], [HOP.A, 18], [0.62, 3], [0.86, 7], [1, 6]];
const HIND: [number, number][] = [[0, 0], [HOP.P, 48], [0.3, 72], [HOP.A, 22], [0.68, -26], [0.86, -6], [1, 0]];
const FRONT: [number, number][] = [[0, 0], [HOP.P, 28], [0.3, -48], [HOP.A, -12], [0.6, 22], [0.86, 2], [1, 0]];

/** Una parte del corpo instanziata: mesh + contorno che condividono le stesse matrici. */
type PartDef = {name: string; geo: THREE.BufferGeometry; color: 'fur' | 'inner' | string; line: number; shadow?: boolean; flat?: boolean};
const PARTS: PartDef[] = [
  {name: 'body', geo: GEO.sphere, color: 'fur', line: 4.5, shadow: true},
  {name: 'haunchL', geo: GEO.sphere, color: 'fur', line: 4.5, shadow: true},
  {name: 'haunchR', geo: GEO.sphere, color: 'fur', line: 4.5, shadow: true},
  {name: 'tail', geo: GEO.sphereLo, color: '#ffffff', line: 3.5},
  {name: 'head', geo: GEO.sphere, color: 'fur', line: 4.5, shadow: true},
  {name: 'earL', geo: GEO.sphere, color: 'fur', line: 4, shadow: true},
  {name: 'earR', geo: GEO.sphere, color: 'fur', line: 4, shadow: true},
  {name: 'innerL', geo: GEO.sphereLo, color: 'inner', line: 0, flat: true},
  {name: 'innerR', geo: GEO.sphereLo, color: 'inner', line: 0, flat: true},
  {name: 'eyeL', geo: GEO.sphereLo, color: '#1b1414', line: 0, flat: true},
  {name: 'eyeR', geo: GEO.sphereLo, color: '#1b1414', line: 0, flat: true},
  {name: 'glintL', geo: GEO.sphereLo, color: '#ffffff', line: 0, flat: true},
  {name: 'glintR', geo: GEO.sphereLo, color: '#ffffff', line: 0, flat: true},
  {name: 'nose', geo: GEO.sphereLo, color: '#e98a99', line: 0, flat: true},
  {name: 'frontL', geo: GEO.sphereLo, color: 'fur', line: 3.5},
  {name: 'frontR', geo: GEO.sphereLo, color: 'fur', line: 3.5},
  {name: 'footL', geo: GEO.sphereLo, color: 'fur', line: 3.5, shadow: true},
  {name: 'footR', geo: GEO.sphereLo, color: 'fur', line: 3.5, shadow: true},
];

/** Scheletro di un coniglio (nodi Object3D): si mette in posa, poi si copiano le matrici nelle istanze. */
const makeRig = () => {
  const n = (parent: THREE.Object3D | null, p: [number, number, number], s?: [number, number, number]) => {
    const o = new THREE.Object3D();
    o.position.set(...p);
    if (s) o.scale.set(...s);
    if (parent) parent.add(o);
    return o;
  };
  const root = n(null, [0, 0, 0]);
  const hip = n(root, [0, 0.19, -0.05]);
  const body = n(hip, [0, 0, 0.07], [0.16, 0.14, 0.21]);
  const haunchL = n(hip, [0.095, -0.02, -0.04], [0.075, 0.105, 0.115]);
  const haunchR = n(hip, [-0.095, -0.02, -0.04], [0.075, 0.105, 0.115]);
  const tail = n(hip, [0, 0.045, -0.165], [0.055, 0.055, 0.055]);
  const neck = n(hip, [0, 0.11, 0.21]);
  const head = n(neck, [0, 0.04, 0.05], [0.12, 0.11, 0.125]);
  const earPL = n(neck, [0.045, 0.13, 0.02]);
  const earPR = n(neck, [-0.045, 0.13, 0.02]);
  const earL = n(earPL, [0, 0.13, 0], [0.042, 0.14, 0.022]);
  const earR = n(earPR, [0, 0.13, 0], [0.042, 0.14, 0.022]);
  const innerL = n(earPL, [0, 0.13, 0.016], [0.024, 0.105, 0.01]);
  const innerR = n(earPR, [0, 0.13, 0.016], [0.024, 0.105, 0.01]);
  const eyeL = n(neck, [0.066, 0.075, 0.135], [0.026, 0.03, 0.02]);
  const eyeR = n(neck, [-0.066, 0.075, 0.135], [0.026, 0.03, 0.02]);
  const glintL = n(neck, [0.072, 0.088, 0.152], [0.008, 0.008, 0.006]);
  const glintR = n(neck, [-0.06, 0.088, 0.152], [0.008, 0.008, 0.006]);
  const nose = n(neck, [0, 0.04, 0.172], [0.018, 0.013, 0.012]);
  const legPL = n(hip, [0.07, -0.02, 0.2]);
  const legPR = n(hip, [-0.07, -0.02, 0.2]);
  const frontL = n(legPL, [0, -0.08, 0], [0.035, 0.085, 0.04]);
  const frontR = n(legPR, [0, -0.08, 0], [0.035, 0.085, 0.04]);
  const footPL = n(hip, [0.1, -0.08, -0.06]);
  const footPR = n(hip, [-0.1, -0.08, -0.06]);
  const footL = n(footPL, [0, -0.075, 0.05], [0.045, 0.03, 0.11]);
  const footR = n(footPR, [0, -0.075, 0.05], [0.045, 0.03, 0.11]);
  const parts: Record<string, THREE.Object3D> = {body, haunchL, haunchR, tail, head, earL, earR, innerL, innerR, eyeL, eyeR, glintL, glintR, nose, frontL, frontR, footL, footR};
  return {root, hip, neck, earPL, earPR, legPL, legPR, footPL, footPR, parts};
};

export const Herd: React.FC<{t: number; herd: Bun[]}> = ({t, herd}) => {
  const N = herd.length;
  const rig = useMemo(makeRig, []);
  const meshes = useMemo(() => {
    return PARTS.map((p) => {
      const mat = p.flat ? new THREE.MeshBasicMaterial({color: '#ffffff'}) : toon('#ffffff').clone();
      const m = new THREE.InstancedMesh(p.geo, mat, N);
      m.frustumCulled = false;
      m.castShadow = !!p.shadow;
      const c = new THREE.Color();
      herd.forEach((b, i) => {
        const f = FUR[b.fur];
        m.setColorAt(i, c.set(p.color === 'fur' ? f.a : p.color === 'inner' ? f.inner : p.color));
      });
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      let o: THREE.InstancedMesh | null = null;
      if (p.line > 0) {
        o = new THREE.InstancedMesh(p.geo, outline(p.line, undefined, 9), N);
        o.frustumCulled = false;
        o.instanceMatrix = m.instanceMatrix;
      }
      return {def: p, m, o};
    });
  }, [N, herd]);

  useLayoutEffect(() => {
    const nz0 = napZ(0);
    herd.forEach((b, i) => {
      const stride = HOP.D * b.k * b.s;
      const f = V / stride; // salti al secondo per tenere la velocità del branco
      const ph = b.ph0 + f * t;
      const u = ph - Math.floor(ph);
      const adv = Math.floor(ph) + clamp01(u / HOP.A);
      const z = nz0 - b.d + stride * (adv - b.ph0);
      const air = u > HOP.P && u < HOP.A ? Math.sin(((u - HOP.P) / (HOP.A - HOP.P)) * Math.PI) : 0;
      const g = u >= HOP.A ? (u - HOP.A) / (1 - HOP.A) : 0;
      const landSq = u >= HOP.A ? Math.sin(Math.min(1, g * 2.4) * Math.PI) * Math.exp(-g * 3) : 0;
      const pushSq = u < HOP.P ? Math.sin((u / HOP.P) * Math.PI) * 0.6 : 0;
      const wob = Math.sin(t * 2.1 + b.seed) * 4;
      rig.root.position.set(b.x + Math.sin(t * 1.3 + b.seed) * 0.08, 0.27 * b.s * b.k * air, z);
      rig.root.rotation.set(0, (b.yaw + wob) * DEG, 0);
      rig.root.scale.setScalar(b.s);
      rig.hip.rotation.set(keys(u, PITCH) * DEG, 0, Math.sin(u * Math.PI * 2) * 3 * DEG);
      rig.hip.scale.set(1 + 0.06 * landSq, 1 - 0.07 * air - 0.13 * landSq + 0.05 * pushSq, 1 + 0.13 * air + 0.06 * landSq);
      rig.neck.rotation.set(-keys(u, PITCH) * 0.55 * DEG + Math.sin(t * 3 + b.seed) * 3 * DEG, Math.sin(t * 1.7 + b.seed * 3) * 8 * DEG, 0);
      // orecchie: indietro nel volo, ricadono in avanti all'atterraggio (ritardo), ognuna un po' diversa
      const earA = u < HOP.A ? 26 * air : -22 * Math.sin(g * Math.PI * 2) * Math.exp(-g * 3);
      rig.earPL.rotation.set(-(14 + earA) * DEG, 0, -0.16);
      rig.earPR.rotation.set(-(10 + earA * 0.85) * DEG, 0, 0.16);
      rig.legPL.rotation.set(keys(u, FRONT) * DEG, 0, 0);
      rig.legPR.rotation.set(keys((u + 0.03) % 1, FRONT) * DEG, 0, 0);
      // piedi posteriori: durante la spinta restano piantati (compensano l'avanzamento del corpo)
      const plant = u < HOP.P ? -(stride / b.s) * clamp01(u / HOP.A) : 0;
      rig.footPL.position.set(0.1, -0.08, -0.06 + plant);
      rig.footPR.position.set(-0.1, -0.08, -0.06 + plant);
      rig.footPL.rotation.set(keys(u, HIND) * DEG, 0, 0);
      rig.footPR.rotation.set(keys((u + 0.02) % 1, HIND) * DEG, 0, 0);
      rig.root.updateMatrixWorld(true);
      for (const {def, m} of meshes) m.setMatrixAt(i, rig.parts[def.name].matrixWorld);
    });
    for (const {m} of meshes) m.instanceMatrix.needsUpdate = true;
  }, [t, herd, meshes, rig]);

  return (
    <>
      {meshes.map(({def, m, o}) => (
        <React.Fragment key={def.name}>
          <primitive object={m} />
          {o && <primitive object={o} />}
        </React.Fragment>
      ))}
    </>
  );
};
