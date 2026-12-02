/**
 * Zero-dependency camera mode metadata safe to import from non-WebGL UI components
 * without eagerly bundling Three.js into the initial critical chunk.
 */
export const CAMERA_MODES = {
  FOLLOW: 'follow',
  WIDE: 'wide',
  REAR_CHASE: 'rear_chase',
  SIDE: 'side',
  FRONT: 'front',
};

export const DEFAULT_CAMERA_MODE = CAMERA_MODES.FOLLOW;

export const CAMERA_MODE_OPTIONS = [
  {
    id: CAMERA_MODES.FOLLOW,
    label: 'Follow',
    description: 'Cinematic three-quarter road tracking',
  },
  {
    id: CAMERA_MODES.WIDE,
    label: 'Wide',
    description: 'Elevated mountain valley establishing view',
  },
  {
    id: CAMERA_MODES.REAR_CHASE,
    label: 'Chase',
    description: 'Low rear driver chase perspective',
  },
  {
    id: CAMERA_MODES.SIDE,
    label: 'Side',
    description: 'Rolling lateral profile tracking shot',
  },
  {
    id: CAMERA_MODES.FRONT,
    label: 'Front',
    description: 'Lead camera looking back into headlights',
  },
];

export const CAMERA_TRANSITION_PROFILES = {
  intro: {
    durationSeconds: 2.45,
    posDamp: 3.3,
    lookDamp: 3.9,
    fovDamp: 3.0,
  },
  modeSwitch: {
    durationSeconds: 1.35,
    posDamp: 4.5,
    lookDamp: 5.4,
    fovDamp: 4.0,
  },
  steady: {
    posDamp: 4.2,
    lookDamp: 5.0,
    fovDamp: 3.5,
  },
  reset: {
    posDamp: 2.2,
    lookDamp: 2.6,
    fovDamp: 3.0,
  },
};
