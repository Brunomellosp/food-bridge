interface EmailInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function EmailInput({ value, onChange, error }: EmailInputProps) {
  return (
    <div className={`flex items-center w-full rounded-xl border transition-all ${error ? 'border-red-300 focus-within:ring-red-400' : 'border-slate-200 focus-within:ring-2 focus-within:ring-green-400'} bg-white/80 backdrop-blur-sm`}>
      <input
        id="email"
        type="email"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="seu@email.com"
        required
        className={`flex-1 rounded-xl border ${error ? 'border-red-300 focus:ring-red-400' : 'border-slate-200 focus:ring-green-400'} px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-transparent bg-white/80 backdrop-blur-sm transition-all`}
      />
    {/*
      {error && (
        <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
          <span className="w-1 h-1 rounded-full bg-red-500" />
          Error: {error}
        </p>
      )}
    */}
    </div>
  );
}
