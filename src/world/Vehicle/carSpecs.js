/**
 * Shared physical dimensions, coordinate conventions, and driving defaults
 * for the Phase 3.2 Grand Touring sports sedan.
 *
 * Local Coordinate System:
 *   - Forward : -Z (front nose at z = -2.32)
 *   - Rear    : +Z (rear bumper at z = +2.28)
 *   - Right   : +X
 *   - Left    : -X
 *   - Up      : +Y (y = 0 aligns directly with road tire contact surface)
 */
export const CAR_SPECS = {
  length: 4.6,
  width: 1.86,
  height: 1.33,
  wheelRadius: 0.345,
  wheelWidth: 0.24,
  wheelTrackHalf: 0.82,
  frontAxleZ: -1.42,
  rearAxleZ: 1.42,
  groundClearance: 0.16,
};

export const CAR_DRIVE_DEFAULTS = {
  initialProgress: 0.12,
  initialSpeed: 2.2,
  cruisingSpeed: 9.2,
  maxSpeed: 13.5,
  acceleration: 3.6,
  deceleration: 5.4,
  roadOffset: 0.0,
  maxSteerAngle: 0.42,
};
