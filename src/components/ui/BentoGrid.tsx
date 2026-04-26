interface BentoGridProps {
  children: React.ReactNode;
  className?: string;
}

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  colSpan?: number;
  rowSpan?: number;
}

export function BentoGrid({ children, className = '' }: BentoGridProps) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${className}`}>
      {children}
    </div>
  );
}

export function BentoCard({ children, className = '', colSpan = 1, rowSpan = 1 }: BentoCardProps) {
  const colClass = colSpan === 2 ? 'md:col-span-2' : colSpan === 3 ? 'md:col-span-3' : '';
  const rowClass = rowSpan === 2 ? 'md:row-span-2' : '';

  return (
    <div className={`relative group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300 ${colClass} ${rowClass} ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-br from-green-50/0 via-transparent to-emerald-50/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative p-6">{children}</div>
    </div>
  );
}
