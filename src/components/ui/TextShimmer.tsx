interface TextShimmerProps {
  children: React.ReactNode;
  className?: string;
  duration?: number;
}

export function TextShimmer({ children, className = '', duration = 3 }: TextShimmerProps) {
  return (
    <span
      className={`inline-block bg-gradient-to-r from-slate-900 via-green-600 to-slate-900 bg-[length:200%_auto] bg-clip-text text-transparent ${className}`}
      style={{
        animation: `shimmer ${duration}s linear infinite`,
      }}
    >
      {children}
    </span>
  );
}
