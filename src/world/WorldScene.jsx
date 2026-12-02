import React, { memo, useRef } from 'react';
import * as THREE from 'three';
import WorldCamera, { DEFAULT_CAMERA_MODE } from './Camera/WorldCamera';
import WorldAtmosphere from './Atmosphere/WorldAtmosphere';
import WorldLighting from './Lighting/WorldLighting';
import Terrain from './Environment/Terrain';
import Road from './Environment/Road';
import Trees from './Environment/Trees';
import Vegetation from './Environment/Vegetation';
import Mountains from './Environment/Mountains';
import CarController from './Vehicle/CarController';

const StaticWorldEnvironment = memo(function StaticWorldEnvironment({ quality }) {
  return (
    <>
      <WorldAtmosphere />
      <WorldLighting
        shadowMapSize={quality.shadowMapSize}
        shadowsEnabled={quality.shadowsEnabled}
      />

      <group name="world-environment">
        <Terrain segX={quality.terrainSegX} segZ={quality.terrainSegZ} />
        <Road segments={quality.roadSegments} />
        <Trees count={quality.treeCount} />
        <Vegetation
          rockCount={quality.rockCount}
          grassClusterCount={quality.grassClusterCount}
          shrubCount={quality.shrubCount}
        />
        <Mountains />
      </group>
    </>
  );
});

export default function WorldScene({
  quality,
  isMobile,
  reducedMotion = false,
  cameraMode = DEFAULT_CAMERA_MODE,
  destinationFocusRef = null,
}) {
  const vehicleTelemetryRef = useRef({
    ready: false,
    progress: 0.12,
    phase: 'cruise_entry',
    speed: 0,
    position: new THREE.Vector3(),
    tangent: new THREE.Vector3(0, 0, -1),
    right: new THREE.Vector3(1, 0, 0),
  });

  return (
    <>
      <CarController
        vehicleTelemetryRef={vehicleTelemetryRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      <WorldCamera
        fov={quality.fov}
        enableSubtleDrift={quality.enableSubtleDrift}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        mode={cameraMode}
        vehicleTelemetryRef={vehicleTelemetryRef}
        destinationFocusRef={destinationFocusRef}
      />

      <StaticWorldEnvironment quality={quality} />
    </>
  );
}
