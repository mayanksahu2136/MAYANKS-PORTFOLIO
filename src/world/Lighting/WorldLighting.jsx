import React, { useEffect, useRef } from 'react';
import { WORLD_PALETTE } from '../config/worldConfig';

export default function WorldLighting({ shadowMapSize = 2048, shadowsEnabled = true }) {
  const keyLightRef = useRef(null);

  useEffect(() => {
    const light = keyLightRef.current;
    if (light?.target) {
      light.target.position.set(0, 2, -28);
      light.target.updateMatrixWorld();
    }
  }, []);

  return (
    <group name="world-lighting">
      {/* Soft ambient uplift keeping forest foliage and valley readable */}
      <ambientLight intensity={0.46} color="#aec0cf" />

      {/* Natural cool-sky / earthy-ground atmospheric fill */}
      <hemisphereLight
        args={[WORLD_PALETTE.hemisphereSky, WORLD_PALETTE.hemisphereGround, 1.25]}
      />

      {/* Warm late-afternoon key directional sun casting gentle diagonal shadows across the bend */}
      <directionalLight
        ref={keyLightRef}
        position={[-52, 46, -34]}
        intensity={2.2}
        color={WORLD_PALETTE.sunLight}
        castShadow={shadowsEnabled}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-near={10}
        shadow-camera-far={280}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />

      {/* Cool opposite atmospheric bounce for sunlit/shadow contrast */}
      <directionalLight
        position={[72, 34, 62]}
        intensity={0.78}
        color={WORLD_PALETTE.fillLight}
      />
    </group>
  );
}
