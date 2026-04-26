interface MarqueeProps {
  children: React.ReactNode;
  pauseOnHover?: boolean;
  reverse?: boolean;
  speed?: 'slow' | 'normal' | 'fast';
  className?: string;
}

const speedMap = { slow: '60s', normal: '40s', fast: '20s' };

export function Marquee({ children, pauseOnHover = true, reverse = false, speed = 'normal', className = '' }: MarqueeProps) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <div
        className={`flex w-max ${pauseOnHover ? 'hover:[animation-play-state:paused]' : ''}`}
        style={{
          animation: `marquee ${speedMap[speed]} linear infinite${reverse ? ' reverse' : ''}`,
        }}
      >
        <div className="flex">{children}</div>
        <div className="flex" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}
