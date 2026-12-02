import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { WORLD_BOUNDS, WORLD_PALETTE } from '../config/worldConfig';
import { getClosestRoadPoint, getTerrainHeight } from '../config/roadPath';
import { getTerrainDetailTexture } from '../utils/proceduralTextures';

export default function Terrain({ segX = 144, segZ = 160 }) {
  const detailTexture = useMemo(() => getTerrainDetailTexture(), []);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      WORLD_BOUNDS.terrainWidth,
      WORLD_BOUNDS.terrainDepth,
      segX,
      segZ
    );
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, WORLD_BOUNDS.terrainCenterZ);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const cGravel = new THREE.Color(WORLD_PALETTE.shoulderGravel);
    const cValley = new THREE.Color(WORLD_PALETTE.terrainValley);
    const cForest = new THREE.Color(WORLD_PALETTE.terrainForest);
    const cMeadow = new THREE.Color(WORLD_PALETTE.terrainMeadow);
    const cHighland = new THREE.Color(WORLD_PALETTE.terrainHighland);
    const cRock = new THREE.Color(WORLD_PALETTE.terrainRock);
    const workingColor = new THREE.Color();

    // First pass: apply blended road/hill heights
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);
    }

    geo.computeVertexNormals();
    const normals = geo.attributes.normal;

    // Second pass: natural vertex coloring by elevation, road proximity, and slope
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = normals.getY(i); // 1.0 = flat, smaller = steeper slope

      const { distance } = getClosestRoadPoint(x, z);
      const organicPatch =
        Math.sin(x * 0.08 + z * 0.06) * 0.5 +
        Math.cos(x * 0.045 - z * 0.075) * 0.5;

      // Base forest-meadow blend
      workingColor.copy(cValley).lerp(cForest, THREE.MathUtils.clamp(0.45 + organicPatch * 0.45, 0, 1));

      // Sunlit meadow tone in undulating clearings
      const meadowFactor = THREE.MathUtils.clamp((y - 1.2) * 0.14 + organicPatch * 0.25, 0, 0.72);
      workingColor.lerp(cMeadow, meadowFactor);

      // Highland warm olive on higher ridges
      if (y > 6.5) {
        const highFactor = THREE.MathUtils.clamp((y - 6.5) / 14, 0, 0.75);
        workingColor.lerp(cHighland, highFactor);
      }

      // Exposed slate-stone on steeper hillsides
      const slopeSteepness = THREE.MathUtils.clamp((0.92 - ny) * 3.8, 0, 0.85);
      if (slopeSteepness > 0.05) {
        workingColor.lerp(cRock, slopeSteepness);
      }

      // Earthy gravel blending near road corridor
      const shoulderLimit = WORLD_BOUNDS.roadWidth * 0.5 + 3.8;
      if (distance < shoulderLimit) {
        const shoulderMix = THREE.MathUtils.clamp(1 - (distance - 3.6) / 3.9, 0, 0.88);
        workingColor.lerp(cGravel, shoulderMix);
      }

      colors[i * 3] = workingColor.r;
      colors[i * 3 + 1] = workingColor.g;
      colors[i * 3 + 2] = workingColor.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [segX, segZ]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} receiveShadow name="world-terrain">
      <meshStandardMaterial
        vertexColors
        map={detailTexture}
        roughness={0.96}
        metalness={0.02}
      />
    </mesh>
  );
}
