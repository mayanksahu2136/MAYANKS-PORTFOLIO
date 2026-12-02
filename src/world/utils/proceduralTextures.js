import * as THREE from 'three';
import { createSeededRandom } from '../config/roadPath';

let cachedAsphaltTex = null;
let cachedTerrainDetailTex = null;

/**
 * Generates a subtle weathered mountain asphalt + muted shoulder + broken centerline texture.
 * U spans road width [0..1]; V repeats along road length.
 */
export function getRoadAsphaltTexture() {
  if (cachedAsphaltTex) return cachedAsphaltTex;

  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const rng = createSeededRandom(44091);

  // Base dark slate asphalt
  ctx.fillStyle = '#252930';
  ctx.fillRect(0, 0, width, height);

  // Subtle tire-wear paths & shoulder darkening
  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0.0, 'rgba(66, 58, 48, 0.95)');
  grad.addColorStop(0.06, 'rgba(30, 33, 39, 0.85)');
  grad.addColorStop(0.28, 'rgba(24, 27, 33, 0.55)');
  grad.addColorStop(0.5, 'rgba(38, 42, 49, 0.25)');
  grad.addColorStop(0.72, 'rgba(24, 27, 33, 0.55)');
  grad.addColorStop(0.94, 'rgba(30, 33, 39, 0.85)');
  grad.addColorStop(1.0, 'rgba(66, 58, 48, 0.95)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Fine mineral aggregate speckle
  for (let i = 0; i < 16000; i += 1) {
    const x = rng() * width;
    const y = rng() * height;
    const size = rng() > 0.88 ? 2 : 1;
    const shade = Math.floor(32 + rng() * 34);
    ctx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade + 5}, ${0.22 + rng() * 0.25})`;
    ctx.fillRect(x, y, size, size);
  }

  // Faint weathered edge lines (calm off-ivory)
  ctx.fillStyle = 'rgba(182, 174, 158, 0.34)';
  ctx.fillRect(width * 0.085, 0, 5, height);
  ctx.fillRect(width * 0.915 - 5, 0, 5, height);

  // Restrained dashed center marking
  ctx.fillStyle = 'rgba(196, 176, 132, 0.56)';
  ctx.fillRect(width * 0.5 - 3, 28, 6, 210);

  // Micro-weathering over painted lines so they feel natural rather than neon/clean CGI
  for (let i = 0; i < 650; i += 1) {
    const x = width * 0.07 + rng() * (width * 0.86);
    const y = rng() * height;
    ctx.fillStyle = 'rgba(37, 41, 48, 0.36)';
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 32);
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  cachedAsphaltTex = texture;
  return texture;
}

/**
 * Generates subtle micro-grain organic detail texture multiplied with terrain vertex colors.
 */
export function getTerrainDetailTexture() {
  if (cachedTerrainDetailTex) return cachedTerrainDetailTex;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const rng = createSeededRandom(88123);

  ctx.fillStyle = '#dcded8';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 9500; i += 1) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.8 + rng() * 2.2;
    const dark = rng() > 0.45;
    ctx.fillStyle = dark ? 'rgba(128, 134, 120, 0.16)' : 'rgba(238, 240, 232, 0.14)';
    ctx.fillRect(x, y, r, r);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(38, 42);
  texture.anisotropy = 4;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  cachedTerrainDetailTex = texture;
  return texture;
}
