import { useEffect, useRef } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import type { Toast } from '@/data/mockDb';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const borderMap = {
  success: 'border-green-500',
  error: 'border-red-500',
  warning: 'border-amber-500',
  info: 'border-blue-500',
};

const colorMap = {
  success: 'text-green-600',
  error: 'text-red-600',
  warning: 'text-amber-600',
  info: 'text-blue-600',
};

export function ToastContainer() {
  const toasts = useFoodBridgeStore((s) => s.toasts);
  const removeToast = useFoodBridgeStore((s) => s.removeToast);

  useEffect(() => {
    const interval = setInterval(() => {
      const state = useFoodBridgeStore.getState();
      const claims = state.claims;
      const donations = state.donations;
      const inTransit = donations.filter((d) => d.status === 'IN_TRANSIT');
      if (inTransit.length > 0) {
        const random = inTransit[Math.floor(Math.random() * inTransit.length)];
        const ngo = state.users.find((u) => u.id === random.claimedByNgoId);
        if (ngo) {
          state.addToast({
            type: 'info',
            title: 'Atualização de Coleta',
            message: `${ngo.name} está a caminho para buscar ${random.weightKg}kg de ${random.title}!`,
          });
        }
      }
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const Icon = iconMap[toast.type];
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    const timer = setTimeout(() => dismissRef.current(), toast.duration || 4000);
    return () => clearTimeout(timer);
  }, [toast.duration]);

  return (
    <div
      className="bg-white rounded-xl shadow-lg border border-slate-200 border-l-4 animate-slide-in-right overflow-hidden"
      role="alert"
    >
      <div className={`border-l-4 ${borderMap[toast.type]} p-4`}>
        <div className="flex items-start gap-3">
          <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${colorMap[toast.type]}`} />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
            <p className="text-sm text-slate-600 mt-0.5">{toast.message}</p>
          </div>
          <button
            onClick={onDismiss}
            className="text-slate-400 hover:text-slate-600 flex-shrink-0"
            aria-label="Fechar notificação"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="h-0.5 bg-slate-100">
        <div
          className={`h-full ${colorMap[toast.type].replace('text-', 'bg-')} animate-[shrink_4s_linear_forwards]`}
          style={{ width: '100%' }}
        />
      </div>
    </div>
  );
}
