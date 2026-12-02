import { useCallback, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ROAD_LENGTH, getRoadSampleAt, sampleRoadInto } from '../config/roadPath';
import { CAR_DRIVE_DEFAULTS } from '../Vehicle/carSpecs';
import {
  CAMERA_MODES,
  CAMERA_TRANSITION_PROFILES,
  computeStaticFraming,
  dampVector3,
  getCameraModeSettings,
  smoothstep01,
} from './cameraModes';
import { applyCameraSafetyGuards, enforceCarOrbitSafety } from './cameraSafety';

function createSampleStruct() {
  return {
    t: 0,
    position: new THREE.Vector3(),
    tangent: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
  };
}

/**
 * Modular Phase 3.3 road-aware camera solver.
 * Handles:
 * - 5 reusable camera modes (follow, wide, rear_chase, side, front)
 * - Short non-blocking atmospheric intro sweep -> follow settle
 * - Road curvature anticipation + zero-allocation terrain/tree avoidance
 * - Loop turnaround continuity (horizon_exit -> resetting)
 * - Future Phase 4/5 destination focus overrides
 */
export function useCameraController({
  baseFov = 44,
  isMobile = false,
  roadProgress = 0.068,
  reducedMotion = false,
  introEnabled = true,
}) {
  const initialFraming = useMemo(() => {
    const start = getRoadSampleAt(roadProgress);
    const ahead = getRoadSampleAt(isMobile ? 0.12 : Math.min(1, roadProgress + 0.16));
    const basePos = new THREE.Vector3();
    const lookAt = new THREE.Vector3();
    computeStaticFraming(start, ahead, isMobile, basePos, lookAt);
    return { basePos, lookAt };
  }, [roadProgress, isMobile]);

  const stateRef = useRef({
    carSynced: false,
    introElapsed: 0,
    introActive: !reducedMotion && introEnabled,
    lastMode: CAMERA_MODES.FOLLOW,
    modeTransitionRemaining: 0,
    smoothedCurvature: 0,
    currentFov: baseFov,
    currentPos: initialFraming.basePos.clone(),
    currentLookAt: initialFraming.lookAt.clone(),
  });

  const scratch = useMemo(
    () => ({
      camSample: createSampleStruct(),
      carRoadSample: createSampleStruct(),
      aheadSample: createSampleStruct(),
      curvAhead: createSampleStruct(),
      curvBehind: createSampleStruct(),
      tangentDelta: new THREE.Vector3(),
      modePos: new THREE.Vector3(),
      modeLookAt: new THREE.Vector3(),
      widePos: new THREE.Vector3(),
      wideLookAt: new THREE.Vector3(),
      desiredPos: new THREE.Vector3(),
      desiredLookAt: new THREE.Vector3(),
      targetPosForSafety: new THREE.Vector3(),
    }),
    []
  );

  const stepCamera = useCallback(
    (
      cam,
      {
        mode = CAMERA_MODES.FOLLOW,
        tel,
        pointer = { x: 0, y: 0 },
        elapsedTime = 0,
        delta = 0.016,
        destinationFocus = null,
      }
    ) => {
      const s = stateRef.current;
      const dt = Math.min(Math.max(delta, 0.001), 0.1);
      const activeMode = mode || CAMERA_MODES.FOLLOW;

      const computeModePose = (modeSettings, outPos, outLookAt) => {
        const carT = tel?.ready ? tel.progress : CAR_DRIVE_DEFAULTS.initialProgress;
        const isLoopExit = tel?.phase === 'horizon_exit';
        const isLoopReset = tel?.phase === 'resetting';

        sampleRoadInto(carT, scratch.carRoadSample);

        // Smooth frame-rate independent road curvature anticipation
        const curvDeltaT = 8.0 / ROAD_LENGTH;
        sampleRoadInto(Math.min(1, carT + curvDeltaT), scratch.curvAhead);
        sampleRoadInto(Math.max(0, carT - curvDeltaT * 0.5), scratch.curvBehind);
        scratch.tangentDelta.subVectors(scratch.curvAhead.tangent, scratch.curvBehind.tangent);

        const rawCurvature = THREE.MathUtils.clamp(
          scratch.tangentDelta.dot(scratch.carRoadSample.right),
          -0.45,
          0.45
        );
        const curvAlpha = 1 - Math.exp(-3.2 * dt);
        s.smoothedCurvature = THREE.MathUtils.lerp(s.smoothedCurvature, rawCurvature, curvAlpha);

        const effectiveCarT = isLoopReset
          ? roadProgress
          : isLoopExit
            ? Math.min(0.72, carT)
            : carT;

        let camT = THREE.MathUtils.clamp(
          effectiveCarT + modeSettings.splineOffsetMeters / ROAD_LENGTH,
          0.025,
          0.86
        );
        if (isLoopExit) {
          camT = Math.min(0.72, camT);
        }

        sampleRoadInto(camT, scratch.camSample);

        const aheadT = THREE.MathUtils.clamp(
          effectiveCarT + modeSettings.aheadLookMeters / ROAD_LENGTH,
          0.02,
          0.99
        );
        sampleRoadInto(aheadT, scratch.aheadSample);

        // Restrained organic atmospheric drift & desktop cursor micro-parallax
        const driftScale = reducedMotion ? 0 : 1;
        const swayX = Math.sin(elapsedTime * 0.24) * 0.07 * driftScale;
        const swayY = Math.cos(elapsedTime * 0.19) * 0.04 * driftScale;
        const parallaxScale = isMobile || reducedMotion ? 0 : modeSettings.parallaxScale;
        const parallaxX = pointer.x * 0.32 * parallaxScale;
        const parallaxY = -pointer.y * 0.15 * parallaxScale;

        // Anticipate bends gently by leaning camera sightline toward curve exterior
        const bendOffset =
          s.smoothedCurvature * modeSettings.curvatureLeadFactor * (isMobile ? 0.35 : 0.85);

        outPos
          .copy(scratch.camSample.position)
          .addScaledVector(
            scratch.camSample.right,
            modeSettings.lateralMeters + bendOffset + swayX + parallaxX
          );
        outPos.y += modeSettings.heightMeters + swayY + parallaxY;

        outLookAt
          .copy(scratch.aheadSample.position)
          .addScaledVector(scratch.aheadSample.right, modeSettings.lookLateralBiasMeters);
        outLookAt.y += modeSettings.lookHeightMeters;

        const liveCarPos = tel?.ready ? tel.position : scratch.carRoadSample.position;
        const liveCarRight = tel?.ready ? tel.right : scratch.carRoadSample.right;
        const liveCarTangent = tel?.ready ? tel.tangent : scratch.carRoadSample.tangent;
        const carBlend = isLoopReset
          ? 0.0
          : isLoopExit
            ? Math.min(0.32, modeSettings.carLookBlend)
            : modeSettings.carLookBlend;

        if (carBlend > 0) {
          scratch.targetPosForSafety
            .copy(liveCarPos)
            .addScaledVector(liveCarRight, modeSettings.lookLateralBiasMeters * 0.92)
            .addScaledVector(liveCarTangent, modeSettings.lookTangentBiasMeters || 0);
          scratch.targetPosForSafety.y += modeSettings.lookHeightMeters * 0.86;
          outLookAt.lerp(scratch.targetPosForSafety, carBlend);
        }

        applyCameraSafetyGuards(outPos, liveCarPos, {
          minTerrainClearance: modeSettings.minTerrainClearance,
          enforceCorridor: modeSettings.enforceCorridor,
        });
      };

      // Detect mode switches to engage smooth transition damping profile
      if (s.lastMode !== activeMode) {
        s.lastMode = activeMode;
        s.modeTransitionRemaining = reducedMotion
          ? 0
          : CAMERA_TRANSITION_PROFILES.modeSwitch.durationSeconds;
        if (activeMode !== CAMERA_MODES.FOLLOW && s.introActive) {
          s.introActive = false;
        }
      }

      const modeSettings = getCameraModeSettings(activeMode, baseFov, isMobile);

      // 1. Reduced-motion or pre-telemetry initial mount frame
      if (reducedMotion || !tel?.ready) {
        if (reducedMotion) {
          s.introActive = false;
        }
        computeModePose(modeSettings, scratch.desiredPos, scratch.desiredLookAt);

        if (destinationFocus?.active) {
          if (destinationFocus.position) scratch.desiredPos.copy(destinationFocus.position);
          if (destinationFocus.lookAt) scratch.desiredLookAt.copy(destinationFocus.lookAt);
        }

        s.currentPos.copy(scratch.desiredPos);
        s.currentLookAt.copy(scratch.desiredLookAt);
        cam.position.copy(s.currentPos);
        cam.lookAt(s.currentLookAt);

        const staticFov =
          destinationFocus?.active && destinationFocus.fov ? destinationFocus.fov : modeSettings.fov;
        if (Math.abs(cam.fov - staticFov) > 0.05) {
          cam.fov = staticFov;
          cam.updateProjectionMatrix();
        }
        s.currentFov = cam.fov;
        return;
      }

      // 2. Evaluate target pose for active camera mode
      computeModePose(modeSettings, scratch.modePos, scratch.modeLookAt);

      let targetFov = modeSettings.fov;
      scratch.desiredPos.copy(scratch.modePos);
      scratch.desiredLookAt.copy(scratch.modeLookAt);

      // 3. Short non-blocking atmospheric intro sweep (Wide valley overview -> Hero follow settle)
      if (!introEnabled) {
        s.introActive = false;
      }

      if (s.introActive) {
        const introDur = CAMERA_TRANSITION_PROFILES.intro.durationSeconds;
        s.introElapsed = Math.min(introDur, s.introElapsed + dt);
        const rawT = s.introElapsed / introDur;
        const easedIntro = smoothstep01(rawT);

        const wideSettings = getCameraModeSettings(CAMERA_MODES.WIDE, baseFov, isMobile);
        computeModePose(wideSettings, scratch.widePos, scratch.wideLookAt);

        if (!s.carSynced) {
          s.currentPos.copy(scratch.widePos);
          s.currentLookAt.copy(scratch.wideLookAt);
          s.currentFov = wideSettings.fov;
          s.carSynced = true;
        }

        scratch.desiredPos.lerpVectors(scratch.widePos, scratch.modePos, easedIntro);
        scratch.desiredLookAt.lerpVectors(scratch.wideLookAt, scratch.modeLookAt, easedIntro);
        targetFov = THREE.MathUtils.lerp(wideSettings.fov, modeSettings.fov, easedIntro);

        if (rawT >= 1) {
          s.introActive = false;
        }
      } else if (!s.carSynced) {
        s.currentPos.copy(scratch.desiredPos);
        s.currentLookAt.copy(scratch.desiredLookAt);
        s.currentFov = targetFov;
        s.carSynced = true;
      }

      // 4. Phase 4/5 future destination focus override hook
      if (destinationFocus?.active) {
        if (destinationFocus.position) scratch.desiredPos.copy(destinationFocus.position);
        if (destinationFocus.lookAt) scratch.desiredLookAt.copy(destinationFocus.lookAt);
        if (typeof destinationFocus.fov === 'number') targetFov = destinationFocus.fov;
      }

      // 5. Delta-time damped interpolation profile
      let profile = CAMERA_TRANSITION_PROFILES.steady;
      if (s.introActive) {
        profile = CAMERA_TRANSITION_PROFILES.intro;
      } else if (tel.phase === 'resetting') {
        profile = CAMERA_TRANSITION_PROFILES.reset;
      } else if (s.modeTransitionRemaining > 0) {
        s.modeTransitionRemaining = Math.max(0, s.modeTransitionRemaining - dt);
        profile = CAMERA_TRANSITION_PROFILES.modeSwitch;
      }

      dampVector3(s.currentPos, scratch.desiredPos, profile.posDamp, dt);
      enforceCarOrbitSafety(
        s.currentPos,
        tel.position,
        tel.right,
        (modeSettings.minCarDistance || 6.4) * 0.9
      );
      applyCameraSafetyGuards(s.currentPos, tel.position, {
        minTerrainClearance: modeSettings.minTerrainClearance,
        enforceCorridor: modeSettings.enforceCorridor,
      });
      dampVector3(s.currentLookAt, scratch.desiredLookAt, profile.lookDamp, dt);

      cam.position.copy(s.currentPos);
      cam.lookAt(s.currentLookAt);

      s.currentFov = THREE.MathUtils.lerp(
        s.currentFov,
        targetFov,
        1 - Math.exp(-profile.fovDamp * dt)
      );
      if (Math.abs(cam.fov - s.currentFov) > 0.02) {
        cam.fov = s.currentFov;
        cam.updateProjectionMatrix();
      }
    },
    [baseFov, introEnabled, isMobile, reducedMotion, roadProgress, scratch]
  );

  return {
    initialFraming,
    stepCamera,
  };
}
