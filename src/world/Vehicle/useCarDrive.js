import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ROAD_LENGTH, sampleRoadInto } from '../config/roadPath';
import { CAR_DRIVE_DEFAULTS, CAR_SPECS } from './carSpecs';

/**
 * Automated spline-driving state machine & suspension physics feel hook.
 * All per-frame updates mutate internal refs (zero React re-renders per frame)
 * and rely exclusively on ROAD_CURVE / sampleRoadInto as the single source of truth.
 */
export function useCarDrive(userConfig = {}) {
  const config = useMemo(
    () => ({
      ...CAR_DRIVE_DEFAULTS,
      wheelRadius: CAR_SPECS.wheelRadius,
      ...userConfig,
    }),
    [
      userConfig.initialProgress,
      userConfig.initialSpeed,
      userConfig.cruisingSpeed,
      userConfig.maxSpeed,
      userConfig.acceleration,
      userConfig.deceleration,
      userConfig.roadOffset,
      userConfig.maxSteerAngle,
    ]
  );

  const stateRef = useRef({
    progress: config.initialProgress,
    speed: config.initialSpeed,
    distanceTravelled: 0,
    wheelRotation: 0,
    steerAngle: 0,
    pitch: 0,
    roll: 0,
    heave: 0,
    brakeIntensity: 0,
    phase: 'cruise_entry', // cruise_entry | corner_ease | hill_climb | stopping | stopped | horizon_exit | resetting
    pauseTimer: 0,
    resetTimer: 0,
    lastCamProgress: Math.max(0.03, config.initialProgress - 0.052),
  });

  const scratch = useMemo(
    () => ({
      currSample: {
        t: 0,
        position: new THREE.Vector3(),
        tangent: new THREE.Vector3(),
        right: new THREE.Vector3(),
        up: new THREE.Vector3(),
      },
      aheadSample: {
        t: 0,
        position: new THREE.Vector3(),
        tangent: new THREE.Vector3(),
        right: new THREE.Vector3(),
        up: new THREE.Vector3(),
      },
      behindSample: {
        t: 0,
        position: new THREE.Vector3(),
        tangent: new THREE.Vector3(),
        right: new THREE.Vector3(),
        up: new THREE.Vector3(),
      },
      tangentDelta: new THREE.Vector3(),
    }),
    []
  );

  const stepDrive = (deltaSeconds, reducedMotion = false) => {
    const s = stateRef.current;

    if (reducedMotion) {
      s.progress = 0.145;
      s.speed = 0;
      s.steerAngle = 0.08;
      s.pitch = 0;
      s.roll = 0;
      s.heave = 0;
      s.brakeIntensity = 0.35;
      s.phase = 'stopped';
      return s;
    }

    const dt = Math.min(Math.max(deltaSeconds, 0), 0.05);
    const prevSpeed = s.speed;

    let targetSpeed = config.cruisingSpeed;
    let activeAccelRate = config.acceleration;
    let isBraking = false;

    // 1. Automated cinematic sequence across ROAD_CURVE
    switch (s.phase) {
      case 'cruise_entry': {
        targetSpeed = config.cruisingSpeed;
        if (s.progress >= 0.33) s.phase = 'corner_ease';
        break;
      }
      case 'corner_ease': {
        targetSpeed = config.cruisingSpeed * 0.58;
        isBraking = s.speed > targetSpeed + 0.35;
        activeAccelRate = config.deceleration * 0.72;
        if (s.progress >= 0.43) s.phase = 'hill_climb';
        break;
      }
      case 'hill_climb': {
        targetSpeed = Math.min(config.maxSpeed, config.cruisingSpeed * 1.15);
        if (s.progress >= 0.65) s.phase = 'stopping';
        break;
      }
      case 'stopping': {
        targetSpeed = 0;
        isBraking = true;
        activeAccelRate = config.deceleration;
        if (s.speed <= 0.08 || s.progress >= 0.74) {
          s.speed = 0;
          s.pauseTimer = 0;
          s.phase = 'stopped';
        }
        break;
      }
      case 'stopped': {
        targetSpeed = 0;
        isBraking = true;
        s.pauseTimer += dt;
        if (s.pauseTimer >= 2.1) {
          s.phase = 'horizon_exit';
        }
        break;
      }
      case 'horizon_exit': {
        targetSpeed = Math.min(config.maxSpeed, config.cruisingSpeed * 1.22);
        if (s.progress >= 0.965) {
          s.phase = 'resetting';
          s.resetTimer = 0;
          s.progress = 0.035;
          s.speed = config.initialSpeed * 1.6;
        }
        break;
      }
      case 'resetting': {
        targetSpeed = config.cruisingSpeed;
        s.resetTimer += dt;
        if (s.resetTimer >= 2.2 && s.progress >= config.initialProgress) {
          s.phase = 'cruise_entry';
        }
        break;
      }
      default:
        s.phase = 'cruise_entry';
    }

    // 2. Smooth speed integration
    if (s.phase !== 'stopped') {
      const rate = targetSpeed >= s.speed ? config.acceleration : activeAccelRate;
      const diff = targetSpeed - s.speed;
      const maxDelta = rate * dt;
      s.speed += Math.abs(diff) <= maxDelta ? diff : Math.sign(diff) * maxDelta;
    }

    // 3. Travel distance & exact road progress update
    const distanceDelta = s.speed * dt;
    s.distanceTravelled += distanceDelta;
    s.progress = THREE.MathUtils.clamp(s.progress + distanceDelta / ROAD_LENGTH, 0, 1);

    // 4. Physical wheel rotation angle strictly coupled to distance travelled
    s.wheelRotation = -s.distanceTravelled / config.wheelRadius;

    // 5. Road curvature calculation for steering & lateral roll
    sampleRoadInto(s.progress, scratch.currSample);
    const lookDeltaT = 4.6 / ROAD_LENGTH;
    const backDeltaT = 1.6 / ROAD_LENGTH;
    sampleRoadInto(Math.min(1, s.progress + lookDeltaT), scratch.aheadSample);
    sampleRoadInto(Math.max(0, s.progress - backDeltaT), scratch.behindSample);

    scratch.tangentDelta.subVectors(scratch.aheadSample.tangent, scratch.behindSample.tangent);
    // Negative dot with right -> turning LEFT -> positive steer around +Y
    const lateralTurn = scratch.tangentDelta.dot(scratch.currSample.right);
    const desiredSteer = THREE.MathUtils.clamp(
      -lateralTurn * 2.25,
      -config.maxSteerAngle,
      config.maxSteerAngle
    );
    const steerLerp = 1 - Math.exp(-8.5 * dt);
    s.steerAngle = THREE.MathUtils.lerp(s.steerAngle, desiredSteer, steerLerp);

    // 6. Subtle suspension pitch (acceleration squat / braking dive) and roll
    const accel = dt > 0.0001 ? (s.speed - prevSpeed) / dt : 0;
    const desiredPitch = THREE.MathUtils.clamp(accel * 0.0052, -0.026, 0.02);
    const desiredRoll = THREE.MathUtils.clamp(
      -(s.speed / config.cruisingSpeed) * s.steerAngle * 0.068,
      -0.028,
      0.028
    );
    const desiredHeave =
      Math.sin(s.distanceTravelled * 1.4) * 0.005 * THREE.MathUtils.clamp(s.speed / 8, 0, 1) -
      Math.abs(s.pitch) * 0.12;

    const suspLerp = 1 - Math.exp(-7.5 * dt);
    s.pitch = THREE.MathUtils.lerp(s.pitch, desiredPitch, suspLerp);
    s.roll = THREE.MathUtils.lerp(s.roll, desiredRoll, suspLerp);
    s.heave = THREE.MathUtils.lerp(s.heave, desiredHeave, suspLerp);

    // 7. Smooth brake intensity response
    const targetBrake =
      s.phase === 'stopped'
        ? s.pauseTimer < 1.3
          ? 0.85
          : 0.25
        : isBraking
          ? 1.0
          : 0.0;
    const brakeLerp = 1 - Math.exp(-9.0 * dt);
    s.brakeIntensity = THREE.MathUtils.lerp(s.brakeIntensity, targetBrake, brakeLerp);

    return s;
  };

  return {
    config,
    stateRef,
    stepDrive,
  };
}
