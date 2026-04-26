import { CheckCircle2 } from 'lucide-react';

interface RememberMeProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function RememberMe({ checked, onChange }: RememberMeProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group">
      <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all ${checked ? 'bg-green-600 border-green-600' : 'border-slate-300 group-hover:border-slate-400'}`}>
        {checked && <CheckCircle2 className="w-3 h-3 text-white" />}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="hidden"
      />
      <span className="text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
        Lembrar-me
      </span>
    </label>
  );
}
