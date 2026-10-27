import React, {useLayoutEffect, useMemo, useState} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender} from 'remotion';
import {FONT_MARKER} from '../../lib/fonts';
import {DEG, GEO, LINE, outline, rng, smoothNormals, toon} from './toon';

/* Prova three.js – il mondo: cielo dell'ora d'oro, prato dipinto, ciuffi d'erba che ondeggiano, fiori,
 * bosco tutto intorno, nuvole, padiglioni a strisce col tricolore, cartello "1807". La nebbia calda dà la profondità
 * (gli oggetti lontani si schiariscono verso il colore dell'orizzonte, come nei fondali 2D). */

export const HORIZON = '#efd6a4';
export const SUN_DIR = new THREE.Vector3(0.55, 0.62, 0.56).normalize();

/* ---------- cielo ---------- */
export const Sky: React.FC = () => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: {value: new THREE.Color('#9fc4d6')},
          mid: {value: new THREE.Color('#f3e2bd')},
          hor: {value: new THREE.Color(HORIZON)},
          sun: {value: SUN_DIR.clone().multiplyScalar(-1).setY(0.12).normalize()},
        },
        vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; uniform vec3 sun; varying vec3 vDir;
          void main(){
            float h = clamp(vDir.y, -0.2, 1.0);
            vec3 c = mix(hor, mid, smoothstep(0.0, 0.12, h));
            c = mix(c, top, smoothstep(0.12, 0.6, h));
            float s = max(dot(normalize(vDir), sun), 0.0);
            c += vec3(1.0, 0.85, 0.6) * pow(s, 18.0) * 0.25;
            gl_FragColor = vec4(c, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  return <mesh geometry={GEO.sphereLo} material={mat} scale={320} renderOrder={-10} />;
};

/* ---------- prato: texture dipinta a macchie ---------- */
const useMeadowTexture = () =>
  useMemo(() => {
    const S = 512;
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#86b250';
    g.fillRect(0, 0, S, S);
    const r = rng(42);
    const blob = (col: string, n: number, rmin: number, rmax: number, a: number) => {
      for (let i = 0; i < n; i++) {
        const x = r() * S;
        const y = r() * S;
        const rad = rmin + r() * (rmax - rmin);
        g.globalAlpha = a;
        g.fillStyle = col;
        for (const dx of [-S, 0, S])
          for (const dy of [-S, 0, S]) {
            g.beginPath();
            g.ellipse(x + dx, y + dy, rad, rad * (0.5 + r() * 0.4), r() * Math.PI, 0, Math.PI * 2);
            g.fill();
          }
      }
    };
    blob('#9cc463', 26, 30, 90, 0.5);
    blob('#729e42', 22, 25, 80, 0.45);
    blob('#a9cc6e', 60, 6, 18, 0.5);
    blob('#5f8c38', 90, 3, 9, 0.35);
    g.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 36);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

export const Ground: React.FC = () => {
  const tex = useMeadowTexture();
  const mat = useMemo(() => new THREE.MeshToonMaterial({map: tex, color: '#ffffff', gradientMap: toon('#fff').gradientMap}), [tex]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat} receiveShadow>
      <planeGeometry args={[360, 360]} />
    </mesh>
  );
};

/* ---------- ciuffi d'erba (instanziati, ondeggiano col vento) ---------- */
const tuftGeo = (() => {
  const pos: number[] = [];
  const col: number[] = [];
  const blades = [
    [-0.05, 0.9, -0.35],
    [0.0, 1.0, 0.05],
    [0.05, 0.85, 0.4],
    [-0.02, 0.7, -0.7],
    [0.03, 0.75, 0.75],
  ];
  const base = new THREE.Color('#4f7d2e');
  const tip = new THREE.Color('#a8cf6a');
  blades.forEach(([x, h, lean], i) => {
    const a = (i / blades.length) * Math.PI;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const w = 0.035;
    const p = (dx: number, y: number, dz: number) => [x + dx * ca - dz * sa, y, dx * sa + dz * ca];
    const tipP = [x + lean * 0.12 * ca, h, lean * 0.12 * sa];
    pos.push(...p(-w, 0, 0), ...p(w, 0, 0), ...tipP);
    col.push(base.r, base.g, base.b, base.r, base.g, base.b, tip.r, tip.g, tip.b);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
})();

/** area = zona fitta (dove passa il branco e guarda la camera). */
export const Grass: React.FC<{t: number; area?: [number, number, number, number]}> = ({t, area = [-17, 17, -40, 24]}) => {
  const {mesh, mat} = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide});
    const uni = {uTime: {value: 0}};
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uni.uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec2 ip = instanceMatrix[3].xz;
        #else
          vec2 ip = vec2(0.0);
        #endif
        float sway = sin(uTime * 2.2 + ip.x * 0.35 + ip.y * 0.22) * 0.5 + sin(uTime * 3.7 + ip.x * 0.9) * 0.25;
        transformed.x += sway * position.y * position.y * 0.16;
        transformed.z += sway * position.y * position.y * 0.08;`,
      );
    };
    (m as THREE.MeshBasicMaterial & {userData: {uni: typeof uni}}).userData.uni = uni;
    const N = 26000;
    const mesh = new THREE.InstancedMesh(tuftGeo, m, N);
    mesh.frustumCulled = false;
    const r = rng(7);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      // più fitto dove passa il branco e dove guarda la camera
      const near = r() < 0.62;
      const x = near ? area[0] + r() * (area[1] - area[0]) : (r() - 0.5) * 120;
      const z = near ? area[2] + r() * (area[3] - area[2]) : -70 + r() * 120;
      o.position.set(x, 0, z);
      o.rotation.set(0, r() * Math.PI * 2, 0);
      const s = 0.16 + r() * 0.16;
      o.scale.set(s * (0.9 + r() * 0.5), s * (0.9 + r() * 0.6), s);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, c.setHSL(0.24 + (r() - 0.5) * 0.04, 0.45, 0.85 + r() * 0.3));
    }
    return {mesh, mat: uni};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    mat.uTime.value = t;
  }, [t, mat]);
  return <primitive object={mesh} />;
};

/* ---------- fiori di campo ---------- */
export const Flowers: React.FC = () => {
  const meshes = useMemo(() => {
    const r = rng(99);
    const make = (color: string, n: number, s: number) => {
      const m = new THREE.InstancedMesh(GEO.sphereLo, new THREE.MeshBasicMaterial({color}), n);
      m.frustumCulled = false;
      const o = new THREE.Object3D();
      for (let i = 0; i < n; i++) {
        o.position.set((r() - 0.5) * 50, 0.12 + r() * 0.1, -50 + r() * 80);
        o.scale.set(s, s * 0.5, s);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      }
      return m;
    };
    return [make('#ffffff', 1800, 0.032), make('#ffd54a', 700, 0.026), make('#e8573f', 260, 0.03)];
  }, []);
  return (
    <>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
};

/* ---------- bosco tutto intorno + nuvole ---------- */
export const Woods: React.FC = () => {
  const {crowns, crownLines, trunks} = useMemo(() => {
    const r = rng(5);
    const greens = ['#6f9a4a', '#7fa956', '#628d43', '#86ad5a'];
    const crownsArr: THREE.Matrix4[] = [];
    const cols: THREE.Color[] = [];
    const trunkArr: THREE.Matrix4[] = [];
    const o = new THREE.Object3D();
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2 + (r() - 0.5) * 0.04;
      const rad = 48 + r() * 22;
      const cx = Math.cos(a) * rad;
      const cz = Math.sin(a) * rad + 2;
      const h = 4 + r() * 3.5;
      o.position.set(cx, h * 0.35, cz);
      o.rotation.set(0, 0, 0);
      o.scale.set(0.45, h * 0.35, 0.45);
      o.updateMatrix();
      trunkArr.push(o.matrix.clone());
      const nb = 3 + Math.floor(r() * 3);
      for (let k = 0; k < nb; k++) {
        const rr = 1.8 + r() * 1.6;
        o.position.set(cx + (r() - 0.5) * 3, h * 0.7 + r() * 2.5, cz + (r() - 0.5) * 3);
        o.scale.set(rr, rr * (0.85 + r() * 0.2), rr);
        o.updateMatrix();
        crownsArr.push(o.matrix.clone());
        cols.push(new THREE.Color(greens[Math.floor(r() * greens.length)]));
      }
    }
    const crowns = new THREE.InstancedMesh(GEO.sphereLo, toon('#ffffff').clone(), crownsArr.length);
    const crownLines = new THREE.InstancedMesh(GEO.sphereLo, outline(3, LINE, 30), crownsArr.length);
    crownsArr.forEach((m, i) => {
      crowns.setMatrixAt(i, m);
      crowns.setColorAt(i, cols[i]);
    });
    crownLines.instanceMatrix = crowns.instanceMatrix;
    const trunks = new THREE.InstancedMesh(GEO.cyl, toon('#7a5434'), trunkArr.length);
    trunkArr.forEach((m, i) => trunks.setMatrixAt(i, m));
    for (const m of [crowns, crownLines, trunks]) m.frustumCulled = false;
    return {crowns, crownLines, trunks};
  }, []);
  return (
    <>
      <primitive object={crowns} />
      <primitive object={crownLines} />
      <primitive object={trunks} />
    </>
  );
};

export const Clouds: React.FC<{t: number}> = ({t}) => {
  const list = useMemo(() => {
    const r = rng(11);
    return Array.from({length: 9}, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + r() * 0.4;
      return {
        a,
        rad: 150 + r() * 40,
        y: 38 + r() * 30,
        puffs: Array.from({length: 5}, (_, k) => ({x: (k - 2) * (5 + r() * 3), y: (r() - 0.3) * 4 + (k === 2 ? 3 : 0), s: 5 + r() * 4})),
      };
    });
  }, []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color: '#fff8ea', fog: false}), []);
  return (
    <>
      {list.map((c, i) => {
        const a = c.a + t * 0.004;
        return (
          <group key={i} position={[Math.cos(a) * c.rad, c.y, Math.sin(a) * c.rad]} rotation={[0, -a - Math.PI / 2, 0]}>
            {c.puffs.map((p, k) => (
              <mesh key={k} geometry={GEO.sphereLo} material={mat} position={[p.x, p.y, 0]} scale={[p.s, p.s * 0.7, p.s * 0.5]} />
            ))}
          </group>
        );
      })}
    </>
  );
};

/* ---------- padiglione a strisce con tricolore ---------- */
const stripeTex = (a: string, b: string, n: number) => {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 8;
  const g = cv.getContext('2d')!;
  for (let i = 0; i < n * 2; i++) {
    g.fillStyle = i % 2 ? b : a;
    g.fillRect((i * 256) / (n * 2), 0, 256 / (n * 2) + 1, 8);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const flagGeo = () => new THREE.PlaneGeometry(1.5, 1, 16, 6);
const flagTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const cv = document.createElement('canvas');
    cv.width = 96;
    cv.height = 64;
    const g = cv.getContext('2d')!;
    ['#2a4a9a', '#fdfbf4', '#d23a2e'].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(i * 32, 0, 33, 64);
    });
    t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

export const Flag: React.FC<{t: number; p: [number, number, number]; s?: number; seed?: number}> = ({t, p, s = 1, seed = 0}) => {
  const geo = useMemo(flagGeo, []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo]);
  const mat = useMemo(() => new THREE.MeshToonMaterial({map: flagTex(), side: THREE.DoubleSide, gradientMap: toon('#fff').gradientMap}), []);
  useLayoutEffect(() => {
    const a = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i++) {
      const x = base[i * 3] + 0.75;
      const y = base[i * 3 + 1];
      const k = x / 1.5;
      a.setXYZ(i, base[i * 3] + 0.75, y - k * k * 0.08, Math.sin(x * 4.2 - t * 9 + seed) * 0.12 * k + Math.sin(x * 2.1 - t * 5.3 + y * 2 + seed) * 0.06 * k);
    }
    a.needsUpdate = true;
    geo.computeVertexNormals();
  }, [t, geo, base, seed]);
  return (
    <group position={p} scale={s}>
      <mesh geometry={GEO.cyl} material={toon('#6a4a2e')} position={[0, -0.9, 0]} scale={[0.04, 2.2, 0.04]} castShadow />
      <mesh geometry={GEO.sphereLo} material={toon('#e2b84a')} position={[0, 0.22, 0]} scale={0.08} />
      <mesh geometry={geo} material={mat} position={[0, -0.35, 0]} castShadow />
    </group>
  );
};

export const Tent: React.FC<{t: number; p: [number, number, number]; s?: number; seed?: number}> = ({t, p, s = 1, seed = 0}) => {
  const {wall, roof, valance, roofLine} = useMemo(() => {
    const wTex = stripeTex('#2f5aa8', '#fbf6ea', 12);
    wTex.wrapS = THREE.RepeatWrapping;
    const rTex = stripeTex('#2f5aa8', '#fbf6ea', 12);
    const roofGeo = new THREE.ConeGeometry(2.9, 1.9, 48, 1, true);
    return {
      wall: new THREE.MeshToonMaterial({map: wTex, gradientMap: toon('#fff').gradientMap, side: THREE.DoubleSide}),
      roof: new THREE.MeshToonMaterial({map: rTex, gradientMap: toon('#fff').gradientMap, side: THREE.DoubleSide}),
      valance: roofGeo,
      roofLine: smoothNormals(roofGeo),
    };
  }, []);
  return (
    <group position={p} scale={s} rotation={[0, seed, 0]}>
      <mesh material={wall} position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.5, 2.5, 2.2, 48, 1, true]} />
      </mesh>
      <mesh material={outline(4, LINE, 20)} position={[0, 1.1, 0]}>
        <cylinderGeometry args={[2.5, 2.5, 2.2, 48, 1, true]} />
      </mesh>
      <mesh geometry={valance} material={roof} position={[0, 3.12, 0]} castShadow />
      <mesh geometry={roofLine} material={outline(4, LINE, 20)} position={[0, 3.12, 0]} />
      {/* ingresso scuro */}
      <mesh material={toon('#3b2a2a')} position={[0, 0.85, 2.48]} scale={[0.9, 1.7, 0.05]}>
        <planeGeometry args={[1, 1]} />
      </mesh>
      <Flag t={t} p={[0, 4.95, 0]} seed={seed * 3} />
    </group>
  );
};

/* ---------- cartello "1807" (scritta dentro il mondo) ---------- */
const drawSign = (cv: HTMLCanvasElement) => {
  const g = cv.getContext('2d')!;
  g.fillStyle = '#c99a62';
  g.fillRect(0, 0, 512, 256);
  // venature del legno
  const r = rng(3);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = `rgba(110,70,35,${0.15 + r() * 0.2})`;
    g.lineWidth = 2 + r() * 3;
    g.beginPath();
    const y = r() * 256;
    g.moveTo(0, y);
    g.bezierCurveTo(170, y + (r() - 0.5) * 20, 340, y + (r() - 0.5) * 20, 512, y + (r() - 0.5) * 10);
    g.stroke();
  }
  g.fillStyle = '#7a4a26';
  g.fillRect(0, 0, 512, 10);
  g.fillRect(0, 246, 512, 10);
  g.font = `150px ${FONT_MARKER}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#2b1a10';
  g.fillText('1807', 256, 140);
};

export const Sign: React.FC<{p: [number, number, number]; rotY: number; t: number}> = ({p, rotY, t}) => {
  const {advance} = useThree();
  const {tex, cv} = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    drawSign(c);
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.anisotropy = 4;
    return {tex: tx, cv: c};
  }, []);
  // il font a pennarello arriva dopo il primo disegno: si ridisegna e si rifà il fotogramma
  const [handle] = useState(() => delayRender('cartello 1807'));
  useLayoutEffect(() => {
    document.fonts.load(`150px ${FONT_MARKER}`).then(() => {
      drawSign(cv);
      tex.needsUpdate = true;
      advance(performance.now());
      continueRender(handle);
    });
  }, [handle, cv, tex, advance]);
  const boardGeo = useMemo(() => new THREE.BoxGeometry(1.2, 0.6, 0.07, 1, 1, 1), []);
  const boardLine = useMemo(() => smoothNormals(boardGeo), [boardGeo]);
  const mats = useMemo(() => {
    const wood = toon('#b8874f');
    const face = new THREE.MeshToonMaterial({map: tex, gradientMap: toon('#fff').gradientMap});
    return [wood, wood, wood, wood, face, wood];
  }, [tex]);
  // il cartello trema quando gli passa accanto il branco
  const swing = Math.sin(t * 7) * 1.6 * Math.max(0, Math.min(1, (t - 4) / 0.5));
  return (
    <group position={p} rotation={[0, rotY, swing * DEG]}>
      <mesh geometry={GEO.cyl} material={toon('#8a5f38')} position={[0, 0.6, -0.055]} scale={[0.06, 1.2, 0.06]} castShadow />
      <mesh geometry={GEO.cyl} material={outline(4)} position={[0, 0.6, -0.055]} scale={[0.06, 1.2, 0.06]} />
      <group position={[0, 1.05, 0]} rotation={[0, 0, -3 * DEG]}>
        <mesh geometry={boardGeo} material={mats} castShadow />
        <mesh geometry={boardLine} material={outline(5)} />
      </group>
    </group>
  );
};
