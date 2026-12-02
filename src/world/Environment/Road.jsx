import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { WORLD_BOUNDS, WORLD_PALETTE } from '../config/worldConfig';
import { getRoadSampleAt } from '../config/roadPath';
import { getRoadAsphaltTexture } from '../utils/proceduralTextures';

/**
 * Builds two paired curve-aligned ribbons along ROAD_CURVE:
 * 1. Main weathered asphalt deck (with subtle road camber)
 * 2. Sloped earthen/gravel shoulders tucked cleanly into the graded terrain
 */
export default function Road({ segments = 180 }) {
  const asphaltTexture = useMemo(() => getRoadAsphaltTexture(), []);

  const { roadGeometry, shoulderGeometry } = useMemo(() => {
    const halfWidth = WORLD_BOUNDS.roadWidth * 0.5;
    const outerShoulderWidth = halfWidth + WORLD_BOUNDS.roadShoulderExtra;

    // Main road deck (3 cross-vertices per step for gentle crown camber: left, center, right)
    const roadPositions = [];
    const roadUvs = [];
    const roadIndices = [];

    // Gravel embankment shoulders (4 cross-vertices: outerLeft, innerLeft, innerRight, outerRight)
    const shPositions = [];
    const shIndices = [];

    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments;
      const { position, right } = getRoadSampleAt(t);

      // Left, crown-center (+0.035m), right
      const left = position.clone().addScaledVector(right, -halfWidth);
      const center = position.clone().add(new THREE.Vector3(0, 0.035, 0));
      const rightPt = position.clone().addScaledVector(right, halfWidth);

      roadPositions.push(left.x, left.y, left.z);
      roadPositions.push(center.x, center.y, center.z);
      roadPositions.push(rightPt.x, rightPt.y, rightPt.z);

      roadUvs.push(0, t, 0.5, t, 1, t);

      if (i < segments) {
        const base = i * 3;
        const next = (i + 1) * 3;
        // Left lane quad
        roadIndices.push(base, base + 1, next);
        roadIndices.push(base + 1, next + 1, next);
        // Right lane quad
        roadIndices.push(base + 1, base + 2, next + 1);
        roadIndices.push(base + 2, next + 2, next + 1);
      }

      // Shoulder skirts tuck -0.34m below deck edges to fuse cleanly with terrain
      const shOutL = position
        .clone()
        .addScaledVector(right, -outerShoulderWidth)
        .add(new THREE.Vector3(0, -0.34, 0));
      const shInL = left.clone().add(new THREE.Vector3(0, -0.02, 0));
      const shInR = rightPt.clone().add(new THREE.Vector3(0, -0.02, 0));
      const shOutR = position
        .clone()
        .addScaledVector(right, outerShoulderWidth)
        .add(new THREE.Vector3(0, -0.34, 0));

      shPositions.push(shOutL.x, shOutL.y, shOutL.z);
      shPositions.push(shInL.x, shInL.y, shInL.z);
      shPositions.push(shInR.x, shInR.y, shInR.z);
      shPositions.push(shOutR.x, shOutR.y, shOutR.z);

      if (i < segments) {
        const sBase = i * 4;
        const sNext = (i + 1) * 4;
        // Left shoulder strip
        shIndices.push(sBase, sBase + 1, sNext);
        shIndices.push(sBase + 1, sNext + 1, sNext);
        // Right shoulder strip
        shIndices.push(sBase + 2, sBase + 3, sNext + 2);
        shIndices.push(sBase + 3, sNext + 3, sNext + 2);
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadPositions, 3));
    rGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
    rGeo.setIndex(roadIndices);
    rGeo.computeVertexNormals();

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.Float32BufferAttribute(shPositions, 3));
    sGeo.setIndex(shIndices);
    sGeo.computeVertexNormals();

    return { roadGeometry: rGeo, shoulderGeometry: sGeo };
  }, [segments]);

  useEffect(() => () => {
    roadGeometry.dispose();
    shoulderGeometry.dispose();
  }, [roadGeometry, shoulderGeometry]);

  return (
    <group name="world-road">
      <mesh geometry={shoulderGeometry} receiveShadow>
        <meshStandardMaterial
          color={WORLD_PALETTE.shoulderGravel}
          roughness={0.96}
          metalness={0.02}
        />
      </mesh>

      <mesh geometry={roadGeometry} receiveShadow>
        <meshStandardMaterial
          map={asphaltTexture}
          roughness={0.86}
          metalness={0.05}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
    </group>
  );
}
