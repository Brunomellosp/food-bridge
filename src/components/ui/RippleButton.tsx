import { useState, useRef } from 'react';

export interface RippleButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  rippleColor?: string;
  disabled?: boolean;
}

export function RippleButton({ children, onClick, className = '', rippleColor = 'rgba(255,255,255,0.4)', disabled = false }: RippleButtonProps) {
  const [ripples, setRipples] = useState<Array<{ x: number; y: number; id: number }>>([]);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600);
    onClick?.();
  };

  return (
<button
  ref={btnRef}
  onClick={handleClick}
  disabled={disabled}
  className={`relative overflow-hidden ${className}`}
>
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: r.x,
            top: r.y,
            width: 0,
            height: 0,
            backgroundColor: rippleColor,
            animation: 'ripple 600ms ease-out forwards',
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}
      {children}
    </button>
  );
}
