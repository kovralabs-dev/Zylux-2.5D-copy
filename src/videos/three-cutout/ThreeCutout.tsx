import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, getInputProps, staticFile, useCurrentFrame} from 'remotion';
import {Captions} from '../napoleon-bunnies/Captions';
import {FilmFX, SunLight, punchStyle} from '../three-demo/ThreeDemo';
import {Clouds, Flowers, Grass, Ground, HORIZON, Sign, Sky, Tent, Woods} from '../three-demo/World';
import {CutHerd, makeCutHerd} from './CutHerd';
import {CutNapoleon} from './CutNapoleon';
import {SIGN, T, camB, napX} from './shotB';

/* Prova three.js "B": three.js per il mondo e la camera 3D, Remotion per sottotitoli, effetti pellicola e audio,
 * e i personaggi sono i nostri disegni 2D di sempre (sagome nel mondo 3D).
 * Render: npx remotion render src/index.ts three-cutout out/three-cutout/three-cutout-video.mkv --gl=swangle … */

const FPS = 30;

const CameraRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camB(t);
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

const Scene: React.FC<{t: number}> = ({t}) => {
  const herd = useMemo(makeCutHerd, []);
  const c = camB(t);
  const cam = new THREE.Vector3(...c.p);
  const nx = napX(t);
  const napDist = Math.hypot(cam.x - nx, cam.y - 0.25, cam.z);
  return (
    <>
      <CameraRig t={t} />
      <SunLight at={[Math.min(nx - 5, 3), -2]} />
      <hemisphereLight args={['#dfe9f2', '#7f8f4c', 1.15]} />
      <ambientLight intensity={0.35} color="#ffe9cc" />
      <fog attach="fog" args={[HORIZON, 18, 140]} />
      <Sky />
      <Clouds t={t} />
      <Ground />
      <Grass t={t} area={[-14, 14, -26, 10]} />
      <Flowers />
      <Woods />
      <Tent t={t} p={[-6, 0, -30]} seed={0.3} />
      <Tent t={t} p={[9, 0, -20]} s={1.1} seed={1.2} />
      <Tent t={t} p={[-17, 0, -12]} s={0.95} seed={2.1} />
      <Sign p={SIGN} rotY={0.12} t={t} />
      <CutHerd t={t} herd={herd} cam={cam} napDist={napDist} />
      <CutNapoleon t={t} x={nx} cam={cam} />
    </>
  );
};

export const ThreeCutout: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fadeOut = Math.max(0, (t - (T.total - 0.45)) / 0.45);
  return (
    <AbsoluteFill style={{background: HORIZON}}>
      <AbsoluteFill style={punchStyle(t)}>
        <ThreeCanvas width={1080} height={1920} flat gl={{antialias: false, preserveDrawingBuffer: true}} shadows={{type: THREE.PCFSoftShadowMap}} camera={{fov: 40, position: [0, 1, 5]}}>
          <Scene t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <FilmFX />
      {t < T.voiceEnd && <Captions />}
      <AbsoluteFill style={{background: '#000', opacity: fadeOut}} />
      {!getInputProps().stills && <Audio src={staticFile('videos/three-cutout/audio.wav')} />}
    </AbsoluteFill>
  );
};
