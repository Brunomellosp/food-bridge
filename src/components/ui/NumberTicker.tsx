import { useState, useEffect, useRef } from 'react';

interface NumberTickerProps {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}

export function NumberTicker({ value, suffix = '', prefix = '', duration = 1500, className = '' }: NumberTickerProps) {
  const [display, setDisplay] = useState(0);
  const spanRef = useRef<HTMLSpanElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || hasAnimated.current) return;

    const animate = (target: number) => {
      const start = Date.now();

      const tick = () => {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        setDisplay(Math.round(target * eased));
        if (progress < 1) {
          requestAnimationFrame(tick);
        }
      };

      requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          animate(value);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    obs.observe(el);

    return () => obs.disconnect();
  }, [value, duration]);

  return (
    <span ref={spanRef} className={`font-display font-extrabold tabular-nums ${className}`}>
      {prefix}{display.toLocaleString('pt-BR')}{suffix}
    </span>
  );
}
