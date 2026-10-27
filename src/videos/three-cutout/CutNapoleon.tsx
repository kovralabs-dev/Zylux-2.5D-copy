import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender} from 'remotion';
import {stepPhase} from '../../lib/Character';
import {CoatTails, Who2, flick} from '../napoleon-bunnies/common';
import {MPP, blobTexture, canvasTexture, cardMaterial, paintSvg, svgMarkup} from './cutout';
import {NAP, T} from './shotB';

/* Prova three.js "B" – Napoleone è lo STESSO disegno dello Short (Character "napoleon", vista di 3/4, ciclo del passo vero,
 * code della giacca, occhiate all'indietro), ridisegnato a ogni fotogramma e messo su una sagoma nel mondo 3D. */

const VB = {x: -340, y: -1080, w: 680, h: 1120};

export const CutNapoleon: React.FC<{t: number; x: number; cam: THREE.Vector3}> = ({t, x, cam}) => {
  const {advance} = useThree();
  const {cv, tex, mesh, shadow} = useMemo(() => {
    const c = canvasTexture(VB.w, VB.h);
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.translate(0, 0.5 - (VB.y + VB.h) / VB.h, 0);
    const m = new THREE.Mesh(geo, cardMaterial(c.tex));
    m.renderOrder = 2;
    const sg = new THREE.PlaneGeometry(1, 1);
    sg.rotateX(-Math.PI / 2);
    const sh = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({map: blobTexture(), transparent: true, depthWrite: false}));
    sh.renderOrder = 0;
    return {...c, mesh: m, shadow: sh};
  }, []);

  // il disegno di questo fotogramma (come OpenScene in napoleon-bunnies/Scenes1.tsx)
  useLayoutEffect(() => {
    const handle = delayRender(`Napoleone ${t.toFixed(3)}`);
    const glance = flick(t, [[-9, -0.9], [0.9, 0.4], [1.6, -0.9], [2.6, -0.95]]);
    const el = (
      <g>
        <CoatTails x={-4} y={0} s={1} t={t} speed={1} />
        <Who2 who="napoleon" x={0} y={0} s={1} expr={t > T.bunnies ? 'worried' : 'surprised'} side={1} walk={stepPhase(t, NAP.f)} look={glance} t={t} seed={2} shadow={false} />
      </g>
    );
    paintSvg(svgMarkup(el, VB.w, VB.h, `${VB.x} ${VB.y} ${VB.w} ${VB.h}`), cv).then(() => {
      tex.needsUpdate = true;
      advance(performance.now());
      continueRender(handle);
    });
  }, [t, cv, tex, advance]);

  // sagoma rivolta alla camera, inclinata quando la camera sale
  useLayoutEffect(() => {
    const hd = Math.hypot(cam.x - x, cam.z);
    const tilt = Math.atan2(cam.y - 0.9, hd) * 0.75;
    mesh.position.set(x, 0, 0);
    mesh.rotation.set(0, 0, 0);
    mesh.rotateY(Math.atan2(cam.x - x, cam.z));
    mesh.rotateX(-tilt);
    mesh.scale.set(VB.w * NAP.s * MPP, VB.h * NAP.s * MPP, 1);
    shadow.position.set(x + 0.03, 0.013, -0.04);
    shadow.scale.set(0.62, 1, 0.26);
  }, [x, cam, mesh, shadow]);

  return (
    <>
      <primitive object={shadow} />
      <primitive object={mesh} />
    </>
  );
};
