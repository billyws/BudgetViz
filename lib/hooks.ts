import { useEffect, useRef, useState, useCallback } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Tween a number toward `target`. Starts from 0 on first mount (count-up),
 * then from the previous value whenever the target changes (e.g. year switch).
 */
export function useTween(target: number, duration = 1100): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  const fromRef = useRef(value);
  const raf = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion() || duration === 0) { setValue(target); fromRef.current = target; return; }
    const from = fromRef.current;
    const start = performance.now();
    cancelAnimationFrame(raf.current);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const v = from + (target - from) * easeOutCubic(t);
      fromRef.current = v;
      setValue(v);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);

  return value;
}

/** False on the first frame, true after: lets CSS transitions animate bars from zero. */
export function useMounted(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setM(true)));
    return () => cancelAnimationFrame(id);
  }, []);
  return m;
}

/** Plain #name routing so views can be bookmarked and shared. */
export function useHashRoute<T extends string>(routes: readonly T[], fallback: T): [T, (r: T) => void] {
  const read = () => {
    const h = decodeURIComponent(window.location.hash.slice(1)) as T;
    return routes.includes(h) ? h : fallback;
  };
  const [route, setRoute] = useState<T>(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const go = useCallback((r: T) => {
    if (window.location.hash.slice(1) !== r) window.location.hash = r;
    setRoute(r);
  }, []);
  return [route, go];
}

/** State remembered in this browser only. Fails quietly where storage is unavailable. */
export function useStoredState<T>(key: string, initial: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : initial; } catch { return initial; }
  });
  const set = useCallback((nv: T) => {
    setV(nv);
    try { localStorage.setItem(key, JSON.stringify(nv)); } catch { /* storage unavailable */ }
  }, [key]);
  return [v, set];
}
