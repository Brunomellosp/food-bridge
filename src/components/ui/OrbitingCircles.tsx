interface OrbitingCirclesProps {
  children: React.ReactNode[];
  radius?: number;
  speed?: number;
  reverse?: boolean;
  size?: number;
  className?: string;
}

export function OrbitingCircles({ children, radius = 160, speed = 20, reverse = false, size = 40, className = '' }: OrbitingCirclesProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: radius * 2 + size * 2, height: radius * 2 + size * 2 }}>
      {/* Orbit path */}
      <div
        className="absolute rounded-full border border-dashed border-slate-200"
        style={{ width: radius * 2, height: radius * 2 }}
      />
      {/* Center */}
      <div className="relative z-10">
        {children[0]}
      </div>
      {/* Orbiting items */}
      {children.slice(1).map((child, i) => {
        const angle = (360 / (children.length - 1)) * i;
        return (
          <div
            key={i}
            className="absolute"
            style={{
              width: size,
              height: size,
              animation: `orbit ${speed}s linear infinite${reverse ? ' reverse' : ''}`,
              animationDelay: `-${(speed / (children.length - 1)) * i}s`,
              transformOrigin: `${radius}px ${size / 2}px`,
              left: `${radius}px`,
              top: `${radius}px`,
              marginLeft: `-${size / 2}px`,
              marginTop: `-${size / 2}px`,
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}
