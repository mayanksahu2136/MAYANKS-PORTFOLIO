import * as THREE from 'three';
import { getClosestRoadPoint, getTerrainHeight } from '../config/roadPath';
import { WORLD_BOUNDS } from '../config/worldConfig';

// Trees start at roadDist >= 8.6m in Trees.jsx; rocks/shrubs start at >= 6.4m in Vegetation.jsx.
// Keeping low-altitude tracking modes within 6.2m horizontally preserves an unobstructed sightline corridor.
const MAX_CLEAR_CORRIDOR_RADIUS = WORLD_BOUNDS.roadWidth * 0.5 + 2.5; // 6.2m from centerline

const safetyScratch = {
  toCam: new THREE.Vector2(),
  losPoint: new THREE.Vector3(),
};

/**
 * Ensures any camera position remains cleanly above graded terrain, away from roadside foliage,
 * and avoids intermediate hill crests occluding the target focal point.
 * Zero allocations per call.
 */
export function applyCameraSafetyGuards(
  desiredPos,
  targetPos,
  { minTerrainClearance = 1.3, enforceCorridor = true } = {}
) {
  if (enforceCorridor) {
    const nearest = getClosestRoadPoint(desiredPos.x, desiredPos.z);
    if (nearest.distance > MAX_CLEAR_CORRIDOR_RADIUS) {
      safetyScratch.toCam.set(
        desiredPos.x - nearest.sample.pos.x,
        desiredPos.z - nearest.sample.pos.z
      );
      const len = safetyScratch.toCam.length();
      if (len > 0.001) {
        safetyScratch.toCam.multiplyScalar(MAX_CLEAR_CORRIDOR_RADIUS / len);
        desiredPos.x = nearest.sample.pos.x + safetyScratch.toCam.x;
        desiredPos.z = nearest.sample.pos.z + safetyScratch.toCam.y;
      }
    }
  }

  // Enforce safe vertical clearance directly beneath camera
  const localTerrainY = getTerrainHeight(desiredPos.x, desiredPos.z);
  const minCamY = localTerrainY + minTerrainClearance;
  if (desiredPos.y < minCamY) {
    desiredPos.y = minCamY;
  }

    // Probe line-of-sight midpoints so outer hills or road crests do not clip between camera and target
  for (let i = 1; i <= 3; i += 1) {
    const alpha = i * 0.25;
    safetyScratch.losPoint.lerpVectors(targetPos, desiredPos, alpha);
    const midTerrainY = getTerrainHeight(safetyScratch.losPoint.x, safetyScratch.losPoint.z);
    const blockedDelta = midTerrainY + 0.85 - safetyScratch.losPoint.y;
    if (blockedDelta > 0) {
      desiredPos.y += blockedDelta * (1.0 / Math.max(alpha, 0.25)) * 0.35;
    }
  }
}

/**
 * Prevents interpolated transitions from swinging directly through the vehicle roof/trunk.
 * Keeps a smooth cylindrical minimum radius around `carPos`, biased gently toward `+roadRight`
 * so rear-to-front swings orbit cleanly along the passenger flank.
 */
export function enforceCarOrbitSafety(camPos, carPos, roadRight, minRadius = 6.2) {
  let dx = camPos.x - carPos.x;
  let dz = camPos.z - carPos.z;
  let horizDist = Math.hypot(dx, dz);

  if (horizDist >= minRadius) return;

  if (horizDist < 0.05) {
    dx = roadRight ? roadRight.x : 1;
    dz = roadRight ? roadRight.z : 0;
    horizDist = Math.hypot(dx, dz) || 1;
  }

  const pushX = dx / horizDist;
  const pushZ = dz / horizDist;
  // Slightly widen outward toward +right if nearly centered over car spine
  const dotRight = roadRight ? pushX * roadRight.x + pushZ * roadRight.z : 0;
  let finalX = pushX;
  let finalZ = pushZ;
  if (Math.abs(dotRight) < 0.25 && roadRight) {
    finalX += roadRight.x * 0.35;
    finalZ += roadRight.z * 0.35;
    const norm = Math.hypot(finalX, finalZ) || 1;
    finalX /= norm;
    finalZ /= norm;
  }

  camPos.x = carPos.x + finalX * minRadius;
  camPos.z = carPos.z + finalZ * minRadius;
}
