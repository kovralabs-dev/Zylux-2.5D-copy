import React, {useLayoutEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender} from 'remotion';
import {FURS, HOP, Rabbit2, RabbitExpr} from '../../lib/Rabbit';
import {rng} from '../three-demo/toon';
import {MPP, blobTexture, canvasTexture, cardMaterial, paintSvg, svgMarkup} from './cutout';
import {NAP_V, napX} from './shotB';

/* Prova three.js "B" – il branco. Ogni coniglio è il disegno di src/lib/Rabbit.tsx (stesso salto a pose chiave),
 * preso da un atlante: 10 fasi del salto × 7 manti × 2 espressioni, disegnato UNA volta all'avvio.
 * Nel mondo è una sagoma che guarda la camera (e si inclina quando la camera sale, come il teatrino di carta di Stage3D),
 * con l'ombra morbida a terra. Il corpo avanza solo in volo (hopX): i piedi non scivolano. */

const COLS = 10;
const EXPRS: RabbitExpr[] = ['angry', 'hungry'];
const ROWS = FURS.length * EXPRS.length;
const CELL = 320;
const FOOT = 268; // y dei piedi nella cella
const SPR_S = 0.6; // scala del disegno nella cella
const STRIDE = 0.368; // metri per salto (uguale per tutti: 230 px × 0.8 dello Short)

type CBun = {x0: number; z: number; f: number; ph0: number; row: number; sW: number; seed: number};

export const makeCutHerd = (): CBun[] => {
  const r = rng(1807);
  const out: CBun[] = [];
  const add = (d: number, z: number) =>
    out.push({x0: napX(0) - d, z, f: (NAP_V / STRIDE) * (0.97 + r() * 0.06), ph0: r(), row: Math.floor(r() * ROWS), sW: 0.4 + r() * 0.13, seed: Math.floor(r() * 1e6)});
  // i primi, a ridosso di Napoleone
  add(0.75, 0.35);
  add(1.05, -0.5);
  add(1.35, 0.9);
  // poi un'ondata fitta (circa mille) che riempie il prato in profondità dietro di lui (come il WAVE dello Short)
  for (let row = 0; row < 31; row++) {
    const d = 1.6 + row * 0.44;
    const zFar = -Math.min(22, 1 + d * 1.6);
    const zNear = Math.min(1.9, 0.4 + d * 0.15);
    const n = Math.round((zNear - zFar) / 0.6);
    for (let i = 0; i < n; i++) {
      if (r() < 0.1) continue;
      add(d + (r() - 0.5) * 0.4, zFar + (i + 0.5) * ((zNear - zFar) / n) + (r() - 0.5) * 0.4);
    }
  }
  return out;
};

/** Fase → avanzamento in salti (solo nella prima metà del ciclo, come hopX). */
const adv = (ph: number) => Math.floor(ph) + Math.min(1, (ph - Math.floor(ph)) / HOP.A);

/** Atlante delle pose (stringa SVG → canvas), con delayRender finché non è pronto. */
const useAtlas = () => {
  const {advance} = useThree();
  const atlas = useMemo(() => canvasTexture(CELL * COLS, CELL * ROWS), []);
  const [handle] = useState(() => delayRender('atlante dei conigli'));
  useLayoutEffect(() => {
    const cells: React.ReactElement[] = [];
    FURS.forEach((fur, fi) =>
      EXPRS.forEach((expr, ei) => {
        const row = fi * EXPRS.length + ei;
        for (let c = 0; c < COLS; c++) {
          cells.push(
            <g key={`${row}-${c}`} transform={`translate(${c * CELL + CELL / 2} ${row * CELL + FOOT})`}>
              <Rabbit2 x={0} y={0} s={SPR_S} t={0.4 + row * 0.13} phase={c / COLS} stride={0.8 / 0.46} fur={fur} expr={expr} seed={row * 7 + 3} shadow={false} />
            </g>,
          );
        }
      }),
    );
    const W = CELL * COLS;
    const H = CELL * ROWS;
    paintSvg(svgMarkup(<g>{cells}</g>, W, H, `0 0 ${W} ${H}`), atlas.cv).then(() => {
      atlas.tex.needsUpdate = true;
      advance(performance.now());
      continueRender(handle);
    });
  }, [atlas, handle, advance]);
  return atlas.tex;
};

export const CutHerd: React.FC<{t: number; herd: CBun[]; cam: THREE.Vector3; napDist: number}> = ({t, herd, cam, napDist}) => {
  const tex = useAtlas();
  const N = herd.length;
  const {behind, front, shadows} = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.translate(0, 0.5 - (CELL - FOOT) / CELL, 0);
    const mk = (order: number) => {
      const g = geo.clone();
      g.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2));
      const m = new THREE.InstancedMesh(g, cardMaterial(tex, [1 / COLS, 1 / ROWS]), N);
      m.frustumCulled = false;
      m.renderOrder = order;
      return m;
    };
    const sg = new THREE.PlaneGeometry(1, 1);
    sg.rotateX(-Math.PI / 2);
    const shadows = new THREE.InstancedMesh(sg, new THREE.MeshBasicMaterial({map: blobTexture(), transparent: true, depthWrite: false}), N);
    shadows.frustumCulled = false;
    shadows.renderOrder = 0;
    return {behind: mk(1), front: mk(3), shadows};
  }, [N, tex]);

  useLayoutEffect(() => {
    type P = {x: number; z: number; d: number; col: number; row: number; w: number; air: number};
    const list: P[] = herd.map((b) => {
      const ph = b.ph0 + b.f * t;
      const u = ph - Math.floor(ph);
      const x = b.x0 + STRIDE * (adv(ph) - adv(b.ph0));
      const air = u > HOP.P && u < HOP.A ? Math.sin(((u - HOP.P) / (HOP.A - HOP.P)) * Math.PI) : 0;
      const w = (CELL / SPR_S) * b.sW * MPP;
      return {x, z: b.z, d: Math.hypot(cam.x - x, cam.y - 0.25, cam.z - b.z), col: Math.floor(u * COLS) % COLS, row: b.row, w, air};
    });
    list.sort((a, b) => b.d - a.d); // dal più lontano al più vicino
    const o = new THREE.Object3D();
    const fill = (mesh: THREE.InstancedMesh, items: P[]) => {
      const cell = mesh.geometry.getAttribute('aCell') as THREE.InstancedBufferAttribute;
      items.forEach((p, i) => {
        const hd = Math.hypot(cam.x - p.x, cam.z - p.z);
        const tilt = Math.atan2(cam.y - 0.25, hd) * 0.75;
        o.position.set(p.x, 0, p.z);
        o.rotation.set(0, 0, 0);
        o.rotateY(Math.atan2(cam.x - p.x, cam.z - p.z));
        o.rotateX(-tilt);
        o.scale.set(p.w, p.w, 1);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
        cell.setXY(i, p.col / COLS, 1 - (p.row + 1) / ROWS);
      });
      mesh.count = items.length;
      mesh.instanceMatrix.needsUpdate = true;
      cell.needsUpdate = true;
    };
    fill(behind, list.filter((p) => p.d > napDist));
    fill(front, list.filter((p) => p.d <= napDist));
    list.forEach((p, i) => {
      const k = 1 - 0.35 * p.air;
      o.position.set(p.x + 0.02, 0.012, p.z - 0.03);
      o.rotation.set(0, 0, 0);
      o.scale.set(p.w * 0.62 * k, 1, p.w * 0.3 * k);
      o.updateMatrix();
      shadows.setMatrixAt(i, o.matrix);
    });
    shadows.instanceMatrix.needsUpdate = true;
  }, [t, herd, cam, napDist, behind, front, shadows]);

  return (
    <>
      <primitive object={shadows} />
      <primitive object={behind} />
      <primitive object={front} />
    </>
  );
};
