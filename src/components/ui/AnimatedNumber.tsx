import { useEffect, useRef, useState } from 'react';
import { formatINR } from '../../lib/money';

interface AnimatedNumberProps {
  value: number;
  className?: string;
}

/** Smoothly rolls integer INR totals when values change, respecting reduced-motion. */
export function AnimatedNumber({ value, className = '' }: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const start = prevValueRef.current;
    prevValueRef.current = value;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || start === value) {
      setDisplayValue(value);
      return;
    }

    const diff = value - start;
    const duration = 260;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + diff * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <span className={`mono ${className}`}>{formatINR(displayValue)}</span>;
}
