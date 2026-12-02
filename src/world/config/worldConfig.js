export const WORLD_PALETTE = {
  // Restrained cinematic late-afternoon mountain forest palette
  skyZenith: '#3e586e',
  skyMid: '#688091',
  skyHorizon: '#b4c2c9',
  skyWarmGlow: '#eac08e',
  fogColor: '#9fb0b9',

  sunLight: '#ffddb0',
  hemisphereSky: '#bad3e6',
  hemisphereGround: '#3e4a35',
  fillLight: '#91aec7',

  roadAsphalt: '#282c34',
  roadEdge: '#3e403e',
  roadMarking: '#c9bc9f',
  shoulderGravel: '#5d5344',

  terrainValley: '#30402d',
  terrainForest: '#3a4c34',
  terrainMeadow: '#4d5b3d',
  terrainHighland: '#5c6045',
  terrainRock: '#535a5f',

  pineDark: '#263a2a',
  pineMid: '#314631',
  pineOlive: '#3e5236',
  pineSage: '#4b5e40',
  bark: '#423328',

  stone: '#5a6065',
  shrubBase: '#37482f',
  shrubTip: '#4d5c3b',
  grassBase: '#495738',
  grassTip: '#6f714c',

  mountainNear: '#364852',
  mountainMid: '#566974',
  mountainFar: '#7d8f99',
};

export const WORLD_BOUNDS = {
  terrainWidth: 320,
  terrainDepth: 340,
  terrainCenterZ: -70,
  roadWidth: 7.4,
  roadShoulderExtra: 2.8,
  roadBlendWidth: 16,
};

export function getWorldQualityPreset({ isMobile, isTablet, reducedMotion }) {
  if (isMobile) {
    return {
      dpr: [1, 1.25],
      terrainSegX: 84,
      terrainSegZ: 96,
      roadSegments: 110,
      treeCount: 175,
      rockCount: 42,
      grassClusterCount: 130,
      shrubCount: 45,
      shadowMapSize: 1024,
      shadowsEnabled: true,
      enableSubtleDrift: !reducedMotion,
      fov: 66,
    };
  }

  if (isTablet) {
    return {
      dpr: [1, 1.5],
      terrainSegX: 112,
      terrainSegZ: 128,
      roadSegments: 140,
      treeCount: 260,
      rockCount: 60,
      grassClusterCount: 220,
      shrubCount: 75,
      shadowMapSize: 1024,
      shadowsEnabled: true,
      enableSubtleDrift: !reducedMotion,
      fov: 48,
    };
  }

  return {
    dpr: [1, 1.75],
    terrainSegX: 144,
    terrainSegZ: 160,
    roadSegments: 180,
    treeCount: 380,
    rockCount: 85,
    grassClusterCount: 320,
    shrubCount: 110,
    shadowMapSize: 2048,
    shadowsEnabled: true,
    enableSubtleDrift: !reducedMotion,
    fov: 44,
  };
}
