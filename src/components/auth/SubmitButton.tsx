import { Loader2 } from 'lucide-react';

interface SubmitButtonProps {
  loading: boolean;
  disabled?: boolean;
}

export function SubmitButton({ loading, disabled }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className={`w-full h-12 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2
        ${loading || disabled
          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
          : 'relative overflow-hidden inline-flex items-center justify-center gap-2 h-9 px-8 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold text-base transition-all duration-300 ease-out shadow-[0_6px_12px_-3px_rgba(34,197,94,0.4)] hover:shadow-[0_10px_20px_-5px_rgba(34,197,94,0.5)] hover:-translate-y-0.5 active:scale-[0.98]'
        }`}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Entrando...
        </>
      ) : (
        <>
          Entrar
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </>
      )}
    </button>
  );
}
