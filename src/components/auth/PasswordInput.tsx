import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function PasswordInput({ value, onChange, error }: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className={`flex items-center w-full rounded-xl border transition-all ${error ? 'border-red-300 focus-within:ring-red-400' : 'border-slate-200 focus-within:ring-2 focus-within:ring-green-400'} bg-white/80 backdrop-blur-sm`}>
      <input
        id="password"
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="••••••••"
        required
        className={`w-full rounded-xl border ${error ? 'border-red-300 focus:ring-red-400' : 'border-slate-200 focus:ring-green-400'} px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-transparent bg-white/80 backdrop-blur-sm transition-all`}
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
        aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
      >
        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    {/*
      {error && (
        <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-red-500" />
          {error}
        </p>
      )}
    */}
    </div>
  );
}
