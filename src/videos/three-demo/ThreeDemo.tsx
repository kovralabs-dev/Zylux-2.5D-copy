import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {ramp} from '../../lib/kit';
import {Captions} from '../napoleon-bunnies/Captions';
import {Herd, makeHerd} from './Herd';
import {Napoleon3D} from './Napoleon3D';
import {PUNCHES, T, camAt, napZ} from './shot';
import {Clouds, Flowers, Grass, Ground, HORIZON, SUN_DIR, Sign, Sky, Tent, Woods} from './World';
import {rng, smooth} from './toon';

/* Prova three.js: l'apertura di "Napoleon and the Bunnies" rifatta in 3D vero (stessa voce, stessa musica).
 * Render: npx remotion render src/index.ts three-demo out/three-demo/three-demo.mp4 --gl=swangle */

const FPS = 30;

const CameraRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camAt(t);
    const cam = camera as THREE.PerspectiveCamera;
    cam.position.set(...c.p);
    cam.fov = c.fov;
    cam.near = 0.1;
    cam.far = 900;
    cam.lookAt(...c.at);
    cam.updateProjectionMatrix();
  }, [t, camera]);
  return null;
};

/** Sole basso e caldo con ombre nette; la zona d'ombra segue l'azione. */
export const SunLight: React.FC<{at: [number, number]}> = ({at}) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight('#ffe0b0', 2.5);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const sc = l.shadow.camera as THREE.OrthographicCamera;
    sc.left = -16;
    sc.right = 16;
    sc.top = 22;
    sc.bottom = -22;
    sc.near = 1;
    sc.far = 90;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.02;
    return l;
  }, []);
  useLayoutEffect(() => {
    light.target.position.set(at[0], 0, at[1]);
    light.position.copy(SUN_DIR).multiplyScalar(40).add(light.target.position);
    light.target.updateMatrixWorld();
  }, [at, light]);
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};

const Scene: React.FC<{t: number}> = ({t}) => {
  const herd = useMemo(makeHerd, []);
  const nz = napZ(t);
  // occhiata all'indietro (testa e pupille) su "for his life", poi di scatto avanti; su "thousand" occhi sbarrati
  const back = smooth((t - 1.0) / 0.22) * (1 - smooth((t - 1.72) / 0.2));
  const snap = t > 1.72 && t < 2.3 ? Math.sin((t - 1.72) * 18) * Math.exp(-(t - 1.72) * 7) * 14 : 0;
  const look = 58 * back + snap;
  const glance = back;
  const shock = Math.max(smooth((t - 1.2) / 0.2) * 0.6, smooth((t - T.thousand) / 0.15));
  const runPhase = t * 2.6 + 0.15;
  return (
    <>
      <CameraRig t={t} />
      <SunLight at={[0, Math.min(nz - 6, 8)]} />
      <hemisphereLight args={['#dfe9f2', '#7f8f4c', 1.15]} />
      <ambientLight intensity={0.35} color="#ffe9cc" />
      <fog attach="fog" args={[HORIZON, 22, 150]} />
      <Sky />
      <Clouds t={t} />
      <Ground />
      <Grass t={t} />
      <Flowers />
      <Woods />
      <Tent t={t} p={[-12, 0, -26]} seed={0.3} />
      <Tent t={t} p={[-17, 0, 11]} s={1.1} seed={1.2} />
      <Tent t={t} p={[-30, 0, -6]} s={0.95} seed={2.1} />
      <Sign p={[6.7, 0, 8.9]} rotY={0.72} t={t} />
      <Herd t={t} herd={herd} />
      <Napoleon3D pos={[0, 0, nz]} pose={{phase: runPhase, look, glance, shock, pant: 0.5 + 0.5 * Math.sin(t * 16), t}} />
    </>
  );
};

/** Pugno sulle parole chiave: zoom 3,5% + scossa (come nel montaggio degli Short). */
export const punchStyle = (t: number): React.CSSProperties => {
  let scale = 1;
  let dx = 0;
  let dy = 0;
  for (const at of PUNCHES) {
    if (t < at - 0.04 || t > at + 0.6) continue;
    const e = t < at ? ramp(t, at - 0.04, at) : Math.exp(-(t - at) * 7);
    const r = rng(Math.floor(t * 30) * 13 + Math.floor(at * 100));
    scale += 0.035 * e;
    dx += (r() - 0.5) * 14 * e;
    dy += (r() - 0.5) * 14 * e;
  }
  return {transform: `translate(${dx}px, ${dy}px) scale(${scale})`, transformOrigin: '50% 42%'};
};

export const FilmFX: React.FC = () => {
  const frame = useCurrentFrame();
  const r = rng(frame * 7919 + 13);
  const ox = Math.floor(r() * 512);
  const oy = Math.floor(r() * 512);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/paint.png')})`, backgroundSize: '1080px 1920px', mixBlendMode: 'overlay', opacity: 0.35}} />
      <AbsoluteFill style={{backgroundImage: `url(${staticFile('assets/fx/grain.png')})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: 'overlay', opacity: 0.16}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 40% at 85% 0%, rgba(255,214,150,0.35), transparent 70%)', mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 64% at 50% 44%, transparent 58%, rgba(30,10,0,0.5) 100%)'}} />
    </AbsoluteFill>
  );
};

export const ThreeDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fadeOut = Math.max(0, (t - (T.total - 0.45)) / 0.45);
  return (
    <AbsoluteFill style={{background: HORIZON}}>
      <AbsoluteFill style={punchStyle(t)}>
        <ThreeCanvas width={1080} height={1920} flat gl={{antialias: false, preserveDrawingBuffer: true}} shadows={{type: THREE.PCFSoftShadowMap}} camera={{fov: 38, position: [0, 1, 5]}}>
          <Scene t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <FilmFX />
      {t < T.voiceEnd && <Captions />}
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
      {!getInputProps().stills && <Audio src={staticFile('videos/three-demo/audio.wav')} />}
    </AbsoluteFill>
  );
};
