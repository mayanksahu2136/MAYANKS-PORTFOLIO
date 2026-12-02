import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { WORLD_PALETTE } from '../config/worldConfig';

/**
 * Generates an organic sculpted mountain ridge range curving around the northern horizon
 * and flanking valley sides so wide screens never reveal an abrupt terrain cutoff.
 */
function createRidgeGeometry({
  radiusZ,
  radiusX,
  baseY,
  peakAmplitude,
  frequency,
  phase,
  passOffset = -8,
  passWidth = 34,
  segments = 110,
  thetaStart = -Math.PI * 0.96,
  thetaEnd = -Math.PI * 0.04,
  centerZ = 20,
}) {
  const positions = [];
  const indices = [];

  for (let i = 0; i <= segments; i += 1) {
    const u = i / segments;
    // Arc sweeps around horizon (north by default, configurable for 360-degree camera angles)
    const theta = THREE.MathUtils.lerp(thetaStart, thetaEnd, u);
    const x = Math.cos(theta) * radiusX;
    const z = Math.sin(theta) * radiusZ + centerZ;

    // Multi-harmonic jagged silhouette
    const ridgeNoise =
      Math.sin(u * frequency + phase) * 0.55 +
      Math.cos(u * frequency * 2.17 + phase * 1.4) * 0.3 +
      Math.sin(u * frequency * 4.3 + phase * 0.7) * 0.15;

    // Gentle valley pass opening aligned near road vanishing corridor
    const distFromPass = Math.abs(x - passOffset);
    const passDip = 1 - Math.exp(-(distFromPass * distFromPass) / (2 * passWidth * passWidth)) * 0.58;

    const topY = baseY + Math.max(4, (0.55 + ridgeNoise * 0.5) * peakAmplitude) * passDip;
    const bottomY = baseY - 22;

    // Bottom skirt vertex & top ridge crest vertex (plus slight depth taper)
    positions.push(x * 1.04, bottomY, z + 14);
    positions.push(x, topY, z);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function Mountains() {
  const layers = useMemo(() => {
    const nearRidge = createRidgeGeometry({
      radiusX: 250,
      radiusZ: 220,
      baseY: 2,
      peakAmplitude: 42,
      frequency: 11.5,
      phase: 0.4,
      passOffset: -6,
      passWidth: 38,
    });

    const midRidge = createRidgeGeometry({
      radiusX: 340,
      radiusZ: 285,
      baseY: 6,
      peakAmplitude: 64,
      frequency: 14.2,
      phase: 2.1,
      passOffset: -12,
      passWidth: 46,
    });

    const farRidge = createRidgeGeometry({
      radiusX: 440,
      radiusZ: 360,
      baseY: 12,
      peakAmplitude: 92,
      frequency: 17.5,
      phase: 4.3,
      passOffset: -18,
      passWidth: 55,
    });

    // Soft southern horizon foothills so Front camera looking south never meets a bare terrain cutoff
    const southNearRidge = createRidgeGeometry({
      radiusX: 255,
      radiusZ: 175,
      baseY: 2,
      peakAmplitude: 32,
      frequency: 10.2,
      phase: 1.7,
      passOffset: -2,
      passWidth: 42,
      segments: 72,
      thetaStart: Math.PI * 0.04,
      thetaEnd: Math.PI * 0.96,
      centerZ: -10,
    });

    const southFarRidge = createRidgeGeometry({
      radiusX: 360,
      radiusZ: 250,
      baseY: 8,
      peakAmplitude: 56,
      frequency: 13.8,
      phase: 3.9,
      passOffset: -4,
      passWidth: 54,
      segments: 72,
      thetaStart: Math.PI * 0.04,
      thetaEnd: Math.PI * 0.96,
      centerZ: -10,
    });

    return [
      { id: 'near', geo: nearRidge, color: WORLD_PALETTE.mountainNear },
      { id: 'mid', geo: midRidge, color: WORLD_PALETTE.mountainMid },
      { id: 'far', geo: farRidge, color: WORLD_PALETTE.mountainFar },
      { id: 'south-near', geo: southNearRidge, color: WORLD_PALETTE.mountainNear },
      { id: 'south-far', geo: southFarRidge, color: WORLD_PALETTE.mountainFar },
    ];
  }, []);

  useEffect(() => () => {
    layers.forEach((l) => l.geo.dispose());
  }, [layers]);

  return (
    <group name="world-mountains">
      {layers.map((layer) => (
        <mesh key={layer.id} geometry={layer.geo} receiveShadow={false}>
          <meshStandardMaterial
            color={layer.color}
            roughness={1}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
