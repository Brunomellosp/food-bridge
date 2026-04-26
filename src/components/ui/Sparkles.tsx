import { useCallback, useEffect, useState } from 'react';

interface SparklesProps {
  density?: number;
  speed?: 'slow' | 'medium' | 'fast';
  minSize?: number;
  maxSize?: number;
  color?: string;
  className?: string;
}

const speedMap = { slow: 0.0003, medium: 0.0006, fast: 0.001 };

export function Sparkles({ density = 50, speed = 'medium', minSize = 1, maxSize = 3, color = '#22c55e', className = '' }: SparklesProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; size: number; opacity: number; vx: number; vy: number }>>([]);

  useEffect(() => {
    const p = Array.from({ length: density }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * (maxSize - minSize) + minSize,
      opacity: Math.random() * 0.7 + 0.3,
      vx: (Math.random() - 0.5) * speedMap[speed],
      vy: (Math.random() - 0.5) * speedMap[speed],
    }));
    setParticles(p);
  }, [density, speed, minSize, maxSize]);

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles((prev) =>
        prev.map((p) => ({
          ...p,
          x: ((p.x + p.vx * 100 + 100) % 100),
          y: ((p.y + p.vy * 100 + 100) % 100),
          opacity: 0.3 + Math.abs(Math.sin(Date.now() * 0.001 + p.id)) * 0.7,
        }))
      );
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            backgroundColor: color,
            opacity: p.opacity,
            boxShadow: `0 0 ${p.size * 3}px ${color}`,
            transition: 'left 50ms linear, top 50ms linear',
          }}
        />
      ))}
    </div>
  );
}
