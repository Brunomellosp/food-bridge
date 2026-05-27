import { useState, useEffect } from 'react';
import { Sparkles, Loader2, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { AnimatedGradient } from '@/components/ui/AnimatedGradient';
import { EmailInput } from './EmailInput';
import { PasswordInput } from './PasswordInput';

const API_BASE_URL = import.meta.env.PUBLIC_API_BASE_URL || 'http://localhost:8080';

type Step = 'email' | 'reset' | 'success';

export function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (error) setError('');
  }, [email, code, newPassword, confirmPassword]);

  const handleSendCode = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await fetch(`${API_BASE_URL}/api/v1/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      // Always advance — don't reveal if email exists
      setStep('reset');
    } catch {
      setError('Erro de conexão. Tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }
    if (newPassword.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      });

      if (response.ok) {
        setStep('success');
      } else {
        const data = await response.json().catch(() => null);
        setError(data?.error || 'Código inválido ou expirado');
      }
    } catch {
      setError('Erro de conexão. Tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto relative">
      <AnimatedGradient className="opacity-60" colors={['#f0fdf4', '#dcfce7', '#f0fdf4', '#ecfdf5']} speed={4} />

      <div className="absolute -top-6 -right-6 w-24 h-24 bg-green-200/30 rounded-full blur-2xl animate-pulse" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-emerald-200/20 rounded-full blur-3xl" />

      <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-10 animate-slide-in-up">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display font-extrabold text-3xl text-slate-900">
            {step === 'success' ? 'Senha redefinida!' : 'Esqueceu a senha?'}
          </h1>
          <p className="text-sm text-slate-500 mt-2 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-green-600" />
            {step === 'email' && 'Enviaremos um código para o seu e-mail'}
            {step === 'reset' && `Código enviado para ${email}`}
            {step === 'success' && 'Sua senha foi alterada com sucesso'}
          </p>
        </div>

        {/* Step: email */}
        {step === 'email' && (
          <form onSubmit={handleSendCode} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
                E-mail
              </label>
              <EmailInput value={email} onChange={setEmail} error={error ? 'email' : undefined} />
            </div>

            {error && <ErrorAlert message={error} />}

            <button
              type="submit"
              disabled={loading || !email}
              className={`w-full h-12 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2
                ${loading || !email
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'relative overflow-hidden inline-flex items-center justify-center gap-2 h-9 px-8 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold text-base transition-all duration-300 ease-out shadow-[0_6px_12px_-3px_rgba(34,197,94,0.4)] hover:shadow-[0_10px_20px_-5px_rgba(34,197,94,0.5)] hover:-translate-y-0.5 active:scale-[0.98]'
                }`}
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Enviando...</> : 'Enviar código'}
            </button>
          </form>
        )}

        {/* Step: reset */}
        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-slate-700 mb-1.5">
                Código de verificação
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                required
                className="w-full rounded-xl border border-slate-200 focus:ring-green-400 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:border-transparent bg-white/80 backdrop-blur-sm transition-all tracking-[0.3em] text-center font-mono text-lg"
              />
            </div>

            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Nova senha
              </label>
              <div className="relative">
                <PasswordInput value={newPassword} onChange={setNewPassword} error={error ? 'password' : undefined} />
              </div>
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-700 mb-1.5">
                Confirmar nova senha
              </label>
              <div className="relative">
                <PasswordInput value={confirmPassword} onChange={setConfirmPassword} error={error ? 'password' : undefined} />
              </div>
            </div>

            {error && <ErrorAlert message={error} />}

            <button
              type="submit"
              disabled={loading || !code || !newPassword || !confirmPassword}
              className={`w-full h-12 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2
                ${loading || !code || !newPassword || !confirmPassword
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'relative overflow-hidden inline-flex items-center justify-center gap-2 h-9 px-8 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold text-base transition-all duration-300 ease-out shadow-[0_6px_12px_-3px_rgba(34,197,94,0.4)] hover:shadow-[0_10px_20px_-5px_rgba(34,197,94,0.5)] hover:-translate-y-0.5 active:scale-[0.98]'
                }`}
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Redefinindo...</> : 'Redefinir senha'}
            </button>

            <button
              type="button"
              onClick={() => { setStep('email'); setError(''); setCode(''); }}
              className="w-full flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Usar outro e-mail
            </button>
          </form>
        )}

        {/* Step: success */}
        {step === 'success' && (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <p className="text-sm text-slate-600">
              Sua senha foi alterada com sucesso. Você já pode entrar com a nova senha.
            </p>
            <a
              href="/login"
              className="inline-flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold text-sm transition-all duration-300 ease-out shadow-[0_6px_12px_-3px_rgba(34,197,94,0.4)] hover:shadow-[0_10px_20px_-5px_rgba(34,197,94,0.5)] hover:-translate-y-0.5 active:scale-[0.98]"
            >
              Ir para o login
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        )}

        {/* Footer */}
        {step !== 'success' && (
          <div className="mt-8 pt-6 border-t border-slate-100">
            <p className="text-center text-sm text-slate-500">
              Lembrou a senha?{' '}
              <a href="/login" className="text-green-600 hover:text-green-700 font-semibold inline-flex items-center gap-1 group transition-all">
                Entrar
                <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="animate-fade-in p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5">
      <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-medium text-red-700">Erro</p>
        <p className="text-xs text-red-600 mt-0.5">{message}</p>
      </div>
    </div>
  );
}
