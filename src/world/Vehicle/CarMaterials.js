import * as THREE from 'three';

/**
 * Creates reusable PBR automotive materials for the car body, glass, wheels, and lights.
 * Must be disposed when the Car component unmounts.
 */
export function createCarMaterials() {
  const paint = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#344050'),
    metalness: 0.72,
    roughness: 0.25,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    reflectivity: 0.92,
  });

  const trimDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#181c23'),
    metalness: 0.35,
    roughness: 0.58,
  });

  const wheelWell = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0c0e12'),
    metalness: 0.1,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });

  const glass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#131d2b'),
    metalness: 0.2,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: 0.88,
  });

  const chromeTrim = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b4bec9'),
    metalness: 0.88,
    roughness: 0.22,
  });

  const alloyRim = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#cfd6de'),
    metalness: 0.88,
    roughness: 0.22,
  });

  const tireRubber = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#16181c'),
    metalness: 0.04,
    roughness: 0.88,
  });

  const brakeDisc = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#777f88'),
    metalness: 0.84,
    roughness: 0.34,
  });

  const brakeCaliper = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#a66e46'),
    metalness: 0.65,
    roughness: 0.35,
  });

  const headlightEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fff7e8'),
    emissive: new THREE.Color('#ffeccf'),
    emissiveIntensity: 2.4,
    roughness: 0.2,
    metalness: 0.1,
  });

  const taillightEmissive = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#681217'),
    emissive: new THREE.Color('#ff262e'),
    emissiveIntensity: 1.45,
    roughness: 0.22,
    metalness: 0.12,
  });

  return {
    paint,
    trimDark,
    wheelWell,
    glass,
    chromeTrim,
    alloyRim,
    tireRubber,
    brakeDisc,
    brakeCaliper,
    headlightEmissive,
    taillightEmissive,
    dispose() {
      paint.dispose();
      trimDark.dispose();
      wheelWell.dispose();
      glass.dispose();
      chromeTrim.dispose();
      alloyRim.dispose();
      tireRubber.dispose();
      brakeDisc.dispose();
      brakeCaliper.dispose();
      headlightEmissive.dispose();
      taillightEmissive.dispose();
    },
  };
}
