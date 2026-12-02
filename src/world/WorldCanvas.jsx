import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { getWorldQualityPreset } from './config/worldConfig';
import { DEFAULT_CAMERA_MODE } from './Camera/cameraModes';
import WorldScene from './WorldScene';
import { usePrefersReducedMotion } from '../components/motion/Motion';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    if (typeof this.props.onFallback === 'function') {
      this.props.onFallback();
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

function canUseWebGL() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function getTierFromWidth(width) {
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function useViewportTier() {
  const [tier, setTier] = useState(() =>
    typeof window !== 'undefined' ? getTierFromWidth(window.innerWidth) : 'desktop'
  );

  useEffect(() => {
    let rafId = null;
    const onResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const nextTier = getTierFromWidth(window.innerWidth);
        setTier((prev) => (prev === nextTier ? prev : nextTier));
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return {
    isMobile: tier === 'mobile',
    isTablet: tier === 'tablet',
  };
}

export default function WorldCanvas({
  className = '',
  style = {},
  cameraMode = DEFAULT_CAMERA_MODE,
  destinationFocusRef = null,
  onWebGLStatusChange = null,
}) {
  const { isMobile, isTablet } = useViewportTier();
  const reducedMotion = usePrefersReducedMotion();
  const [webglReady, setWebglReady] = useState(() => canUseWebGL());
  const [contextLost, setContextLost] = useState(false);
  const contextCleanupRef = useRef(null);

  const webglActive = webglReady && !contextLost;

  useEffect(() => {
    if (typeof onWebGLStatusChange === 'function') {
      onWebGLStatusChange(webglActive);
    }
  }, [webglActive, onWebGLStatusChange]);

  useEffect(() => () => {
    contextCleanupRef.current?.();
    contextCleanupRef.current = null;
  }, []);

  const quality = useMemo(
    () => getWorldQualityPreset({ isMobile, isTablet, reducedMotion }),
    [isMobile, isTablet, reducedMotion]
  );

  const fallbackLayer = (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(180deg, #314454 0%, #6d818e 42%, #8d9ea7 60%, #283626 82%, #141a14 100%)',
        ...style,
      }}
    />
  );

  if (!webglActive) {
    return fallbackLayer;
  }

  return (
    <WebGLErrorBoundary
      fallback={fallbackLayer}
      onFallback={() => onWebGLStatusChange?.(false)}
    >
      <div
        aria-hidden="true"
        className={`world-canvas-container ${className}`}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          pointerEvents: 'none',
          ...style,
        }}
      >
        <Canvas
          shadows
          dpr={quality.dpr}
          frameloop={reducedMotion ? 'demand' : 'always'}
          gl={{
            antialias: !isMobile,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.04,
          }}
          onCreated={({ gl }) => {
            contextCleanupRef.current?.();
            const domEl = gl.domElement;
            const handleLost = (e) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
              setWebglReady(true);
            };
            domEl.addEventListener('webglcontextlost', handleLost, false);
            domEl.addEventListener('webglcontextrestored', handleRestored, false);
            contextCleanupRef.current = () => {
              domEl.removeEventListener('webglcontextlost', handleLost, false);
              domEl.removeEventListener('webglcontextrestored', handleRestored, false);
            };
          }}
        >
          <Suspense fallback={null}>
            <WorldScene
              quality={quality}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
              cameraMode={cameraMode}
              destinationFocusRef={destinationFocusRef}
            />
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
