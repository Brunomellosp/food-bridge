import { RippleButton } from './RippleButton';
import type { RippleButtonProps } from './RippleButton';

type AuthVariant = 'entrar' | 'cadastro' | 'donor' | 'ngo' | 'cta';

interface AuthButtonProps extends Omit<RippleButtonProps, 'children'> {
  variant: AuthVariant;
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
}

const variantStyles: Record<AuthVariant, string> = {
  entrar: 'relative overflow-hidden inline-flex items-center justify-center gap-2 h-9 px-8 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-semibold text-base transition-all duration-300 ease-out shadow-[0_6px_12px_-3px_rgba(34,197,94,0.4)] hover:shadow-[0_10px_20px_-5px_rgba(34,197,94,0.5)] hover:-translate-y-0.5 active:scale-[0.98]',
  cadastro: 'relative overflow-hidden inline-flex items-center justify-center gap-2 h-9 px-8 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-400 text-white font-semibold text-base transition-all duration-300 ease-out shadow-[0_6px_12px_-3px_rgba(249,115,22,0.35)] hover:shadow-[0_10px_20px_-5px_rgba(249,115,22,0.5)] hover:-translate-y-0.5 active:scale-[0.98]',
  donor: 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 shadow-lg shadow-orange-200 disabled:shadow-none disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed disabled:hover:translate-y-0',
  ngo: 'bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-semibold rounded-xl transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 shadow-lg shadow-indigo-200 disabled:shadow-none disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed disabled:hover:translate-y-0',
  cta: 'bg-white text-green-700 font-semibold rounded-xl transition-all duration-300 hover:bg-green-50 hover:shadow-xl hover:-translate-y-0.5 shadow-xl',
};

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-9 px-5 text-sm',
  md: 'h-10 px-6 text-base',
  lg: 'h-12 px-8 text-lg',
};

const defaultText: Record<AuthVariant, string> = {
  entrar: 'Entrar',
  cadastro: 'Cadastro',
  donor: 'Acessar como Doador',
  ngo: 'Acessar como ONG',
  cta: 'Acessar a Plataforma',
};

export function AuthButton({ variant, size = 'md', children, className = '', ...rest }: AuthButtonProps) {
  const variantClass = variantStyles[variant];
  const sizeClass = sizeClasses[size];
  const content = children || defaultText[variant];

  return (
    <RippleButton className={`${variantClass} ${sizeClass} ${className}`} {...rest}>
      {content}
    </RippleButton>
  );
}

export { variantStyles as authButtonVariantStyles, sizeClasses as authButtonSizeClasses };
