import { useRef, useCallback } from 'react';
import type React from 'react';

export function useKeystrokeTiming() {
  const keydownTimes = useRef<Record<string, number>>({});
  const intervals = useRef<number[]>([]);
  const holdTimes = useRef<number[]>([]);
  const lastKeydown = useRef<number | null>(null);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    const now = performance.now();
    keydownTimes.current[e.key] = now;
    if (lastKeydown.current !== null) intervals.current.push(Math.round(now - lastKeydown.current));
    lastKeydown.current = now;
  }, []);

  const onKeyUp = useCallback((e: React.KeyboardEvent) => {
    const down = keydownTimes.current[e.key];
    if (down != null) {
      holdTimes.current.push(Math.round(performance.now() - down));
      delete keydownTimes.current[e.key];
    }
  }, []);

  const getSummary = useCallback((): string => {
    const iv = intervals.current;
    const ht = holdTimes.current;
    if (iv.length === 0) return '';
    const avg = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
    return JSON.stringify({
      keyCount: iv.length + 1,
      intervalAvgMs: avg(iv),
      intervalMinMs: Math.min(...iv),
      intervalMaxMs: Math.max(...iv),
      holdAvgMs: ht.length ? avg(ht) : null,
      pattern: iv.slice(0, 20).join(','),
    });
  }, []);

  const reset = useCallback(() => {
    keydownTimes.current = {};
    intervals.current = [];
    holdTimes.current = [];
    lastKeydown.current = null;
  }, []);

  return { onKeyDown, onKeyUp, getSummary, reset };
}
