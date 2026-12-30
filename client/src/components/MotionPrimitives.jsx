import React, { useEffect, useRef, useState } from 'react';

/**
 * Computes a normalized [0, 1] scroll progress for a given element
 * as it travels from entering the bottom of the viewport (0) to leaving the top (1),
 * or clamped to [0, 1] at center.
 */
export function useElementScrollProgress(ref) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setProgress(0.5);
      return;
    }

    let rafId = null;
    const update = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // 0 when element top hits bottom of viewport; 1 when element bottom leaves top
      const total = vh + rect.height;
      const current = vh - rect.top;
      const p = Math.max(0, Math.min(1, current / total));
      setProgress(p);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ref]);

  return progress;
}

/**
 * Scroll-triggered reveal wrapper with spring-like cubic-bezier easing.
 * Supports variants: 'up' | 'down' | 'left' | 'right' | 'scale' | 'fade'
 */
export function Reveal({
  children,
  variant = 'up',
  delay = 0,
  duration = 700,
  distance = 32,
  threshold = 0.1,
  once = true,
  className = '',
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  const hiddenTransform = {
    up: `translate3d(0, ${distance}px, 0)`,
    down: `translate3d(0, -${distance}px, 0)`,
    left: `translate3d(${distance}px, 0, 0)`,
    right: `translate3d(-${distance}px, 0, 0)`,
    scale: 'scale(0.93) translate3d(0, 16px, 0)',
    fade: 'translate3d(0, 0, 0)',
  }[variant];

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transition: `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        willChange: isVisible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Scroll-scrubbed 3D container: continuously interpolates scale, Y-offset,
 * and 3D rotateX as the user scrolls through the section.
 */
export function ScrollScrub({
  children,
  className = '',
  startScale = 0.92,
  endScale = 1,
  startRotateX = 8,
  endRotateX = 0,
  yRange = [36, -12],
}) {
  const ref = useRef(null);
  const p = useElementScrollProgress(ref);

  // Reach full rest state by the time element is centered (p ~ 0.48)
  const enterP = Math.min(1, p / 0.48);
  const eased = 1 - Math.pow(1 - enterP, 3);

  const scale = startScale + (endScale - startScale) * eased;
  const rotateX = startRotateX + (endRotateX - startRotateX) * eased;
  const translateY = yRange[0] + (yRange[1] - yRange[0]) * p;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: `perspective(1200px) translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(4)}) rotateX(${rotateX.toFixed(2)}deg)`,
        transformOrigin: 'center center',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Scroll-linked parallax container using requestAnimationFrame.
 */
export function ScrollParallax({ children, speed = 0.08, xSpeed = 0, className = '' }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = null;
    const update = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elCenter = rect.top + rect.height / 2;
      const delta = elCenter - viewportCenter;
      setOffset({ x: delta * xSpeed, y: delta * speed });
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [speed, xSpeed]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Animated number counter triggered when scrolled into view.
 */
export function CountUp({
  end,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1400,
  className = '',
}) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !startedRef.current) {
          startedRef.current = true;
          const startTime = performance.now();
          const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setValue(end * eased);
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              setValue(end);
            }
          };
          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  );
}

/**
 * Thin top scroll progress indicator for the landing page.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const scrollTop = window.scrollY;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgress(docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 shadow-[0_0_10px_rgba(99,102,241,0.7)]"
        style={{
          width: `${(progress * 100).toFixed(2)}%`,
          transition: 'width 60ms linear',
        }}
      />
    </div>
  );
}
