import React, { useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Lightweight IntersectionObserver reveal wrapper.
 * Uses GPU-only opacity + translate3d transitions and immediately reveals
 * when prefers-reduced-motion is enabled.
 */
export function Reveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
  style = {},
  as: Tag = 'div',
}) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return undefined;
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const initialTransform =
    direction === 'up'
      ? 'translate3d(0, 22px, 0)'
      : direction === 'down'
      ? 'translate3d(0, -18px, 0)'
      : direction === 'left'
      ? 'translate3d(20px, 0, 0)'
      : 'translate3d(0, 0, 0)';

  const computedStyle = reducedMotion
    ? style
    : {
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : initialTransform,
        transition: `opacity var(--motion-slow) var(--ease-cinematic) ${delay}ms, transform var(--motion-slow) var(--ease-cinematic) ${delay}ms`,
        willChange: visible ? 'auto' : 'opacity, transform',
        ...style,
      };

  return (
    <Tag ref={ref} className={className} style={computedStyle}>
      {children}
    </Tag>
  );
}

/**
 * Thin passive scroll-progress indicator fixed along the bottom edge of the navbar.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let rafId = null;
    const update = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      setProgress(pct);
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="scroll-progress-track"
    >
      <div
        className="scroll-progress-fill"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
