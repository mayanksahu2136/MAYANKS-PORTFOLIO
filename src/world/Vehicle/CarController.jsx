import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import Car from './Car';
import { useCarDrive } from './useCarDrive';
import { getRoadDeckSurfaceOffset, sampleRoadInto } from '../config/roadPath';

/**
 * Connects the modular Car assembly to ROAD_CURVE and shared vehicleTelemetryRef.
 * Drives position, tangent-aligned orientation, 4-wheel rolling & front steering,
 * suspension pitch/roll/heave, and brake lamp response at 60fps.
 */
export default function CarController({
  vehicleTelemetryRef,
  reducedMotion = false,
  isMobile = false,
  driveConfig,
}) {
  const carRef = useRef(null);
  const { config, stepDrive } = useCarDrive(driveConfig);

  const scratch = useMemo(
    () => ({
      sample: {
        t: 0,
        position: new THREE.Vector3(),
        tangent: new THREE.Vector3(),
        right: new THREE.Vector3(),
        up: new THREE.Vector3(),
      },
      negTangent: new THREE.Vector3(),
      basisMatrix: new THREE.Matrix4(),
    }),
    []
  );

  useFrame((_, delta) => {
    const car = carRef.current;
    if (!car?.root?.current) return;

    const drive = stepDrive(delta, reducedMotion);
    const sample = sampleRoadInto(drive.progress, scratch.sample);

    // Seat car squarely on top of graded road deck surface
    const surfaceOffset = getRoadDeckSurfaceOffset(config.roadOffset);
    const root = car.root.current;
    root.position.copy(sample.position);
    root.position.addScaledVector(sample.right, config.roadOffset);
    root.position.y += surfaceOffset;

    // Right-handed basis aligning local -Z with forward road tangent, +X right, +Y road up
    scratch.negTangent.copy(sample.tangent).negate();
    scratch.basisMatrix.makeBasis(sample.right, sample.up, scratch.negTangent);
    root.quaternion.setFromRotationMatrix(scratch.basisMatrix);

    // Wheel spin (distanceTravelled / wheelRadius) and curvature steering
    const { wheels } = car;
    if (wheels.frontLeftSpin.current) wheels.frontLeftSpin.current.rotation.x = drive.wheelRotation;
    if (wheels.frontRightSpin.current) wheels.frontRightSpin.current.rotation.x = drive.wheelRotation;
    if (wheels.rearLeftSpin.current) wheels.rearLeftSpin.current.rotation.x = drive.wheelRotation;
    if (wheels.rearRightSpin.current) wheels.rearRightSpin.current.rotation.x = drive.wheelRotation;

    if (wheels.frontLeftSteer.current) wheels.frontLeftSteer.current.rotation.y = drive.steerAngle;
    if (wheels.frontRightSteer.current) wheels.frontRightSteer.current.rotation.y = drive.steerAngle;

    // Subtle sprung chassis suspension feel
    if (car.chassis.current) {
      car.chassis.current.rotation.x = drive.pitch;
      car.chassis.current.rotation.z = drive.roll;
      car.chassis.current.position.y = 0.45 + drive.heave;
    }

    // Dynamic crimson brake light intensity
    if (car.materials?.taillightEmissive) {
      car.materials.taillightEmissive.emissiveIntensity = THREE.MathUtils.lerp(
        1.25,
        3.8,
        drive.brakeIntensity
      );
    }
    if (car.brakeLight?.current) {
      car.brakeLight.current.intensity = THREE.MathUtils.lerp(0.25, 1.35, drive.brakeIntensity);
    }

    // Publish lightweight telemetry for WorldCamera follow rig
    if (vehicleTelemetryRef?.current) {
      const tel = vehicleTelemetryRef.current;
      tel.progress = drive.progress;
      tel.phase = drive.phase;
      tel.speed = drive.speed;
      tel.position.copy(root.position);
      tel.tangent.copy(sample.tangent);
      tel.right.copy(sample.right);
      tel.ready = true;
    }
  });

  return <Car ref={carRef} enableRealLight={!isMobile} />;
}
