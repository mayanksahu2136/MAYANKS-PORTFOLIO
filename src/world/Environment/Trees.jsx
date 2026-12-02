import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WORLD_PALETTE } from '../config/worldConfig';
import {
  createSeededRandom,
  getClosestRoadPoint,
  getTerrainHeight,
} from '../config/roadPath';

/**
 * Merges indexed or non-indexed BufferGeometries preserving positions, normals, and vertex colors.
 */
function mergeGeometriesWithColors(parts) {
  let totalVerts = 0;
  const converted = parts.map((g) => (g.index ? g.toNonIndexed() : g));
  converted.forEach((g) => {
    totalVerts += g.attributes.position.count;
  });

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);

  let offset = 0;
  for (const g of converted) {
    g.computeVertexNormals();
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const col = g.attributes.color;

    positions.set(pos.array, offset * 3);
    normals.set(norm.array, offset * 3);
    if (col) {
      colors.set(col.array, offset * 3);
    } else {
      for (let i = 0; i < pos.count; i += 1) {
        colors[(offset + i) * 3] = 1;
        colors[(offset + i) * 3 + 1] = 1;
        colors[(offset + i) * 3 + 2] = 1;
      }
    }
    offset += pos.count;
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return merged;
}

/**
 * Builds an overlapping 5-tier organic alpine conifer canopy with scalloped bough edges
 * and soft natural shading so trees feel lush rather than stark geometric cones.
 */
function createConiferCanopyGeometry() {
  const tiers = [
    { radius: 2.35, height: 2.6, yOffset: 2.45, radialSegs: 11, seed: 11 },
    { radius: 2.02, height: 2.45, yOffset: 3.65, radialSegs: 11, seed: 23 },
    { radius: 1.68, height: 2.3, yOffset: 4.85, radialSegs: 10, seed: 37 },
    { radius: 1.3, height: 2.15, yOffset: 6.0, radialSegs: 9, seed: 53 },
    { radius: 0.88, height: 2.0, yOffset: 7.15, radialSegs: 8, seed: 71 },
  ];

  const parts = tiers.map((tier, idx) => {
    const geo = new THREE.ConeGeometry(tier.radius, tier.height, tier.radialSegs, 2, false);
    const nonIdx = geo.toNonIndexed();
    const pos = nonIdx.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const rng = createSeededRandom(tier.seed);

    const sectorScale = [];
    for (let s = 0; s < tier.radialSegs; s += 1) {
      sectorScale.push(0.84 + rng() * 0.34);
    }

    for (let i = 0; i < pos.count; i += 1) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const radialDist = Math.hypot(vx, vz);

      let nx = vx;
      let ny = vy;
      let nz = vz;

      if (radialDist > 0.05) {
        const angle = Math.atan2(vz, vx);
        const normAngle = ((angle + Math.PI) / (Math.PI * 2)) * tier.radialSegs;
        const sector = Math.floor(normAngle) % tier.radialSegs;
        const mod = sectorScale[sector];
        nx *= mod;
        nz *= mod;
        if (vy < 0) {
          ny -= 0.16 * (mod - 0.82);
        }
      }

      pos.setXYZ(i, nx, ny + tier.yOffset, nz);

      const heightRatio = THREE.MathUtils.clamp((vy + tier.height * 0.5) / tier.height, 0, 1);
      const tierLift = idx * 0.045;
      const shade = THREE.MathUtils.clamp(0.72 + heightRatio * 0.28 + tierLift, 0.65, 1.06);
      colors[i * 3] = shade;
      colors[i * 3 + 1] = shade;
      colors[i * 3 + 2] = shade;
    }

    nonIdx.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.dispose();
    return nonIdx;
  });

  const merged = mergeGeometriesWithColors(parts);
  parts.forEach((p) => p.dispose());
  return merged;
}

export default function Trees({ count = 380 }) {
  const trunkRef = useRef(null);
  const canopyRef = useRef(null);

  const { trunkGeometry, canopyGeometry, instances } = useMemo(() => {
    const tGeo = new THREE.CylinderGeometry(0.13, 0.27, 3.2, 6);
    tGeo.translate(0, 1.6, 0);

    const cGeo = createConiferCanopyGeometry();

    const rng = createSeededRandom(903417);
    const palette = [
      new THREE.Color(WORLD_PALETTE.pineDark),
      new THREE.Color(WORLD_PALETTE.pineMid),
      new THREE.Color(WORLD_PALETTE.pineOlive),
      new THREE.Color(WORLD_PALETTE.pineSage),
    ];

    const list = [];
    let attempts = 0;
    const maxAttempts = count * 14;

    while (list.length < count && attempts < maxAttempts) {
      attempts += 1;

      const x = (rng() - 0.5) * 265;
      const z = 76 - rng() * 265;

      // Keep foreground road entry & follow sightline clear
      if (z > 14 && Math.abs(x - 1.5) < 14) continue;

      const { distance: roadDist } = getClosestRoadPoint(x, z);
      if (roadDist < 8.6) continue;

      // Natural forest clusters interspersed with scenic clearings
      const groveDensity =
        Math.sin(x * 0.055 + z * 0.042) * 0.5 +
        Math.cos(x * 0.032 - z * 0.068) * 0.5;

      const keepThreshold = roadDist < 18 ? 0.36 : 0.68;
      if (groveDensity < -0.35 && rng() < keepThreshold) continue;

      // Keep midground S-curve sightline open on left clearing
      if (z > -20 && z < 14 && x > -22 && x < -6 && rng() < 0.78) continue;

      const groundY = getTerrainHeight(x, z);
      const scaleY = 0.58 + rng() * 0.92;
      const scaleXZ = scaleY * (0.76 + rng() * 0.38);

      const baseColor = palette[Math.floor(rng() * palette.length)].clone();
      baseColor.offsetHSL((rng() - 0.5) * 0.025, (rng() - 0.5) * 0.05, (rng() - 0.5) * 0.05);

      list.push({
        x,
        y: groundY - 0.18,
        z,
        scaleXZ,
        scaleY,
        rotY: rng() * Math.PI * 2,
        tiltX: (rng() - 0.5) * 0.05,
        tiltZ: (rng() - 0.5) * 0.05,
        color: baseColor,
      });
    }

    return { trunkGeometry: tGeo, canopyGeometry: cGeo, instances: list };
  }, [count]);

  useEffect(() => {
    const trunkMesh = trunkRef.current;
    const canopyMesh = canopyRef.current;
    if (!trunkMesh || !canopyMesh) return;

    const dummy = new THREE.Object3D();

    instances.forEach((item, idx) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.rotation.set(item.tiltX, item.rotY, item.tiltZ);
      dummy.scale.set(item.scaleXZ, item.scaleY, item.scaleXZ);
      dummy.updateMatrix();

      trunkMesh.setMatrixAt(idx, dummy.matrix);
      canopyMesh.setMatrixAt(idx, dummy.matrix);
      canopyMesh.setColorAt(idx, item.color);
    });

    trunkMesh.instanceMatrix.needsUpdate = true;
    canopyMesh.instanceMatrix.needsUpdate = true;
    if (canopyMesh.instanceColor) canopyMesh.instanceColor.needsUpdate = true;
  }, [instances]);

  useEffect(() => () => {
    trunkGeometry.dispose();
    canopyGeometry.dispose();
  }, [trunkGeometry, canopyGeometry]);

  return (
    <group name="world-trees">
      <instancedMesh
        ref={trunkRef}
        args={[trunkGeometry, undefined, instances.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color={WORLD_PALETTE.bark} roughness={0.96} metalness={0.02} />
      </instancedMesh>

      <instancedMesh
        ref={canopyRef}
        args={[canopyGeometry, undefined, instances.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#ffffff"
          vertexColors
          roughness={0.9}
          metalness={0.02}
        />
      </instancedMesh>
    </group>
  );
}
