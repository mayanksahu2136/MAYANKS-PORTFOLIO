import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CAR_SPECS } from './carSpecs';

/**
 * Builds a single reusable wheel assembly oriented along local X axis,
 * with a sculpted rounded rubber sidewall, machined 10-spoke alloy rim,
 * center lug hub, and static brake rotor/caliper inside the knuckle.
 */
function createWheelGeometries() {
  const R = CAR_SPECS.wheelRadius;
  const W = CAR_SPECS.wheelWidth;
  const halfW = W * 0.5;
  const rimR = R * 0.68;

  // Lathe profile in (radius, widthY) rotated onto local X axle
  const tirePts = [
    new THREE.Vector2(rimR * 0.96, -halfW * 0.9),
    new THREE.Vector2(R * 0.94, -halfW),
    new THREE.Vector2(R, -halfW * 0.78),
    new THREE.Vector2(R, halfW * 0.78),
    new THREE.Vector2(R * 0.94, halfW),
    new THREE.Vector2(rimR * 0.96, halfW * 0.9),
  ];
  const tireGeo = new THREE.LatheGeometry(tirePts, 28);
  tireGeo.rotateZ(Math.PI / 2);

  // Outer alloy rim barrel + inner recessed drum
  const rimBarrelGeo = new THREE.CylinderGeometry(rimR, rimR, W * 0.84, 24, 1, true);
  rimBarrelGeo.rotateZ(Math.PI / 2);

  const rimLipGeo = new THREE.TorusGeometry(rimR * 0.97, 0.016, 10, 28);
  rimLipGeo.rotateY(Math.PI / 2);

  const spokeGeo = new THREE.BoxGeometry(0.02, rimR * 0.84, 0.032);
  const hubGeo = new THREE.CylinderGeometry(0.072, 0.078, 0.055, 16);
  hubGeo.rotateZ(Math.PI / 2);

  const rotorGeo = new THREE.CylinderGeometry(rimR * 0.74, rimR * 0.74, 0.026, 20);
  rotorGeo.rotateZ(Math.PI / 2);

  const caliperGeo = new THREE.BoxGeometry(0.068, 0.14, 0.088);

  return {
    tireGeo,
    rimBarrelGeo,
    rimLipGeo,
    spokeGeo,
    hubGeo,
    rotorGeo,
    caliperGeo,
    dispose() {
      tireGeo.dispose();
      rimBarrelGeo.dispose();
      rimLipGeo.dispose();
      spokeGeo.dispose();
      hubGeo.dispose();
      rotorGeo.dispose();
      caliperGeo.dispose();
    },
  };
}

const SPOKE_ANGLES = Array.from({ length: 10 }, (_, idx) => {
  const pairIdx = Math.floor(idx / 2);
  const side = idx % 2 === 0 ? -0.14 : 0.14;
  return (pairIdx / 5) * Math.PI * 2 + side;
});

function SingleWheel({ isRightSide, geometries, materials, spinRef }) {
  const outerSign = isRightSide ? 1 : -1;
  const rimOffset = outerSign * (CAR_SPECS.wheelWidth * 0.34);
  const rimLipOffset = outerSign * (CAR_SPECS.wheelWidth * 0.42);
  const rotorOffset = -outerSign * 0.03;

  return (
    <group>
      {/* Non-spinning brake rotor & caliper mounted to suspension knuckle */}
      <mesh
        geometry={geometries.rotorGeo}
        material={materials.brakeDisc}
        position={[rotorOffset, 0, 0]}
      />
      <mesh
        geometry={geometries.caliperGeo}
        material={materials.brakeCaliper}
        position={[rotorOffset + outerSign * 0.01, 0.05, 0.11]}
      />

      {/* Spinning tire, rim barrel, and 10 alloy spokes */}
      <group ref={spinRef}>
        <mesh
          geometry={geometries.tireGeo}
          material={materials.tireRubber}
          castShadow
          receiveShadow
        />
        <mesh geometry={geometries.rimBarrelGeo} material={materials.trimDark} />
        <mesh
          geometry={geometries.rimLipGeo}
          material={materials.alloyRim}
          position={[rimLipOffset, 0, 0]}
        />
        <mesh
          geometry={geometries.hubGeo}
          material={materials.chromeTrim}
          position={[rimOffset, 0, 0]}
        />

        {SPOKE_ANGLES.map((angle, idx) => {
          const rCenter = CAR_SPECS.wheelRadius * 0.34;
          const y = Math.cos(angle) * rCenter;
          const z = Math.sin(angle) * rCenter;
          return (
            <mesh
              key={idx}
              geometry={geometries.spokeGeo}
              material={materials.alloyRim}
              position={[rimOffset, y, z]}
              rotation={[angle, 0, 0]}
            />
          );
        })}
      </group>
    </group>
  );
}

export default function CarWheels({ materials, wheelRefs }) {
  const geometries = useMemo(() => createWheelGeometries(), []);

  useEffect(() => () => geometries.dispose(), [geometries]);

  const yHub = CAR_SPECS.wheelRadius;
  const xTrack = CAR_SPECS.wheelTrackHalf;
  const zFront = CAR_SPECS.frontAxleZ;
  const zRear = CAR_SPECS.rearAxleZ;

  return (
    <group name="car-wheels">
      {/* Front Left (steerable) */}
      <group ref={wheelRefs.frontLeftSteer} position={[-xTrack, yHub, zFront]}>
        <SingleWheel
          isRightSide={false}
          geometries={geometries}
          materials={materials}
          spinRef={wheelRefs.frontLeftSpin}
        />
      </group>

      {/* Front Right (steerable) */}
      <group ref={wheelRefs.frontRightSteer} position={[xTrack, yHub, zFront]}>
        <SingleWheel
          isRightSide
          geometries={geometries}
          materials={materials}
          spinRef={wheelRefs.frontRightSpin}
        />
      </group>

      {/* Rear Left */}
      <group position={[-xTrack, yHub, zRear]}>
        <SingleWheel
          isRightSide={false}
          geometries={geometries}
          materials={materials}
          spinRef={wheelRefs.rearLeftSpin}
        />
      </group>

      {/* Rear Right */}
      <group position={[xTrack, yHub, zRear]}>
        <SingleWheel
          isRightSide
          geometries={geometries}
          materials={materials}
          spinRef={wheelRefs.rearRightSpin}
        />
      </group>
    </group>
  );
}
