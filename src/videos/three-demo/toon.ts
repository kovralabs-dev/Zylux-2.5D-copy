import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* Prova three.js – materiali "cartone": ombreggiatura a 3 toni (come i tre colori a, b, c dei disegni 2D)
 * e contorno marrone scuro spesso fatto con lo "scafo rovesciato" (la stessa mesh, facce interne, gonfiata
 * in spazio schermo: lo spessore resta in pixel come nei disegni, e si assottiglia appena in lontananza). */

export const LINE = '#3a2216';
export const RES = new THREE.Vector2(1080, 1920);

let grad: THREE.DataTexture | null = null;
export const gradientMap = () => {
  if (grad) return grad;
  // ombra, mezzatinta, luce: i salti netti danno l'aspetto "colorato a campiture"
  const v = [96, 178, 255];
  const d = new Uint8Array(v.length * 4);
  v.forEach((x, i) => d.set([x, x, x, 255], i * 4));
  grad = new THREE.DataTexture(d, v.length, 1, THREE.RGBAFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.generateMipmaps = false;
  grad.needsUpdate = true;
  return grad;
};

const toonCache = new Map<string, THREE.MeshToonMaterial>();
export const toon = (color: string, extra: THREE.MeshToonMaterialParameters = {}) => {
  const key = color + JSON.stringify(extra);
  let m = toonCache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({color, gradientMap: gradientMap(), ...extra});
    toonCache.set(key, m);
  }
  return m;
};

/** Contorno in pixel (px a 1080 di larghezza). ref = distanza sotto la quale lo spessore è pieno. */
export const outlineMat = (px = 5, color = LINE, ref = 7) => {
  const m = new THREE.MeshBasicMaterial({color, side: THREE.BackSide});
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uPx = {value: px};
    sh.uniforms.uRef = {value: ref};
    sh.uniforms.uRes = {value: RES};
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uPx;\nuniform float uRef;\nuniform vec2 uRes;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec3 on = normal;
        #ifdef USE_INSTANCING
          on = mat3(instanceMatrix) * on;
        #endif
        vec3 vn = normalize(normalMatrix * on);
        vec4 cn = projectionMatrix * vec4(vn, 0.0);
        vec2 dir = cn.xy / max(length(cn.xy), 1e-5);
        float att = clamp(uRef / max(0.5, -mvPosition.z), 0.4, 1.0);
        gl_Position.xy += dir * uPx * att * 2.0 / uRes * gl_Position.w;`,
      );
  };
  m.customProgramCacheKey = () => `outline-${px}-${ref}`;
  return m;
};

const outlineCache = new Map<string, THREE.MeshBasicMaterial>();
export const outline = (px = 5, color = LINE, ref = 7) => {
  const key = `${px}|${color}|${ref}`;
  let m = outlineCache.get(key);
  if (!m) {
    m = outlineMat(px, color, ref);
    outlineCache.set(key, m);
  }
  return m;
};

/* geometrie condivise */
export const GEO = {
  sphere: new THREE.SphereGeometry(1, 18, 12),
  sphereLo: new THREE.SphereGeometry(1, 12, 8),
  capsule: new THREE.CapsuleGeometry(1, 1, 6, 12),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 16, 1),
  torus: new THREE.TorusGeometry(1, 0.3, 8, 20),
};

/** Generatore pseudo-casuale deterministico (stesso seme = stessa scena a ogni fotogramma). */
export const rng = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const DEG = Math.PI / 180;

/** Per il contorno delle forme con spigoli (cappello, cartello): normali lisce, così lo scafo non si apre sugli spigoli. */
export const smoothNormals = (g: THREE.BufferGeometry) => {
  const c = g.clone();
  c.deleteAttribute('normal');
  if (c.getAttribute('uv')) c.deleteAttribute('uv');
  const m = mergeVertices(c, 1e-4);
  m.computeVertexNormals();
  return m;
};
