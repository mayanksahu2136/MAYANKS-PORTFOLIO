import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * Vehicle front LED headlights + beam illumination and dynamic rear taillights/brake lights.
 * Kept performance-conscious: uses emissive materials + at most 1 non-shadow spotlight on desktop.
 */
export default function CarLights({
  materials,
  brakeLightRef,
  enableRealLight = true,
}) {
  const spotTarget = useMemo(() => new THREE.Object3D(), []);
  const spotRef = useRef(null);

  const geometries = useMemo(() => {
    const headlightHousingGeo = new THREE.BoxGeometry(0.32, 0.075, 0.12);
    const drlStripGeo = new THREE.BoxGeometry(0.3, 0.028, 0.05);
    const rearHousingGeo = new THREE.BoxGeometry(1.56, 0.072, 0.08);
    const rearBladeGeo = new THREE.BoxGeometry(1.52, 0.036, 0.045);
    const highMountBrakeGeo = new THREE.BoxGeometry(0.42, 0.02, 0.04);

    return {
      headlightHousingGeo,
      drlStripGeo,
      rearHousingGeo,
      rearBladeGeo,
      highMountBrakeGeo,
      dispose() {
        headlightHousingGeo.dispose();
        drlStripGeo.dispose();
        rearHousingGeo.dispose();
        rearBladeGeo.dispose();
        highMountBrakeGeo.dispose();
      },
    };
  }, []);

  useEffect(() => {
    if (spotRef.current) {
      spotTarget.position.set(0, -0.25, -16);
      spotRef.current.target = spotTarget;
    }
  }, [spotTarget]);

  useEffect(() => () => geometries.dispose(), [geometries]);

  return (
    <group name="car-lights">
      {/* Headlight target mounted in car local forward space */}
      <primitive object={spotTarget} />

      {/* Left & Right Headlight Housings + Crisp LED Blades */}
      <group position={[-0.66, 0.61, -2.26]} rotation={[0.04, 0.16, -0.04]}>
        <mesh geometry={geometries.headlightHousingGeo} material={materials.trimDark} />
        <mesh
          geometry={geometries.drlStripGeo}
          material={materials.headlightEmissive}
          position={[0, 0, -0.045]}
        />
      </group>

      <group position={[0.66, 0.61, -2.26]} rotation={[0.04, -0.16, 0.04]}>
        <mesh geometry={geometries.headlightHousingGeo} material={materials.trimDark} />
        <mesh
          geometry={geometries.drlStripGeo}
          material={materials.headlightEmissive}
          position={[0, 0, -0.045]}
        />
      </group>

      {/* Single non-shadow road beam pool on desktop/tablet */}
      {enableRealLight && (
        <spotLight
          ref={spotRef}
          position={[0, 0.62, -2.32]}
          color="#ffeecf"
          intensity={3.5}
          distance={26}
          angle={0.48}
          penumbra={0.85}
          decay={1.6}
          castShadow={false}
        />
      )}

      {/* Full-width sculpted rear LED taillight bar + third brake lamp */}
      <group position={[0, 0.78, 2.26]}>
        <mesh geometry={geometries.rearHousingGeo} material={materials.trimDark} />
        <mesh
          geometry={geometries.rearBladeGeo}
          material={materials.taillightEmissive}
          position={[0, 0, 0.03]}
        />
      </group>

      <mesh
        geometry={geometries.highMountBrakeGeo}
        material={materials.taillightEmissive}
        position={[0, 1.13, 1.32]}
      />

      {enableRealLight && (
        <pointLight
          ref={brakeLightRef}
          position={[0, 0.74, 2.42]}
          color="#ff2930"
          intensity={0.35}
          distance={4.2}
          decay={2}
          castShadow={false}
        />
      )}
    </group>
  );
}
