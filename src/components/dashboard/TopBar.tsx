import { Menu, Bell } from 'lucide-react';
import { UrgentTicker } from '@/components/shared/UrgentTicker';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';

interface TopBarProps {
  activeView: string;
  onMenuToggle: () => void;
}

const viewTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  inventory: 'Meu Inventário',
  feed: 'Doações Disponíveis',
  claims: 'Minhas Claims',
  map: 'Mapa',
  impact: 'Painel de Impacto ESG',
  notifications: 'Notificações',
};

export function TopBar({ activeView, onMenuToggle }: TopBarProps) {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);

  return (
    <header className="fixed top-0 left-0 right-0 lg:left-[260px] h-16 bg-white border-b border-slate-200 z-20 flex items-center px-4 sm:px-6">
      <button
        onClick={onMenuToggle}
        className="lg:hidden p-2 rounded-lg hover:bg-slate-100 mr-3"
        aria-label="Abrir menu"
      >
        <Menu className="w-5 h-5 text-slate-600" />
      </button>
      <h1 className="font-display font-bold text-xl text-slate-900">
        {viewTitles[activeView] || 'Dashboard'}
      </h1>
      <div className="ml-auto flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-slate-100" aria-label="Notificações">
          <Bell className="w-5 h-5 text-slate-600" />
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
            2
          </span>
        </button>
        {currentUser && (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white text-xs font-bold">
            {currentUser.avatar}
          </div>
        )}
      </div>
    </header>
  );
}
