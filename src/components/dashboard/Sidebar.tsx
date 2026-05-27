import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import {
  LayoutDashboard,
  Package,
  MapPin,
  BarChart3,
  Bell,
  LogOut,
  UtensilsCrossed,
  ClipboardList,
  X,
  Menu,
} from 'lucide-react';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({ activeView, onViewChange, mobileOpen, onMobileClose }: SidebarProps) {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const logout = useFoodBridgeStore((s) => s.logout);

  if (!currentUser) return null;

  const isDonor = currentUser.role === 'DONOR';

  const donorNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inventory', label: 'Meu Inventário', icon: Package },
    { id: 'map', label: 'Mapa', icon: MapPin },
    { id: 'impact', label: 'Impacto ESG', icon: BarChart3 },
    // { id: 'notifications', label: 'Notificações', icon: Bell },
  ];

  const ngoNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'feed', label: 'Doações Disp.', icon: UtensilsCrossed },
    { id: 'claims', label: 'Minhas Claims', icon: ClipboardList },
    { id: 'map', label: 'Mapa', icon: MapPin },
    { id: 'impact', label: 'Impacto ESG', icon: BarChart3 },
  ];

  const navItems = isDonor ? donorNav : ngoNav;

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
            <span className="text-white text-sm">🌿</span>
          </div>
          <span className="font-display font-bold text-lg text-green-700">FoodBridge</span>
        </div>
      </div>

      {/* User info */}
      <div className="p-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center text-white text-sm font-bold">
            {currentUser.avatar}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{currentUser.name}</p>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${
              isDonor ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'
            }`}>
              {isDonor ? 'DOADOR' : 'ONG'}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary-50 text-primary-700 font-semibold border-l-2 border-primary-500'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-200">
        <button
          onClick={() => { logout(); window.location.href = '/'; }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          Sair
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-[260px] bg-white border-r border-slate-200 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={onMobileClose} />
          <aside className="fixed inset-y-0 left-0 w-72 bg-white shadow-xl z-50 animate-slide-in-right">
            <div className="absolute top-4 right-4">
              <button onClick={onMobileClose} className="p-1 rounded-lg hover:bg-slate-100" aria-label="Fechar menu">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
