interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: string;
  accentColor: string;
  animationDelay?: string;
}

const accentMap: Record<string, string> = {
  green: 'from-green-500 to-emerald-600',
  blue: 'from-blue-500 to-indigo-600',
  emerald: 'from-emerald-500 to-teal-600',
  indigo: 'from-indigo-500 to-purple-600',
  amber: 'from-amber-500 to-orange-600',
  slate: 'from-slate-500 to-slate-700',
};

export function StatCard({ title, value, unit, icon, accentColor, animationDelay = '0ms' }: StatCardProps) {
  return (
    <div
      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow animate-slide-in-up"
      style={{ animationDelay }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-display font-extrabold text-slate-900">{value}</span>
            {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
          </div>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${accentMap[accentColor]} flex items-center justify-center text-white text-xl`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
