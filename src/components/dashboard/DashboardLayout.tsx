import { useState, useEffect } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { InventoryManager } from '@/components/donor/InventoryManager';
import { DonationFeed } from '@/components/ngo/DonationFeed';
import { ClaimHistoryTable } from '@/components/ngo/ClaimHistoryTable';
import { MapView } from '@/components/map/MapView';
import { ImpactDashboard } from '@/components/analytics/ImpactDashboard';
import { ToastContainer } from '@/components/shared/ToastContainer';
import { UrgentTicker } from '@/components/shared/UrgentTicker';

type ViewType = 'dashboard' | 'inventory' | 'feed' | 'claims' | 'map' | 'impact';

export function DashboardLayout() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const hasHydrated = useFoodBridgeStore((s) => s._hasHydrated);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (hasHydrated && !currentUser) {
      window.location.href = '/';
    }
  }, [hasHydrated, currentUser]);

  if (!hasHydrated) return null;
  if (!currentUser) return null;

  const isDonor = currentUser.role === 'DONOR';

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardHome />;
      case 'inventory':
        return <InventoryManager />;
      case 'feed':
        return <DonationFeed />;
      case 'claims':
        return <ClaimHistoryTable />;
      case 'map':
        return <MapView />;
      case 'impact':
        return <ImpactDashboard />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        activeView={activeView}
        onViewChange={(v) => { setActiveView(v as ViewType); setMobileSidebarOpen(false); }}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />
      <div className="ml-0 lg:ml-[260px]">
        <TopBar
          activeView={activeView}
          onMenuToggle={() => setMobileSidebarOpen(true)}
        />
        <UrgentTicker />
        <main className="pt-16 p-4 sm:p-6 min-h-screen">
          {renderView()}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}

function DashboardHome() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const donations = useFoodBridgeStore((s) => s.donations);
  const claims = useFoodBridgeStore((s) => s.claims);
  const users = useFoodBridgeStore((s) => s.users);

  if (!currentUser) return null;

  const isDonor = currentUser.role === 'DONOR';

  if (isDonor) {
    const activeDonations = donations.filter((d) => d.status === 'AVAILABLE' && d.donorId === currentUser.id).length;
    const deliveredDonations = donations.filter((d) => d.status === 'DELIVERED' && d.donorId === currentUser.id);
    const totalKg = deliveredDonations.reduce((sum, d) => sum + d.weightKg, 0);
    const co2Saved = (totalKg * 2.5).toFixed(0);

    return (
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <div className="animate-slide-in-up" style={{ animationDelay: '0ms' }}>
            <StatCard title="Doações Ativas" value={activeDonations} icon="📦" accentColor="green" />
          </div>
          <div className="animate-slide-in-up" style={{ animationDelay: '100ms' }}>
            <StatCard title="Kg Doados (total)" value={totalKg} unit="kg" icon="⚖️" accentColor="blue" />
          </div>
          <div className="animate-slide-in-up" style={{ animationDelay: '200ms' }}>
            <StatCard title="Impacto CO₂" value={co2Saved} unit="kg" icon="🌱" accentColor="emerald" />
          </div>
        </div>
        <RecentActivity />
      </div>
    );
  }

  const available = donations.filter((d) => d.status === 'AVAILABLE');
  const inProgress = claims.filter(
    (c) => c.ngoId === currentUser.id && (c.status === 'CLAIMED' || c.status === 'IN_TRANSIT')
  ).length;
  const deliveredClaims = claims.filter((c) => c.ngoId === currentUser.id && c.status === 'DELIVERED');
  const totalPortions = deliveredClaims.reduce((sum, c) => sum + c.weightKg * 2, 0);

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="animate-slide-in-up" style={{ animationDelay: '0ms' }}>
          <StatCard title="Disponíveis Próximas" value={available.length} icon="🍽️" accentColor="indigo" />
        </div>
        <div className="animate-slide-in-up" style={{ animationDelay: '100ms' }}>
          <StatCard title="Claims em Andamento" value={inProgress} icon="🔄" accentColor="amber" />
        </div>
        <div className="animate-slide-in-up" style={{ animationDelay: '200ms' }}>
          <StatCard title="Pessoas Alimentadas" value={totalPortions} icon="👥" accentColor="green" />
        </div>
      </div>
      <RecentActivity />
    </div>
  );
}

function StatCard({ title, value, unit, icon, accentColor }: { title: string; value: string | number; unit?: string; icon: string; accentColor: string }) {
  const accentMap: Record<string, string> = {
    green: 'from-green-500 to-emerald-600',
    blue: 'from-blue-500 to-indigo-600',
    emerald: 'from-emerald-500 to-teal-600',
    indigo: 'from-indigo-500 to-purple-600',
    amber: 'from-amber-500 to-orange-600',
    slate: 'from-slate-500 to-slate-700',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl font-display font-extrabold text-slate-900">{value}</span>
            {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
          </div>
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${accentMap[accentColor]} flex items-center justify-center text-white text-xl`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function RecentActivity() {
  const donations = useFoodBridgeStore((s) => s.donations);
  const claims = useFoodBridgeStore((s) => s.claims);
  const users = useFoodBridgeStore((s) => s.users);

  interface ActivityEvent {
    id: string;
    type: 'donation' | 'claim' | 'transit' | 'delivery';
    title: string;
    description: string;
    timestamp: string;
    color: string;
  }

  const events: ActivityEvent[] = [];

  donations.forEach((d) => {
    const donor = users.find((u) => u.id === d.donorId);
    events.push({
      id: `evt-don-${d.id}`,
      type: 'donation',
      title: 'Nova doação cadastrada',
      description: `${donor?.name || 'Doador'} adicionou ${d.title} (${d.weightKg}kg)`,
      timestamp: d.createdAt,
      color: 'bg-green-500',
    });
  });

  claims.forEach((c) => {
    const ngo = users.find((u) => u.id === c.ngoId);
    const donation = donations.find((d) => d.id === c.donationId);
    events.push({
      id: `evt-claim-${c.id}`,
      type: 'claim',
      title: 'Doação reivindicada',
      description: `${ngo?.name || 'ONG'} reivindicou ${donation?.title || 'item'} (${c.weightKg}kg)`,
      timestamp: c.claimedAt,
      color: 'bg-indigo-500',
    });
    if (c.confirmedAt) {
      events.push({
        id: `evt-transit-${c.id}`,
        type: 'transit',
        title: 'Em trânsito',
        description: `${ngo?.name || 'ONG'} está a caminho para buscar ${c.weightKg}kg`,
        timestamp: c.confirmedAt,
        color: 'bg-amber-500',
      });
    }
    if (c.deliveredAt) {
      events.push({
        id: `evt-delivery-${c.id}`,
        type: 'delivery',
        title: 'Entrega confirmada',
        description: `${c.weightKg}kg foram entregues com sucesso`,
        timestamp: c.deliveredAt,
        color: 'bg-slate-500',
      });
    }
  });

  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const recent = events.slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <h3 className="font-display font-bold text-lg text-slate-900 mb-4">Atividade Recente</h3>
      <div className="space-y-4">
        {recent.map((event) => (
          <div key={event.id} className="flex items-start gap-3">
            <div className={`w-2.5 h-2.5 rounded-full ${event.color} mt-1.5 flex-shrink-0`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900">{event.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{event.description}</p>
              <p className="text-xs font-mono text-slate-400 mt-1">{formatTimeAgo(event.timestamp)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatTimeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}min atrás`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h atrás`;
  const days = Math.floor(hours / 24);
  return `${days}d atrás`;
}
