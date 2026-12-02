import * as THREE from 'three';
import { WORLD_BOUNDS } from './worldConfig';

/**
 * Reusable master road waypoints (x, y, z) designed for:
 * - Phase 3.1: Scenic world foundation, road geometry & terrain blending
 * - Phase 3.2+: Vehicle path traversal, steering alignment & progress tracking
 * - Phase 3.3+: Cinematic camera spline tracking & viewpoints
 */
export const ROAD_WAYPOINTS = [
  new THREE.Vector3(-2.5, 1.35, 62),
  new THREE.Vector3(-0.6, 1.1, 46),
  new THREE.Vector3(3.6, 0.85, 28),
  new THREE.Vector3(-0.8, 1.05, 8),
  new THREE.Vector3(-7.4, 1.75, -14),
  new THREE.Vector3(-11.2, 2.75, -38),
  new THREE.Vector3(-3.5, 3.85, -64),
  new THREE.Vector3(8.8, 4.9, -92),
  new THREE.Vector3(12.8, 6.1, -122),
  new THREE.Vector3(4.2, 7.6, -154),
  new THREE.Vector3(-5.8, 9.6, -188),
  new THREE.Vector3(-9.5, 11.8, -224),
];

export const ROAD_CURVE = new THREE.CatmullRomCurve3(ROAD_WAYPOINTS, false, 'centripetal', 0.45);
export const ROAD_LENGTH = ROAD_CURVE.getLength();

const SAMPLE_COUNT = 360;
export const ROAD_CROWN_HEIGHT = 0.035;
const ROAD_SAMPLES = ROAD_CURVE.getSpacedPoints(SAMPLE_COUNT).map((pos, index) => {
  const t = index / SAMPLE_COUNT;
  const tangent = ROAD_CURVE.getTangentAt(t).normalize();
  return { t, pos, tangent };
});

const WORLD_UP = new THREE.Vector3(0, 1, 0);

/**
 * Computes road deck elevation offset for a lateral distance from centerline.
 */
export function getRoadDeckSurfaceOffset(lateralOffset = 0) {
  const halfWidth = WORLD_BOUNDS.roadWidth * 0.5;
  const factor = Math.max(0, 1 - Math.abs(lateralOffset) / halfWidth);
  return ROAD_CROWN_HEIGHT * factor;
}

/**
 * Zero-allocation road spline sampler for 60fps per-frame controllers.
 * Writes position, tangent, right, and up into pre-allocated Vector3 fields on `out`.
 */
export function sampleRoadInto(progress, out) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  ROAD_CURVE.getPointAt(t, out.position);
  ROAD_CURVE.getTangentAt(t, out.tangent).normalize();
  out.right.crossVectors(out.tangent, WORLD_UP).normalize();
  out.up.crossVectors(out.right, out.tangent).normalize();
  out.t = t;
  return out;
}

/**
 * Sample road position, forward tangent, right vector, and elevation at progress t in [0, 1].
 * Designed for direct reuse by Phase 3.2 vehicle controller and Phase 3.3 camera rig.
 */
export function getRoadSampleAt(progress = 0) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const position = ROAD_CURVE.getPointAt(t);
  const tangent = ROAD_CURVE.getTangentAt(t).normalize();
  const right = new THREE.Vector3().crossVectors(tangent, WORLD_UP).normalize();
  const up = new THREE.Vector3().crossVectors(right, tangent).normalize();

  return {
    t,
    position,
    tangent,
    right,
    up,
    width: WORLD_BOUNDS.roadWidth,
  };
}

/**
 * Deterministic PRNG for repeatable natural procedural placement across renders.
 */
export function createSeededRandom(seed = 202603) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Coarse-to-fine horizontal proximity query to the master road curve.
 */
export function getClosestRoadPoint(x, z) {
  const step = 12;
  let bestIdx = 0;
  let bestDistSq = Infinity;

  for (let i = 0; i < ROAD_SAMPLES.length; i += step) {
    const dx = x - ROAD_SAMPLES[i].pos.x;
    const dz = z - ROAD_SAMPLES[i].pos.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }

  const start = Math.max(0, bestIdx - step);
  const end = Math.min(ROAD_SAMPLES.length - 1, bestIdx + step);
  for (let i = start; i <= end; i += 1) {
    const dx = x - ROAD_SAMPLES[i].pos.x;
    const dz = z - ROAD_SAMPLES[i].pos.z;
    const dSq = dx * dx + dz * dz;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }

  const nearest = ROAD_SAMPLES[bestIdx];
  return {
    sample: nearest,
    distance: Math.sqrt(bestDistSq),
  };
}

/**
 * Smooth multi-octave natural valley + rolling hill terrain height before road grading.
 */
export function getNaturalLandscapeHeight(x, z) {
  // Subtle elevation rise toward distant mountain pass
  const valleyClimb = Math.max(0, 32 - z) * 0.036;

  // Rolling hills using non-aligned frequencies to avoid grid repetition
  const broadHills =
    Math.sin(x * 0.028 + z * 0.017) * 3.8 +
    Math.cos(x * 0.019 - z * 0.024) * 3.4;

  const midUndulation =
    Math.sin(x * 0.062 - z * 0.051 + 1.1) * 1.45 +
    Math.cos(x * 0.049 + z * 0.068) * 1.15;

  const microDetail = Math.sin(x * 0.14 + z * 0.13) * 0.32;

  // Valley flanks rise naturally further from the central winding corridor
  const corridorLateral = Math.max(0, Math.abs(x + Math.sin(z * 0.025) * 8) - 24);
  const valleyFlank = Math.pow(corridorLateral * 0.045, 1.48) * 6.2;

  return valleyClimb + broadHills * 0.65 + midUndulation + microDetail + valleyFlank;
}

/**
 * Blended world heightfield: seamlessly grades terrain to sit cleanly beneath road deck
 * and blends into rolling hillsides along the shoulders.
 */
export function getTerrainHeight(x, z) {
  const naturalHeight = getNaturalLandscapeHeight(x, z);
  const { sample, distance } = getClosestRoadPoint(x, z);

  const halfRoad = WORLD_BOUNDS.roadWidth * 0.5;
  const flatZone = halfRoad + 0.8;
  const outerBlend = halfRoad + WORLD_BOUNDS.roadBlendWidth;

  if (distance <= flatZone) {
    return sample.pos.y - 0.18;
  }

  if (distance >= outerBlend) {
    return naturalHeight;
  }

  const blend = smoothstep(flatZone, outerBlend, distance);
  const roadEdgeHeight = sample.pos.y - 0.12;
  return THREE.MathUtils.lerp(roadEdgeHeight, naturalHeight, blend);
}
