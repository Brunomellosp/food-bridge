import { useEffect, useRef, useCallback } from 'react';

interface FloatingOrb {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  color: string;
  opacity: number;
  pulseSpeed: number;
  pulseOffset: number;
}

interface DashboardBackgroundProps {
  variant?: 'donor' | 'ngo';
}

export function DashboardBackground({ variant = 'donor' }: DashboardBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbsRef = useRef<FloatingOrb[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const animFrameRef = useRef<number>(0);

  const colors = variant === 'donor'
    ? ['rgba(34,197,94,0.12)', 'rgba(16,185,129,0.1)', 'rgba(20,184,166,0.08)', 'rgba(132,204,22,0.08)']
    : ['rgba(99,102,241,0.12)', 'rgba(139,92,246,0.1)', 'rgba(168,85,247,0.08)', 'rgba(59,130,246,0.08)'];

  const initOrbs = useCallback((width: number, height: number) => {
    orbsRef.current = Array.from({ length: 15 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 60 + Math.random() * 120,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      color: colors[i % colors.length],
      opacity: 0.3 + Math.random() * 0.4,
      pulseSpeed: 0.0005 + Math.random() * 0.001,
      pulseOffset: Math.random() * Math.PI * 2,
    }));
  }, [colors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
      initOrbs(window.innerWidth, window.innerHeight);
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouse, { passive: true });

    const drawGrid = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const spacing = 40;
      ctx.strokeStyle = 'rgba(148,163,184,0.04)';
      ctx.lineWidth = 1;

      for (let x = 0; x < w; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const drawDots = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const spacing = 40;

      ctx.fillStyle = 'rgba(148,163,184,0.08)';
      for (let x = spacing; x < w; x += spacing) {
        for (let y = spacing; y < h; y += spacing) {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const animate = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const time = Date.now();

      ctx.clearRect(0, 0, w, h);

      drawGrid();
      drawDots();

      const mouse = mouseRef.current;

      orbsRef.current.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;

        if (orb.x < -orb.radius) orb.x = w + orb.radius;
        if (orb.x > w + orb.radius) orb.x = -orb.radius;
        if (orb.y < -orb.radius) orb.y = h + orb.radius;
        if (orb.y > h + orb.radius) orb.y = -orb.radius;

        const pulse = Math.sin(time * orb.pulseSpeed + orb.pulseOffset) * 0.5 + 0.5;
        const currentRadius = orb.radius * (0.8 + pulse * 0.4);
        const currentOpacity = orb.opacity * (0.6 + pulse * 0.4);

        // Mouse interaction
        const dx = mouse.x - orb.x;
        const dy = mouse.y - orb.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const influenceRadius = 200;
        let extraX = 0;
        let extraY = 0;

        if (dist < influenceRadius) {
          const force = (1 - dist / influenceRadius) * 15;
          extraX = -(dx / dist) * force;
          extraY = -(dy / dist) * force;
        }

        const gradient = ctx.createRadialGradient(
          orb.x + extraX,
          orb.y + extraY,
          0,
          orb.x + extraX,
          orb.y + extraY,
          currentRadius
        );
        gradient.addColorStop(0, orb.color.replace(/[\d.]+\)$/, `${currentOpacity})`));
        gradient.addColorStop(1, orb.color.replace(/[\d.]+\)$/, '0)'));

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(orb.x + extraX, orb.y + extraY, currentRadius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Connection lines between nearby orbs
      for (let i = 0; i < orbsRef.current.length; i++) {
        for (let j = i + 1; j < orbsRef.current.length; j++) {
          const a = orbsRef.current[i];
          const b = orbsRef.current[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxDist = 250;

          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.06;
            ctx.strokeStyle = variant === 'donor'
              ? `rgba(34,197,94,${opacity})`
              : `rgba(99,102,241,${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
    };
  }, [variant, initOrbs]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.8 }}
    />
  );
}
