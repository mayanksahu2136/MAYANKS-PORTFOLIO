import React, { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { createCarMaterials } from './CarMaterials';
import CarBody from './CarBody';
import CarWheels from './CarWheels';
import CarLights from './CarLights';

/**
 * Reusable 3D Grand Touring Sports Sedan component.
 * Exposes imperative refs (`rootGroup`, `chassisGroup`, `wheels`, `materials`, `brakeLight`)
 * so spline controllers can animate transforms, steering, wheel roll, suspension, and
 * brake intensity at 60fps without causing React re-renders.
 */
const Car = forwardRef(function Car({ enableRealLight = true }, ref) {
  const rootRef = useRef(null);
  const chassisRef = useRef(null);
  const frontLeftSteerRef = useRef(null);
  const frontRightSteerRef = useRef(null);
  const frontLeftSpinRef = useRef(null);
  const frontRightSpinRef = useRef(null);
  const rearLeftSpinRef = useRef(null);
  const rearRightSpinRef = useRef(null);
  const brakeLightRef = useRef(null);

  const materials = useMemo(() => createCarMaterials(), []);

  useEffect(() => () => materials.dispose(), [materials]);

  const wheelRefs = useMemo(
    () => ({
      frontLeftSteer: frontLeftSteerRef,
      frontRightSteer: frontRightSteerRef,
      frontLeftSpin: frontLeftSpinRef,
      frontRightSpin: frontRightSpinRef,
      rearLeftSpin: rearLeftSpinRef,
      rearRightSpin: rearRightSpinRef,
    }),
    []
  );

  useImperativeHandle(
    ref,
    () => ({
      root: rootRef,
      chassis: chassisRef,
      wheels: wheelRefs,
      materials,
      brakeLight: brakeLightRef,
    }),
    [wheelRefs, materials]
  );

  return (
    <group ref={rootRef} name="world-car">
      {/* Unsprung rolling & steering wheel assemblies seated directly on y = 0 */}
      <CarWheels materials={materials} wheelRefs={wheelRefs} />

      {/* Sprung vehicle body & lighting pivoted around suspension center (y = 0.45m) */}
      <group ref={chassisRef} position={[0, 0.45, 0]}>
        <group position={[0, -0.45, 0]}>
          <CarBody materials={materials} />
          <CarLights
            materials={materials}
            brakeLightRef={brakeLightRef}
            enableRealLight={enableRealLight}
          />
        </group>
      </group>
    </group>
  );
});

export default Car;
