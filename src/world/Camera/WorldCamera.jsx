import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { CAMERA_MODES, DEFAULT_CAMERA_MODE } from './cameraModes';
import { useCameraController } from './useCameraController';

/**
 * Reusable multi-mode perspective camera controller (`follow`, `wide`, `rear_chase`, `side`, `front`)
 * with short non-blocking intro sweep, road curvature anticipation, terrain/tree clearance guards,
 * smooth delta-time damped transitions, reduced-motion compliance, and Phase 4 destination focus hooks.
 */
export default function WorldCamera({
  fov = 44,
  enableSubtleDrift = true,
  isMobile = false,
  reducedMotion = false,
  roadProgress = 0.068,
  mode = DEFAULT_CAMERA_MODE,
  introEnabled = true,
  vehicleTelemetryRef = null,
  destinationFocusRef = null,
}) {
  const cameraRef = useRef(null);
  const pointerOffset = useRef({ x: 0, y: 0 });
  const { size, invalidate } = useThree();

  const { initialFraming, stepCamera } = useCameraController({
    baseFov: fov,
    isMobile,
    roadProgress,
    reducedMotion: reducedMotion || !enableSubtleDrift,
    introEnabled,
  });

  // Ensure initial mount and reduced-motion mode changes render immediately under demand frameloop.
  // Rendering via invalidate() lets CarController update telemetry before WorldCamera solves the pose.
  useEffect(() => {
    invalidate();
  }, [mode, fov, isMobile, reducedMotion, size.width, size.height, invalidate]);

  useEffect(() => {
    if (!enableSubtleDrift || reducedMotion || isMobile) return undefined;

    const onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerOffset.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerOffset.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [enableSubtleDrift, reducedMotion, isMobile]);

  useFrame(({ clock }, delta) => {
    const cam = cameraRef.current;
    if (!cam) return;

    stepCamera(cam, {
      mode,
      tel: vehicleTelemetryRef?.current,
      pointer: pointerOffset.current,
      elapsedTime: clock.getElapsedTime(),
      delta,
      destinationFocus: destinationFocusRef?.current,
    });
  });

  const initialPositionTuple = useMemo(
    () => [initialFraming.basePos.x, initialFraming.basePos.y, initialFraming.basePos.z],
    [initialFraming]
  );

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault
      fov={fov}
      near={0.4}
      far={700}
      position={initialPositionTuple}
    />
  );
}

export { CAMERA_MODES, DEFAULT_CAMERA_MODE };
