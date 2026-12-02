import * as THREE from 'three';
import {
  CAMERA_MODES,
  DEFAULT_CAMERA_MODE,
  CAMERA_MODE_OPTIONS,
  CAMERA_TRANSITION_PROFILES,
} from './cameraModeMeta';

export {
  CAMERA_MODES,
  DEFAULT_CAMERA_MODE,
  CAMERA_MODE_OPTIONS,
  CAMERA_TRANSITION_PROFILES,
};

/**
 * Pure per-mode framing configuration scaled cleanly across desktop and mobile viewports.
 * Offsets express lateral framing bias on desktop so the car sits clear of left-aligned Hero copy.
 */
export function getCameraModeSettings(mode, baseFov, isMobile) {
  switch (mode) {
    case CAMERA_MODES.WIDE:
      return {
        id: CAMERA_MODES.WIDE,
        fov: isMobile ? Math.max(baseFov, 64) : Math.min(54, baseFov + 6),
        splineOffsetMeters: isMobile ? -26.0 : -27.5,
        lateralMeters: isMobile ? 4.4 : 8.8,
        heightMeters: isMobile ? 11.8 : 11.8,
        aheadLookMeters: isMobile ? 14.0 : 22.0,
        lookLateralBiasMeters: isMobile ? -0.35 : -3.4,
        lookTangentBiasMeters: 0.0,
        lookHeightMeters: 1.0,
        carLookBlend: isMobile ? 0.55 : 0.44,
        curvatureLeadFactor: 1.4,
        minTerrainClearance: 5.6,
        minCarDistance: 9.0,
        enforceCorridor: false,
        parallaxScale: 0.55,
      };

    case CAMERA_MODES.REAR_CHASE:
      return {
        id: CAMERA_MODES.REAR_CHASE,
        fov: isMobile ? Math.max(baseFov, 64) : Math.min(50, baseFov + 3.0),
        splineOffsetMeters: isMobile ? -11.0 : -10.5,
        lateralMeters: isMobile ? 0.0 : 1.65,
        heightMeters: isMobile ? 2.45 : 2.3,
        aheadLookMeters: isMobile ? 22.0 : 28.0,
        lookLateralBiasMeters: isMobile ? 0.0 : -1.45,
        lookTangentBiasMeters: 0.0,
        lookHeightMeters: 0.92,
        carLookBlend: isMobile ? 0.78 : 0.72,
        curvatureLeadFactor: 2.0,
        minTerrainClearance: 1.25,
        minCarDistance: 7.2,
        enforceCorridor: true,
        parallaxScale: 0.35,
      };

    case CAMERA_MODES.SIDE:
      return {
        id: CAMERA_MODES.SIDE,
        fov: isMobile ? Math.max(baseFov + 2, 68) : Math.max(38, baseFov - 3),
        splineOffsetMeters: isMobile ? 7.6 : 4.2,
        lateralMeters: isMobile ? 6.15 : 6.0,
        heightMeters: isMobile ? 3.15 : 2.35,
        aheadLookMeters: isMobile ? 0.0 : -2.4,
        lookLateralBiasMeters: isMobile ? 0.0 : 0.0,
        lookTangentBiasMeters: isMobile ? 0.0 : -2.4,
        lookHeightMeters: isMobile ? 0.65 : 0.72,
        carLookBlend: isMobile ? 1.0 : 0.92,
        curvatureLeadFactor: isMobile ? 0.15 : 0.4,
        minTerrainClearance: 1.3,
        minCarDistance: isMobile ? 8.2 : 6.4,
        enforceCorridor: true,
        parallaxScale: 0.25,
      };

    case CAMERA_MODES.FRONT:
      return {
        id: CAMERA_MODES.FRONT,
        fov: isMobile ? Math.max(baseFov - 2, 60) : Math.max(38, baseFov - 3),
        splineOffsetMeters: isMobile ? 13.2 : 13.5,
        lateralMeters: isMobile ? 1.4 : 2.8,
        heightMeters: isMobile ? 2.15 : 1.9,
        aheadLookMeters: isMobile ? -2.2 : -3.4,
        lookLateralBiasMeters: isMobile ? 0.0 : 2.25,
        lookTangentBiasMeters: 0.0,
        lookHeightMeters: 0.76,
        carLookBlend: isMobile ? 0.94 : 0.9,
        curvatureLeadFactor: 1.0,
        minTerrainClearance: 1.25,
        minCarDistance: 7.0,
        enforceCorridor: true,
        parallaxScale: 0.3,
      };

    case CAMERA_MODES.FOLLOW:
    default:
      return {
        id: CAMERA_MODES.FOLLOW,
        fov: baseFov,
        splineOffsetMeters: isMobile ? -15.8 : -13.6,
        lateralMeters: isMobile ? 0.0 : 2.9,
        heightMeters: isMobile ? 2.85 : 2.6,
        aheadLookMeters: isMobile ? 14.0 : 42.0,
        lookLateralBiasMeters: isMobile ? 0.0 : -0.95,
        lookTangentBiasMeters: 0.0,
        lookHeightMeters: isMobile ? 0.72 : 1.02,
        carLookBlend: isMobile ? 0.96 : 0.5,
        curvatureLeadFactor: 1.8,
        minTerrainClearance: 1.35,
        minCarDistance: 7.2,
        enforceCorridor: true,
        parallaxScale: 1.0,
      };
  }
}

/**
 * Computes static composed world framing for reduced-motion or initial fallback renders.
 */
export function computeStaticFraming(roadSampleStart, roadSampleAhead, isMobile, outPos, outLook) {
  outPos.copy(roadSampleStart.position);
  outPos.addScaledVector(roadSampleStart.right, isMobile ? 0.0 : 2.9);
  outPos.y += isMobile ? 2.85 : 2.62;

  outLook.copy(roadSampleAhead.position);
  outLook.addScaledVector(roadSampleAhead.right, isMobile ? 0.0 : -0.95);
  outLook.y += isMobile ? 0.75 : 1.12;
}

/**
 * Exponential critically smoothed damping helper independent of frame rate.
 */
export function dampVector3(current, target, lambda, dt) {
  const alpha = 1 - Math.exp(-lambda * dt);
  current.lerp(target, alpha);
}

export function smoothstep01(x) {
  const t = THREE.MathUtils.clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
}
