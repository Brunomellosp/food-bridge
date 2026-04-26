import { useState, useRef } from 'react';

interface DockItem {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  href?: string;
}

interface DockProps {
  items: DockItem[];
  className?: string;
}

export function Dock({ items, className = '' }: DockProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 ${className}`}>
      <div
        ref={containerRef}
        className="flex items-end gap-1 px-3 py-2 bg-white/80 backdrop-blur-xl rounded-2xl border border-slate-200 shadow-xl"
      >
        {items.map((item, i) => {
          const isHovered = hoveredIndex === i;
          const distance = hoveredIndex !== null ? Math.abs(i - hoveredIndex) : 0;
          const scale = isHovered ? 1.4 : distance === 1 ? 1.2 : distance === 2 ? 1.1 : 1;

          return (
            <button
              key={i}
              onClick={item.onClick}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="relative flex flex-col items-center gap-1 transition-transform duration-200 ease-out"
              style={{ transform: `scale(${scale})` }}
              aria-label={item.label}
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-green-100 flex items-center justify-center text-slate-600 hover:text-green-600 transition-colors">
                {item.icon}
              </div>
              <span className="text-[10px] font-medium text-slate-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                {item.label}
              </span>
              {isHovered && (
                <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-medium px-2 py-1 rounded-lg whitespace-nowrap animate-fade-in">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
