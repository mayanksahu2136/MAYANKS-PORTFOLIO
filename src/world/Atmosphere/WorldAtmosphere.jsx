import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Environment, Lightformer } from '@react-three/drei';
import { WORLD_PALETTE } from '../config/worldConfig';

const SKY_VERTEX_SHADER = `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform vec3 uZenithColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uWarmGlowColor;
  uniform vec3 uSunDirection;
  varying vec3 vWorldDirection;

  void main() {
    vec3 dir = normalize(vWorldDirection);
    float elevation = clamp(dir.y, -0.1, 1.0);

    // Calm layered sky: misty horizon -> neutral silver-blue -> slate zenith
    vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.24, elevation));
    sky = mix(sky, uZenithColor, smoothstep(0.22, 0.78, elevation));

    // Restrained warm golden haze concentrated near the distant mountain pass
    float sunAlign = max(dot(dir, normalize(uSunDirection)), 0.0);
    float horizonBand = smoothstep(-0.04, 0.08, elevation) * (1.0 - smoothstep(0.08, 0.34, elevation));
    float broadGlow = pow(sunAlign, 6.0) * 0.45 * horizonBand;
    float softCore = pow(sunAlign, 22.0) * 0.26 * horizonBand;

    sky = mix(sky, uWarmGlowColor, clamp(broadGlow + softCore, 0.0, 0.72));

    gl_FragColor = vec4(sky, 1.0);
  }
`;

export default function WorldAtmosphere() {
  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uZenithColor: { value: new THREE.Color(WORLD_PALETTE.skyZenith) },
          uMidColor: { value: new THREE.Color(WORLD_PALETTE.skyMid) },
          uHorizonColor: { value: new THREE.Color(WORLD_PALETTE.skyHorizon) },
          uWarmGlowColor: { value: new THREE.Color(WORLD_PALETTE.skyWarmGlow) },
          uSunDirection: { value: new THREE.Vector3(-0.32, 0.11, -0.94).normalize() },
        },
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    []
  );

  useEffect(() => () => skyMaterial.dispose(), [skyMaterial]);

  return (
    <group name="world-atmosphere">
      <color attach="background" args={[WORLD_PALETTE.fogColor]} />
      <fogExp2 attach="fog" args={[WORLD_PALETTE.fogColor, 0.0046]} />

      {/* Zero-network procedural sky reflection map for car metallic clearcoat & automotive glass */}
      <Environment resolution={128} frames={1} environmentIntensity={0.85}>
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#b8d0e3"
          scale={[32, 14, 1]}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#ffe3b8"
          scale={[26, 7, 1]}
          position={[-8, 3, -18]}
        />
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#9eb6c9"
          scale={[26, 8, 1]}
          position={[8, 4, 18]}
          rotation={[0, Math.PI, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#56684c"
          scale={[32, 12, 1]}
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      <mesh scale={[560, 560, 560]} material={skyMaterial} frustumCulled={false}>
        <sphereGeometry args={[1, 32, 20]} />
      </mesh>
    </group>
  );
}
