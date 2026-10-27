import React, {useMemo} from 'react';
import * as THREE from 'three';
import {DEG, GEO, outline, smoothNormals, toon} from './toon';

/* Prova three.js – Napoleone "cartone" in 3D, con le stesse proporzioni del disegno 2D (testa enorme, bicorno largo,
 * gambette corte, niente mani né naso né orecchie) e gli stessi colori di SPECS.napoleon in CastWW2.tsx.
 * Corsa in fuga: passo veloce con ginocchia che si piegano nel recupero, braccia opposte, busto inclinato,
 * code della giacca e cappello che seguono in ritardo, occhiata all'indietro sul branco. */

type V3 = [number, number, number];

const COAT = '#2f4d8e';
const GOLD = '#e2b84a';
const CREAM = '#fbf6ea';
const SKIN = '#f6d3b0';
const HAIR = '#3a2618';
const BOOT = '#231d20';
const HAT = '#18161b';

const capCache = new Map<string, THREE.CapsuleGeometry>();
const capsule = (r: number, len: number) => {
  const k = `${r}|${len}`;
  let g = capCache.get(k);
  if (!g) {
    g = new THREE.CapsuleGeometry(r, len, 6, 14);
    capCache.set(k, g);
  }
  return g;
};

const basicCache = new Map<string, THREE.MeshBasicMaterial>();
const basic = (color: string, opacity = 1) => {
  const k = color + opacity;
  let m = basicCache.get(k);
  if (!m) {
    m = new THREE.MeshBasicMaterial({color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1});
    basicCache.set(k, m);
  }
  return m;
};

const Part: React.FC<{geo: THREE.BufferGeometry; color: string; p?: V3; r?: V3; s?: number | V3; line?: number; flat?: boolean; oGeo?: THREE.BufferGeometry; opacity?: number}> = ({
  geo,
  color,
  p,
  r,
  s,
  line = 5,
  flat,
  oGeo,
  opacity = 1,
}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={geo} material={flat ? basic(color, opacity) : toon(color)} castShadow={!flat} />
    {line > 0 && <mesh geometry={oGeo ?? geo} material={outline(line)} />}
  </group>
);

/** Bicorno portato "di traverso" come nei ritratti: mezzaluna estrusa con bordi arrotondati e coccarda tricolore. */
const useHatGeo = () =>
  useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.45, 0.02);
    s.quadraticCurveTo(-0.3, 0.06, -0.16, 0.24);
    s.quadraticCurveTo(0, 0.4, 0.16, 0.24);
    s.quadraticCurveTo(0.3, 0.06, 0.45, 0.02);
    s.quadraticCurveTo(0, 0.12, -0.45, 0.02);
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.07, bevelEnabled: true, bevelThickness: 0.032, bevelSize: 0.03, bevelSegments: 4, curveSegments: 20});
    g.translate(0, 0, -0.035);
    return {g, o: smoothNormals(g)};
  }, []);

export type NapPose = {
  phase: number; // fase del ciclo di corsa (1 = un passo sinistro + uno destro)
  look: number; // rotazione della testa (gradi, + = verso la sua sinistra / destra dello schermo)
  glance: number; // pupille spostate di lato (-1..1)
  shock: number; // 0..1 occhi sbarrati e sopracciglia alte
  pant: number; // bocca che ansima
  t: number;
};

export const Napoleon3D: React.FC<{pos: V3; pose: NapPose}> = ({pos, pose}) => {
  const hat = useHatGeo();
  const {phase, look, glance, shock, pant, t} = pose;
  const w = phase * Math.PI * 2;
  const s = Math.sin(w);
  const c = Math.cos(w);
  // gambe: anca avanti/indietro, ginocchio piegato nel recupero (tallone verso il sedere)
  const hipL = -42 * s;
  const hipR = 42 * s;
  const kneeL = 14 + 82 * Math.pow(Math.max(0, c), 1.4);
  const kneeR = 14 + 82 * Math.pow(Math.max(0, -c), 1.4);
  // piede a martello: punta su quando la gamba è avanti
  const ankL = -18 * Math.max(0, s);
  const ankR = -18 * Math.max(0, -s);
  // corpo: due rimbalzi per ciclo (in volo dopo ogni spinta), torsione, inclinazione in avanti
  const bob = 0.055 * (0.5 + 0.5 * Math.cos(4 * Math.PI * (phase - 0.4)));
  const twist = 9 * s;
  const lean = 11 + 3 * Math.cos(4 * Math.PI * phase);
  // braccia opposte alle gambe, gomiti piegati
  const shL = 50 * s;
  const shR = -50 * s;
  const tails = 28 + 18 * Math.sin(4 * Math.PI * phase + 1.2);
  const hatLag = -5 * Math.cos(4 * Math.PI * phase + 0.6);
  const hatRoll = 3.5 * Math.sin(w + 0.5);
  const browY = 1.265 + 0.03 * shock;
  const eyeS = 1 + 0.18 * shock;
  const pupil = 1 - 0.35 * shock;
  const mouthY = 0.9 + 0.5 * pant;

  const Leg = (side: 1 | -1, hip: number, knee: number, ank: number) => (
    <group position={[0.085 * side, 0.43, 0]} rotation={[hip * DEG, 0, 0]}>
      <Part geo={capsule(0.058, 0.1)} color={CREAM} p={[0, -0.09, 0]} />
      <group position={[0, -0.18, 0]} rotation={[knee * DEG, 0, 0]}>
        <Part geo={capsule(0.062, 0.12)} color={BOOT} p={[0, -0.1, 0]} />
        <group position={[0, -0.2, 0]} rotation={[ank * DEG, 0, 0]}>
          <Part geo={GEO.sphere} color={BOOT} p={[0, -0.01, 0.05]} s={[0.062, 0.045, 0.11]} />
        </group>
      </group>
    </group>
  );

  const Arm = (side: 1 | -1, sh: number) => (
    <group position={[0.215 * side, 0.79, 0]} rotation={[sh * DEG, 0, -10 * side * DEG]}>
      <Part geo={capsule(0.056, 0.09)} color={COAT} p={[0, -0.09, 0]} />
      <group position={[0, -0.17, 0]} rotation={[-75 * DEG, 0, 0]}>
        <Part geo={capsule(0.052, 0.07)} color={COAT} p={[0, -0.07, 0]} />
      </group>
    </group>
  );

  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]}>
      {Leg(1, hipL, kneeL, ankL)}
      {Leg(-1, hipR, kneeR, ankR)}
      {/* busto */}
      <group position={[0, 0.42, 0]} rotation={[lean * DEG, twist * DEG, 0]}>
        <group position={[0, -0.42, 0]}>
          <Part geo={capsule(0.215, 0.2)} color={COAT} p={[0, 0.63, 0]} s={[1, 1, 0.86]} />
          {/* gilet bianco, bottoni d'oro, cravatta */}
          <Part geo={GEO.sphere} color={CREAM} p={[0, 0.62, 0.135]} s={[0.075, 0.17, 0.07]} line={4} />
          {[0.7, 0.62, 0.54].map((y) => (
            <Part key={y} geo={GEO.sphereLo} color={GOLD} p={[0.085, y, 0.172]} s={0.018} line={3} />
          ))}
          <Part geo={GEO.sphere} color={CREAM} p={[0, 0.8, 0.15]} s={[0.07, 0.05, 0.05]} line={4} />
          {/* spalline */}
          <Part geo={GEO.sphere} color={GOLD} p={[0.2, 0.84, 0]} s={[0.1, 0.04, 0.09]} r={[0, 0, -0.25]} />
          <Part geo={GEO.sphere} color={GOLD} p={[-0.2, 0.84, 0]} s={[0.1, 0.04, 0.09]} r={[0, 0, 0.25]} />
          {/* code della giacca: seguono la corsa in ritardo */}
          {[1, -1].map((sd) => (
            <group key={sd} position={[0.075 * sd, 0.5, -0.15]} rotation={[(tails + sd * 4 * Math.sin(w)) * DEG, 0, 0]}>
              <Part geo={GEO.sphere} color={COAT} p={[0, -0.13, 0]} s={[0.075, 0.16, 0.03]} />
            </group>
          ))}
          {Arm(1, shL)}
          {Arm(-1, shR)}
          {/* testa: controbilancia la torsione del busto, si gira per guardare indietro */}
          <group position={[0, 0.86, 0]} rotation={[-lean * 0.7 * DEG, (-twist * 0.8 + look) * DEG, 0]}>
            <group position={[0, -0.86, 0]}>
              <Part geo={GEO.sphere} color={SKIN} p={[0, 1.13, 0]} s={[0.31, 0.315, 0.295]} line={6} />
              {/* guance */}
              <Part geo={GEO.sphereLo} color="#f2a39b" p={[0.185, 1.05, 0.215]} s={[0.055, 0.035, 0.02]} r={[0, 0.65, 0]} flat line={0} opacity={0.75} />
              <Part geo={GEO.sphereLo} color="#f2a39b" p={[-0.185, 1.05, 0.215]} s={[0.055, 0.035, 0.02]} r={[0, -0.65, 0]} flat line={0} opacity={0.75} />
              {/* occhi a "O" (shock) */}
              {[1, -1].map((sd) => (
                <group key={sd} position={[0.105 * sd, 1.155, 0.262]} rotation={[0, 0.33 * sd, 0]} scale={eyeS}>
                  <Part geo={GEO.sphere} color="#ffffff" s={[0.072, 0.082, 0.04]} flat line={4} />
                  <Part geo={GEO.sphereLo} color="#1b1414" p={[0.026 * glance, 0, 0.034 - 0.006 * Math.abs(glance)]} s={[0.03 * pupil, 0.034 * pupil, 0.012]} flat line={0} />
                  <Part geo={GEO.sphereLo} color="#ffffff" p={[0.008 + 0.026 * glance, 0.012, 0.044]} s={0.008} flat line={0} />
                </group>
              ))}
              {/* sopracciglia preoccupate (interno in alto) */}
              {[1, -1].map((sd) => (
                <group key={sd} position={[0.108 * sd, browY, 0.262]} rotation={[-0.2, 0.33 * sd, (-18 - 6 * shock) * sd * DEG]}>
                  <Part geo={capsule(0.019, 0.075)} color={HAIR} r={[0, 0, Math.PI / 2]} line={0} />
                </group>
              ))}
              {/* bocca a "O" che ansima */}
              <group position={[0, 0.985, 0.282]} rotation={[-0.25, 0, 0]} scale={[1, mouthY, 1]}>
                <Part geo={GEO.sphereLo} color="#6a2a22" s={[0.042, 0.04, 0.015]} flat line={4} />
                <Part geo={GEO.sphereLo} color="#d9675e" p={[0, -0.016, 0.006]} s={[0.022, 0.014, 0.012]} flat line={0} />
              </group>
              {/* capelli: ciuffo sulla fronte e ciocche sulle tempie */}
              <Part geo={GEO.sphere} color={HAIR} p={[0.04, 1.33, 0.2]} s={[0.12, 0.05, 0.06]} r={[0.5, 0, -0.35]} line={4} />
              <Part geo={GEO.sphere} color={HAIR} p={[0.282, 1.16, -0.02]} s={[0.045, 0.09, 0.1]} line={4} />
              <Part geo={GEO.sphere} color={HAIR} p={[-0.282, 1.16, -0.02]} s={[0.045, 0.09, 0.1]} line={4} />
              {/* bicorno con coccarda */}
              <group position={[0, 1.36, -0.01]} rotation={[(-6 + hatLag) * DEG, 0, hatRoll * DEG]}>
                <Part geo={hat.g} oGeo={hat.o} color={HAT} line={6} />
                <group position={[0.11, 0.2, 0.12]} rotation={[0.12, 0, 0]}>
                  <Part geo={GEO.cyl} color="#2a4a9a" r={[Math.PI / 2, 0, 0]} s={[0.055, 0.01, 0.055]} line={3} />
                  <Part geo={GEO.cyl} color="#ffffff" p={[0, 0, 0.008]} r={[Math.PI / 2, 0, 0]} s={[0.036, 0.01, 0.036]} line={0} />
                  <Part geo={GEO.cyl} color="#c0392b" p={[0, 0, 0.015]} r={[Math.PI / 2, 0, 0]} s={[0.018, 0.01, 0.018]} line={0} />
                  <Part geo={capsule(0.008, 0.11)} color={GOLD} p={[0, -0.075, 0.01]} line={2} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
      {/* sudore che vola via */}
      {t > 0 && (
        <Part geo={GEO.sphereLo} color="#bfe6ff" p={[-0.33 - ((t * 1.7) % 1) * 0.25, 1.28 + ((t * 1.7) % 1) * 0.12, 0.05]} s={[0.025, 0.04, 0.025]} line={3} />
      )}
    </group>
  );
};
