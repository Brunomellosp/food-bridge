import { useState, useEffect } from 'react';
import { Leaf, Sparkles } from 'lucide-react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { AnimatedGradient } from '@/components/ui/AnimatedGradient';
import { EmailInput } from './EmailInput';
import { PasswordInput } from './PasswordInput';
import { RememberMe } from './RememberMe';
import { ErrorMessage } from './ErrorMessage';
import { SubmitButton } from './SubmitButton';

const API_BASE_URL = import.meta.env.PUBLIC_API_BASE_URL || 'http://localhost:8080';

export function LoginForm() {
  const setCurrentUser = useFoodBridgeStore((s) => s.setCurrentUser);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Clear error when user starts typing
  useEffect(() => {
    if (error) setError('');
  }, [email, password]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        // Save token
        if (data.token && rememberMe) {
          localStorage.setItem('foodbridge-token', data.token);
        }
        // Build user from API response
        const user = {
          id: data.userId,
          name: data.name,
          role: data.userType as 'DONOR' | 'NGO',
          avatar: data.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase(),
          address: '',
          lat: -23.5505,
          lng: -46.6333,
          phone: '',
          category: '',
          cnpj: '',
          verified: false,
          joinedAt: new Date().toISOString(),
        };
        setCurrentUser(user);
        window.location.href = '/dashboard';
      } else {
        const errorData = await response.json().catch(() => null);
        setError(errorData?.error || `Erro ${response.status}: Credenciais inválidas`);
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto relative">
      {/* Animated background */}
      <AnimatedGradient className="opacity-60" colors={['#f0fdf4', '#dcfce7', '#f0fdf4', '#ecfdf5']} speed={4} />

      {/* Floating decorative elements */}
      <div className="absolute -top-6 -right-6 w-24 h-24 bg-green-200/30 rounded-full blur-2xl animate-pulse" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-emerald-200/20 rounded-full blur-3xl" />

      {/* Main card */}
      <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-10 animate-slide-in-up">
        {/* Header */}
        <div className="text-center mb-8">
        {/*
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-xl shadow-green-500/20 animate-float">
            <Leaf className="w-10 h-10 text-white" />
          </div>
          */}
          <h1 className="font-display font-extrabold text-3xl text-slate-900">Entrar</h1>
          <p className="text-sm text-slate-500 mt-2 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-green-600" />
            Acesse sua conta FoodBridge
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">
              Email
            </label>
            <EmailInput
              value={email}
              onChange={setEmail}
              error={error ? 'email' : undefined}
            />
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">
              Senha
            </label>
            <PasswordInput
              value={password}
              onChange={setPassword}
              error={error ? 'password' : undefined}
            />
          </div>

          {/* Remember me + forgot password */}
          <div className="flex items-center justify-between">
            <RememberMe checked={rememberMe} onChange={setRememberMe} />
            <a href="/forgot-password" className="text-xs text-green-600 hover:text-green-700 font-medium transition-colors">
              Esqueceu a senha?
            </a>
          </div>

          {/* Error message */}
          <ErrorMessage message={error} />

          {/* Submit button */}
          <SubmitButton loading={loading} disabled={!email || !password} />
        </form>

        {/* Footer link */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-center text-sm text-slate-500">
            Não tem uma conta?{' '}
            <a
              href="/register"
              className="text-green-600 hover:text-green-700 font-semibold inline-flex items-center gap-1 group transition-all"
            >
              Cadastre-se
              <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
