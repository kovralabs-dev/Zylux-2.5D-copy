import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as THREE from 'three';

/* Prova three.js "B": i personaggi restano i NOSTRI disegni 2D (stessi componenti SVG degli Short: Character, Rabbit…),
 * trasformati in texture e incollati su sagome dentro il mondo 3D. Il disegno non cambia di una linea: cambia solo lo spazio
 * intorno (profondità vera, camera vera, ombre a terra, nebbia di lontananza).
 *
 * Px → metri: 1 px dei disegni a scala 1 = MPP metri (Napoleone col bicorno ≈ 1,9 m). */

export const MPP = 0.002;

/** Un elemento SVG di React → stringa SVG autonoma (i componenti dei personaggi sono funzioni pure, senza hook). */
export const svgMarkup = (el: React.ReactElement, w: number, h: number, viewBox: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="${viewBox}">${renderToStaticMarkup(el)}</svg>`;

/** Disegna una stringa SVG su un canvas (asincrono: l'immagine va decodificata). */
export const paintSvg = (svg: string, cv: HTMLCanvasElement) =>
  new Promise<void>((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    const img = new Image();
    img.onload = () => {
      const g = cv.getContext('2d')!;
      g.clearRect(0, 0, cv.width, cv.height);
      g.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });

export const canvasTexture = (w: number, h: number) => {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return {cv, tex};
};

/** Materiale per sagome: disegno senza luce (colori identici al 2D), nebbia di lontananza. Alfa non premoltiplicata:
 *  il leggero bordo scuro della filtratura cade sul contorno marrone, quindi non si vede.
 *  Con l'atlante: ogni istanza sceglie la sua cella (aCell = angolo in basso a sinistra in UV). */
export const cardMaterial = (tex: THREE.Texture, cell?: [number, number]) => {
  const m = new THREE.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide});
  if (cell) {
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aCell;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>\n  vMapUv = aCell + uv * vec2(${cell[0].toFixed(6)}, ${cell[1].toFixed(6)});`);
    };
    m.customProgramCacheKey = () => `card-${cell[0]}-${cell[1]}`;
  }
  return m;
};

/** Ombra morbida a terra (ellisse sfumata), come l'ombra sotto i personaggi 2D ma in prospettiva vera. */
let shadowTex: THREE.CanvasTexture | null = null;
export const blobTexture = () => {
  if (shadowTex) return shadowTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(40,28,12,0.55)');
  gr.addColorStop(0.55, 'rgba(40,28,12,0.4)');
  gr.addColorStop(1, 'rgba(40,28,12,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  shadowTex = new THREE.CanvasTexture(cv);
  return shadowTex;
};
