import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { WORLD_PALETTE } from '../config/worldConfig';
import {
  createSeededRandom,
  getClosestRoadPoint,
  getTerrainHeight,
} from '../config/roadPath';

/**
 * Weathered mountain outcrop / roadside rock geometry with smooth organic contours.
 */
function createBoulderGeometry() {
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  const rng = createSeededRandom(55129);

  const vertexOffsets = new Map();
  for (let i = 0; i < pos.count; i += 1) {
    const key = `${pos.getX(i).toFixed(3)}_${pos.getY(i).toFixed(3)}_${pos.getZ(i).toFixed(3)}`;
    if (!vertexOffsets.has(key)) {
      vertexOffsets.set(key, 0.8 + rng() * 0.36);
    }
    const factor = vertexOffsets.get(key);
    const vy = pos.getY(i);
    pos.setXYZ(
      i,
      pos.getX(i) * factor,
      vy < 0 ? vy * 0.55 * factor : vy * 0.78 * factor,
      pos.getZ(i) * factor
    );
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Low organic shrub cluster made of overlapping soft faceted foliage mounds.
 */
function createShrubGeometry() {
  const lobes = [
    { x: 0, y: 0.38, z: 0, sx: 0.9, sy: 0.68, sz: 0.85 },
    { x: -0.45, y: 0.28, z: 0.22, sx: 0.62, sy: 0.52, sz: 0.6 },
    { x: 0.42, y: 0.25, z: -0.18, sx: 0.66, sy: 0.48, sz: 0.62 },
  ];

  const converted = lobes.map((l) => {
    const g = new THREE.IcosahedronGeometry(0.8, 1);
    g.scale(l.sx, l.sy, l.sz);
    g.translate(l.x, l.y, l.z);
    return g.index ? g.toNonIndexed() : g;
  });

  let total = 0;
  converted.forEach((g) => {
    total += g.attributes.position.count;
  });

  const positions = new Float32Array(total * 3);
  const normals = new Float32Array(total * 3);
  let offset = 0;

  for (const g of converted) {
    g.computeVertexNormals();
    positions.set(g.attributes.position.array, offset * 3);
    normals.set(g.attributes.normal.array, offset * 3);
    offset += g.attributes.position.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return merged;
}

/**
 * Low natural meadow grass tuft with softly splayed blades.
 */
function createGrassTuftGeometry() {
  const bladeCount = 4;
  const verts = [];
  const colors = [];

  for (let b = 0; b < bladeCount; b += 1) {
    const angle = (b / bladeCount) * Math.PI + 0.2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const halfW = 0.22;
    const h = 0.34;
    const splay = 0.16;

    const x0 = -halfW * cos;
    const z0 = -halfW * sin;
    const x1 = halfW * cos;
    const z1 = halfW * sin;

    verts.push(x0, 0, z0, x1, 0, z1, x1 * 0.45 + splay * sin, h, z1 * 0.45 - splay * cos);
    colors.push(0.75, 0.78, 0.72, 0.75, 0.78, 0.72, 1, 1, 0.94);

    verts.push(x0, 0, z0, x1 * 0.45 + splay * sin, h, z1 * 0.45 - splay * cos, x0 * 0.45 - splay * sin, h * 0.92, z0 * 0.45 + splay * cos);
    colors.push(0.75, 0.78, 0.72, 1, 1, 0.94, 1, 1, 0.94);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

export default function Vegetation({
  rockCount = 85,
  grassClusterCount = 320,
  shrubCount = 110,
}) {
  const rockRef = useRef(null);
  const shrubRef = useRef(null);
  const grassRef = useRef(null);

  const { rockGeometry, shrubGeometry, grassGeometry, rocks, shrubs, grasses } = useMemo(() => {
    const rGeo = createBoulderGeometry();
    const sGeo = createShrubGeometry();
    const gGeo = createGrassTuftGeometry();
    const rng = createSeededRandom(73219);

    const rockPalette = [
      new THREE.Color(WORLD_PALETTE.stone),
      new THREE.Color('#646a6e'),
      new THREE.Color('#4b5156'),
    ];
    const shrubPalette = [
      new THREE.Color(WORLD_PALETTE.shrubBase),
      new THREE.Color(WORLD_PALETTE.shrubTip),
      new THREE.Color(WORLD_PALETTE.pineOlive),
    ];
    const grassPalette = [
      new THREE.Color(WORLD_PALETTE.grassBase),
      new THREE.Color(WORLD_PALETTE.grassTip),
      new THREE.Color(WORLD_PALETTE.terrainMeadow),
    ];

    const rockList = [];
    let attempts = 0;
    while (rockList.length < rockCount && attempts < rockCount * 15) {
      attempts += 1;
      const x = (rng() - 0.5) * 185;
      const z = 68 - rng() * 230;
      const { distance } = getClosestRoadPoint(x, z);

      if (distance < 6.6 || distance > 40) continue;

      const y = getTerrainHeight(x, z);
      const sx = 0.5 + rng() * 1.15;
      const sy = 0.35 + rng() * 0.7;
      const sz = 0.5 + rng() * 1.1;

      const color = rockPalette[Math.floor(rng() * rockPalette.length)].clone();
      color.offsetHSL(0, 0, (rng() - 0.5) * 0.06);

      rockList.push({
        x,
        y: y - sy * 0.32,
        z,
        sx,
        sy,
        sz,
        rx: rng() * 0.3,
        ry: rng() * Math.PI * 2,
        rz: rng() * 0.3,
        color,
      });
    }

    const shrubList = [];
    attempts = 0;
    while (shrubList.length < shrubCount && attempts < shrubCount * 15) {
      attempts += 1;
      const x = (rng() - 0.5) * 195;
      const z = 72 - rng() * 235;
      const { distance } = getClosestRoadPoint(x, z);

      if (distance < 6.4 || distance > 48) continue;

      const y = getTerrainHeight(x, z);
      const s = 0.65 + rng() * 0.85;
      const color = shrubPalette[Math.floor(rng() * shrubPalette.length)].clone();
      color.offsetHSL((rng() - 0.5) * 0.02, 0, (rng() - 0.5) * 0.05);

      shrubList.push({
        x,
        y: y - 0.14,
        z,
        sx: s * (0.9 + rng() * 0.4),
        sy: s * (0.75 + rng() * 0.4),
        ry: rng() * Math.PI * 2,
        color,
      });
    }

    const grassList = [];
    attempts = 0;
    while (grassList.length < grassClusterCount && attempts < grassClusterCount * 16) {
      attempts += 1;
      const x = (rng() - 0.5) * 140;
      const z = 46 - rng() * 180;
      const { distance } = getClosestRoadPoint(x, z);

      if (distance < 5.3 || distance > 30) continue;

      const y = getTerrainHeight(x, z);
      const s = 0.55 + rng() * 0.7;
      const color = grassPalette[Math.floor(rng() * grassPalette.length)].clone();
      color.offsetHSL((rng() - 0.5) * 0.02, 0, (rng() - 0.5) * 0.05);

      grassList.push({
        x,
        y: y - 0.05,
        z,
        sx: s * (0.9 + rng() * 0.4),
        sy: s * (0.7 + rng() * 0.5),
        ry: rng() * Math.PI * 2,
        color,
      });
    }

    return {
      rockGeometry: rGeo,
      shrubGeometry: sGeo,
      grassGeometry: gGeo,
      rocks: rockList,
      shrubs: shrubList,
      grasses: grassList,
    };
  }, [rockCount, grassClusterCount, shrubCount]);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (rockRef.current) {
      rocks.forEach((r, idx) => {
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(r.rx, r.ry, r.rz);
        dummy.scale.set(r.sx, r.sy, r.sz);
        dummy.updateMatrix();
        rockRef.current.setMatrixAt(idx, dummy.matrix);
        rockRef.current.setColorAt(idx, r.color);
      });
      rockRef.current.instanceMatrix.needsUpdate = true;
      if (rockRef.current.instanceColor) rockRef.current.instanceColor.needsUpdate = true;
    }

    if (shrubRef.current) {
      shrubs.forEach((s, idx) => {
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, s.ry, 0);
        dummy.scale.set(s.sx, s.sy, s.sx);
        dummy.updateMatrix();
        shrubRef.current.setMatrixAt(idx, dummy.matrix);
        shrubRef.current.setColorAt(idx, s.color);
      });
      shrubRef.current.instanceMatrix.needsUpdate = true;
      if (shrubRef.current.instanceColor) shrubRef.current.instanceColor.needsUpdate = true;
    }

    if (grassRef.current) {
      grasses.forEach((g, idx) => {
        dummy.position.set(g.x, g.y, g.z);
        dummy.rotation.set(0, g.ry, 0);
        dummy.scale.set(g.sx, g.sy, g.sx);
        dummy.updateMatrix();
        grassRef.current.setMatrixAt(idx, dummy.matrix);
        grassRef.current.setColorAt(idx, g.color);
      });
      grassRef.current.instanceMatrix.needsUpdate = true;
      if (grassRef.current.instanceColor) grassRef.current.instanceColor.needsUpdate = true;
    }
  }, [rocks, shrubs, grasses]);

  useEffect(() => () => {
    rockGeometry.dispose();
    shrubGeometry.dispose();
    grassGeometry.dispose();
  }, [rockGeometry, shrubGeometry, grassGeometry]);

  return (
    <group name="world-vegetation">
      <instancedMesh
        ref={rockRef}
        args={[rockGeometry, undefined, rocks.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.94} metalness={0.04} />
      </instancedMesh>

      <instancedMesh
        ref={shrubRef}
        args={[shrubGeometry, undefined, shrubs.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial color="#ffffff" roughness={0.92} metalness={0.02} />
      </instancedMesh>

      <instancedMesh
        ref={grassRef}
        args={[grassGeometry, undefined, grasses.length]}
        receiveShadow
        frustumCulled={false}
      >
        <meshStandardMaterial
          color="#ffffff"
          vertexColors
          roughness={0.94}
          metalness={0.01}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}
