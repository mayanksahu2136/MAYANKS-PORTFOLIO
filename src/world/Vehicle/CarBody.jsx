import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CAR_SPECS } from './carSpecs';

/**
 * Builds sculpted side-profile extruded geometries for a sleek GT fastback sedan.
 * Remember rotation math: Shape X maps to -Z after rotateY(+PI/2),
 * so Shape +X = vehicle nose (-Z) and Shape -X = vehicle rear (+Z).
 */
function createCarBodyGeometries() {
  // 1. Lower sculpted chassis profile with clean semi-circular wheel-arch cutouts
  const bodyShape = new THREE.Shape();
  const rArch = 0.415;
  const yFloor = CAR_SPECS.groundClearance;
  const fAxle = -CAR_SPECS.frontAxleZ; // +1.42 in Shape X
  const rAxle = -CAR_SPECS.rearAxleZ; // -1.42 in Shape X

  bodyShape.moveTo(-2.22, yFloor + 0.08);
  bodyShape.lineTo(rAxle - rArch, yFloor);
  bodyShape.absarc(rAxle, CAR_SPECS.wheelRadius, rArch, Math.PI + 0.36, -0.36, true);
  bodyShape.lineTo(fAxle - rArch, yFloor);
  bodyShape.absarc(fAxle, CAR_SPECS.wheelRadius, rArch, Math.PI + 0.36, -0.36, true);
  bodyShape.lineTo(2.26, yFloor + 0.03);
  bodyShape.quadraticCurveTo(2.34, 0.36, 2.28, 0.62);
  bodyShape.lineTo(2.04, 0.72);
  bodyShape.quadraticCurveTo(1.38, 0.86, 0.68, 0.90);
  bodyShape.lineTo(-1.05, 0.94);
  bodyShape.quadraticCurveTo(-1.82, 0.96, -2.22, 0.88);
  bodyShape.lineTo(-2.28, 0.56);
  bodyShape.lineTo(-2.22, yFloor + 0.08);

  const lowerBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.66,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.055,
    bevelSegments: 4,
    curveSegments: 22,
  });
  lowerBodyGeo.translate(0, 0, -0.83);
  lowerBodyGeo.rotateY(Math.PI / 2);
  lowerBodyGeo.computeVertexNormals();

  // 2. Sculpted tinted glass greenhouse (clearly visible front/rear windshields & side windows)
  const glassShape = new THREE.Shape();
  glassShape.moveTo(-1.68, 0.89);
  glassShape.lineTo(0.70, 0.88);
  glassShape.lineTo(0.16, 1.30);
  glassShape.quadraticCurveTo(-0.34, 1.36, -0.88, 1.28);
  glassShape.quadraticCurveTo(-1.36, 1.11, -1.68, 0.89);

  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: 1.30,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 20,
  });
  glassGeo.translate(0, 0, -0.65);
  glassGeo.rotateY(Math.PI / 2);
  glassGeo.computeVertexNormals();

  // 3. Painted metallic roof skin crowning the top of the glass greenhouse
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-0.96, 1.27);
  roofShape.quadraticCurveTo(-0.34, 1.375, 0.17, 1.305);
  roofShape.lineTo(0.14, 1.255);
  roofShape.quadraticCurveTo(-0.34, 1.32, -0.92, 1.23);
  roofShape.closePath();

  const roofGeo = new THREE.ExtrudeGeometry(roofShape, {
    depth: 1.18,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.025,
    bevelSegments: 3,
    curveSegments: 16,
  });
  roofGeo.translate(0, 0, -0.59);
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.computeVertexNormals();

  // 4. Painted A-pillar and C-pillar framing rails + B-pillars
  const aPillarGeo = new THREE.BoxGeometry(0.055, 0.045, 0.66);
  const cPillarGeo = new THREE.BoxGeometry(0.065, 0.05, 0.88);
  const bPillarGeo = new THREE.BoxGeometry(1.33, 0.34, 0.065);

  // 5. Wheel wells (open-ended so arch liners never occlude rims), flares, skirts, trim, mirrors & exhausts
  const wheelWellArchGeo = new THREE.CylinderGeometry(0.405, 0.405, 0.32, 20, 1, true, 0, Math.PI);
  wheelWellArchGeo.rotateZ(Math.PI / 2);

  const archLipGeo = new THREE.TorusGeometry(0.415, 0.022, 8, 22, Math.PI * 1.1);
  archLipGeo.rotateY(Math.PI / 2);

  const undertrayGeo = new THREE.BoxGeometry(1.44, 0.08, 4.15);
  const sideSkirtGeo = new THREE.BoxGeometry(0.09, 0.075, 2.02);
  const splitterGeo = new THREE.BoxGeometry(1.78, 0.055, 0.24);
  const grilleGeo = new THREE.BoxGeometry(1.12, 0.22, 0.08);
  const grilleBarGeo = new THREE.BoxGeometry(1.02, 0.016, 0.03);
  const rearDiffuserGeo = new THREE.BoxGeometry(1.52, 0.14, 0.16);
  const diffuserFinGeo = new THREE.BoxGeometry(0.022, 0.12, 0.18);
  const exhaustGeo = new THREE.CylinderGeometry(0.046, 0.048, 0.12, 14);
  exhaustGeo.rotateX(Math.PI / 2);
  const mirrorCapGeo = new THREE.BoxGeometry(0.16, 0.075, 0.11);
  const mirrorStalkGeo = new THREE.BoxGeometry(0.09, 0.03, 0.045);
  const spoilerLipGeo = new THREE.BoxGeometry(1.42, 0.032, 0.1);

  return {
    lowerBodyGeo,
    glassGeo,
    roofGeo,
    aPillarGeo,
    cPillarGeo,
    bPillarGeo,
    wheelWellArchGeo,
    archLipGeo,
    undertrayGeo,
    sideSkirtGeo,
    splitterGeo,
    grilleGeo,
    grilleBarGeo,
    rearDiffuserGeo,
    diffuserFinGeo,
    exhaustGeo,
    mirrorCapGeo,
    mirrorStalkGeo,
    spoilerLipGeo,
    dispose() {
      lowerBodyGeo.dispose();
      glassGeo.dispose();
      roofGeo.dispose();
      aPillarGeo.dispose();
      cPillarGeo.dispose();
      bPillarGeo.dispose();
      wheelWellArchGeo.dispose();
      archLipGeo.dispose();
      undertrayGeo.dispose();
      sideSkirtGeo.dispose();
      splitterGeo.dispose();
      grilleGeo.dispose();
      grilleBarGeo.dispose();
      rearDiffuserGeo.dispose();
      diffuserFinGeo.dispose();
      exhaustGeo.dispose();
      mirrorCapGeo.dispose();
      mirrorStalkGeo.dispose();
      spoilerLipGeo.dispose();
    },
  };
}

export default function CarBody({ materials }) {
  const geometries = useMemo(() => createCarBodyGeometries(), []);

  useEffect(() => () => geometries.dispose(), [geometries]);

  const wheelPositions = [
    [-0.78, CAR_SPECS.wheelRadius, CAR_SPECS.frontAxleZ],
    [0.78, CAR_SPECS.wheelRadius, CAR_SPECS.frontAxleZ],
    [-0.78, CAR_SPECS.wheelRadius, CAR_SPECS.rearAxleZ],
    [0.78, CAR_SPECS.wheelRadius, CAR_SPECS.rearAxleZ],
  ];

  const archLipPositions = [
    [-0.9, CAR_SPECS.wheelRadius, CAR_SPECS.frontAxleZ],
    [0.9, CAR_SPECS.wheelRadius, CAR_SPECS.frontAxleZ],
    [-0.9, CAR_SPECS.wheelRadius, CAR_SPECS.rearAxleZ],
    [0.9, CAR_SPECS.wheelRadius, CAR_SPECS.rearAxleZ],
  ];

  return (
    <group name="car-body">
      {/* Main metallic chassis & fastback body */}
      <mesh
        geometry={geometries.lowerBodyGeo}
        material={materials.paint}
        castShadow
        receiveShadow
      />

      {/* Tinted panoramic greenhouse: front windshield, side windows, rear glass */}
      <mesh
        geometry={geometries.glassGeo}
        material={materials.glass}
      />

      {/* Painted metallic roof panel & A/C structural pillars */}
      <mesh
        geometry={geometries.roofGeo}
        material={materials.paint}
        castShadow
        receiveShadow
      />
      {[-0.625, 0.625].map((xSide, idx) => (
        <group key={`pillars-${idx}`}>
          <mesh
            geometry={geometries.aPillarGeo}
            material={materials.paint}
            position={[xSide, 1.09, -0.43]}
            rotation={[-0.66, xSide > 0 ? -0.08 : 0.08, 0]}
          />
          <mesh
            geometry={geometries.cPillarGeo}
            material={materials.paint}
            position={[xSide, 1.09, 1.28]}
            rotation={[0.45, xSide > 0 ? 0.08 : -0.08, 0]}
          />
        </group>
      ))}

      {/* Gloss-dark B-pillars separating front and rear side glass */}
      <mesh
        geometry={geometries.bPillarGeo}
        material={materials.trimDark}
        position={[0, 1.07, 0.2]}
        rotation={[0.08, 0, 0]}
      />

      {/* Solid dark chassis undertray & wheel-well liners */}
      <mesh
        geometry={geometries.undertrayGeo}
        material={materials.wheelWell}
        position={[0, CAR_SPECS.groundClearance + 0.06, 0]}
        castShadow
      />

      {wheelPositions.map((pos, idx) => (
        <mesh
          key={`well-${idx}`}
          geometry={geometries.wheelWellArchGeo}
          material={materials.wheelWell}
          position={pos}
        />
      ))}

      {archLipPositions.map((pos, idx) => (
        <mesh
          key={`arch-${idx}`}
          geometry={geometries.archLipGeo}
          material={materials.trimDark}
          position={pos}
          rotation={[-0.15, 0, 0]}
        />
      ))}

      {/* Lower aerodynamic side skirts */}
      <mesh
        geometry={geometries.sideSkirtGeo}
        material={materials.trimDark}
        position={[-0.91, CAR_SPECS.groundClearance + 0.02, 0]}
      />
      <mesh
        geometry={geometries.sideSkirtGeo}
        material={materials.trimDark}
        position={[0.91, CAR_SPECS.groundClearance + 0.02, 0]}
      />

      {/* Front bumper splitter & grille */}
      <mesh
        geometry={geometries.splitterGeo}
        material={materials.trimDark}
        position={[0, CAR_SPECS.groundClearance + 0.01, -2.26]}
      />
      <mesh
        geometry={geometries.grilleGeo}
        material={materials.wheelWell}
        position={[0, 0.42, -2.30]}
      />
      {[-0.055, 0, 0.055].map((yOff, idx) => (
        <mesh
          key={`slat-${idx}`}
          geometry={geometries.grilleBarGeo}
          material={materials.chromeTrim}
          position={[0, 0.42 + yOff, -2.33]}
        />
      ))}

      {/* Aerodynamic wing mirrors */}
      <group position={[-0.89, 0.90, -0.56]}>
        <mesh geometry={geometries.mirrorStalkGeo} material={materials.trimDark} position={[0.04, -0.02, 0]} />
        <mesh geometry={geometries.mirrorCapGeo} material={materials.paint} position={[-0.04, 0, 0.02]} castShadow />
      </group>
      <group position={[0.89, 0.90, -0.56]}>
        <mesh geometry={geometries.mirrorStalkGeo} material={materials.trimDark} position={[-0.04, -0.02, 0]} />
        <mesh geometry={geometries.mirrorCapGeo} material={materials.paint} position={[0.04, 0, 0.02]} castShadow />
      </group>

      {/* Rear trunk ducktail lip, aerodynamic diffuser, and quad exhaust tips */}
      <mesh
        geometry={geometries.spoilerLipGeo}
        material={materials.trimDark}
        position={[0, 0.905, 2.18]}
        rotation={[-0.12, 0, 0]}
      />
      <mesh
        geometry={geometries.rearDiffuserGeo}
        material={materials.trimDark}
        position={[0, 0.25, 2.24]}
      />
      {[-0.36, -0.12, 0.12, 0.36].map((xFin, idx) => (
        <mesh
          key={`fin-${idx}`}
          geometry={geometries.diffuserFinGeo}
          material={materials.trimDark}
          position={[xFin, 0.23, 2.27]}
        />
      ))}
      {[-0.68, -0.55, 0.55, 0.68].map((xTip, idx) => (
        <mesh
          key={`exhaust-${idx}`}
          geometry={geometries.exhaustGeo}
          material={materials.chromeTrim}
          position={[xTip, 0.24, 2.29]}
        />
      ))}
    </group>
  );
}
