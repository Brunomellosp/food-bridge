import { useState, useEffect } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { graphqlFetch } from '@/lib/graphql';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { InventoryManager } from '@/components/donor/InventoryManager';
import { DonationFeed } from '@/components/ngo/DonationFeed';
import { ClaimHistoryTable } from '@/components/ngo/ClaimHistoryTable';
import { MapView } from '@/components/map/MapView';
import { ImpactDashboard } from '@/components/analytics/ImpactDashboard';
import { ToastContainer } from '@/components/shared/ToastContainer';
import { UrgentTicker } from '@/components/shared/UrgentTicker';
import { Sparkles as SparklesEffect } from '@/components/ui/Sparkles';
import { NumberTicker } from '@/components/ui/NumberTicker';
import { Badge } from '@/components/ui/Badge';
import { RippleButton } from '@/components/ui/RippleButton';
import { GlowCard } from '@/components/ui/GlowCard';
import { DashboardBackground } from '@/components/ui/DashboardBackground';
import {
  Package, TrendingUp, Users, Leaf, Clock, ArrowRight,
  AlertTriangle, CheckCircle, Truck, MapPin, Star,
  Calendar, Zap, Target, Award, BarChart3, Plus,
  ChevronRight, Heart, Shield, Globe,
} from 'lucide-react';

type ViewType = 'dashboard' | 'inventory' | 'feed' | 'claims' | 'map' | 'impact';

const DASHBOARD_QUERY = `
  query {
    me { id name email role address lat lng phone cnpj category verified joinedAt }
    donations { id donorId title description category weightKg quantity expiryDate status urgencyLevel claimedByNgoId claimedAt deliveredAt imageEmoji portionsEstimate createdAt }
    myClaims { id donationId ngoId donorId claimedAt confirmedAt deliveredAt weightKg status }
    users { id name email role address lat lng phone cnpj category verified joinedAt }
  }
`;

export function DashboardLayout() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const hasHydrated = useFoodBridgeStore((s) => s._hasHydrated);
  const setCurrentUser = useFoodBridgeStore((s) => s.setCurrentUser);
  const setDonations = useFoodBridgeStore((s) => s.setDonations);
  const setClaims = useFoodBridgeStore((s) => s.setClaims);
  const setUsers = useFoodBridgeStore((s) => s.setUsers);
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (hasHydrated && !currentUser) {
      window.location.href = '/';
    }
  }, [hasHydrated, currentUser]);

  useEffect(() => {
    if (!hasHydrated || !currentUser) return;

    graphqlFetch<any>(DASHBOARD_QUERY)
      .then((data) => {
        setDonations(data.donations ?? []);
        setClaims(data.myClaims ?? []);
        setUsers(
          (data.users ?? []).map((u: any) => ({
            ...u,
            avatar: u.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase(),
          }))
        );
        if (data.me) {
          setCurrentUser({
            ...currentUser,
            ...data.me,
            avatar: data.me.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase(),
          });
        }
      })
      .catch(console.error)
      .finally(() => setDataLoading(false));
  }, [hasHydrated]);

  if (!hasHydrated) return null;
  if (!currentUser) return null;

  if (dataLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Carregando dados...</p>
        </div>
      </div>
    );
  }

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
    <div className="min-h-screen bg-slate-50 relative">
      <DashboardBackground variant={currentUser.role === 'DONOR' ? 'donor' : 'ngo'} />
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
        <main className="pt-16 min-h-screen relative z-10">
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
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  if (isDonor) {
    const activeDonations = donations.filter((d) => d.status === 'AVAILABLE' && d.donorId === currentUser.id);
    const deliveredDonations = donations.filter((d) => d.status === 'DELIVERED' && d.donorId === currentUser.id);
    const totalKg = deliveredDonations.reduce((sum, d) => sum + d.weightKg, 0);
    const co2Saved = totalKg * 2.5;
    const portions = totalKg * 2;
    const urgentItems = activeDonations.filter((d) => d.urgencyLevel === 'HIGH');

    return (
      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Welcome Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 p-6 sm:p-8 mb-8">
          <SparklesEffect density={20} speed="slow" maxSize={2} color="rgba(255,255,255,0.4)" />
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="gradient" size="sm">
                  <Shield className="w-3 h-3" /> Conta Verificada
                </Badge>
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                {greeting}, {currentUser.name.split(' ')[0]}! 👋
              </h1>
              <p className="text-green-100 mt-1 text-sm sm:text-base">
                Você tem <strong className="text-white">{activeDonations.length} doações ativas</strong> e{' '}
                <strong className="text-white">{urgentItems.length} item urgente</strong> aguardando resgate.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 text-center">
                <p className="text-xs text-green-100">Hoje</p>
                <p className="text-lg font-display font-bold text-white">
                  {new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 text-center">
                <p className="text-xs text-green-100">Streak</p>
                <p className="text-lg font-display font-bold text-white">🔥 7d</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <GlowCard glowColor="rgba(34,197,94,0.08)" className="animate-slide-in-up" style={{ animationDelay: '0ms' }}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-500">Doações Ativas</span>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-200">
                  <Package className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-display font-extrabold text-slate-900">
                <NumberTicker value={activeDonations.length} />
              </p>
              <div className="flex items-center gap-1 mt-2">
                <TrendingUp className="w-3.5 h-3.5 text-green-500" />
                <span className="text-xs font-medium text-green-600">+2 esta semana</span>
              </div>
            </div>
          </GlowCard>

          <GlowCard glowColor="rgba(59,130,246,0.08)" className="animate-slide-in-up" style={{ animationDelay: '100ms' }}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-500">Kg Doados</span>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-200">
                  <Target className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-display font-extrabold text-slate-900">
                <NumberTicker value={totalKg} suffix=" kg" />
              </p>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-xs font-medium text-slate-400">Total acumulado</span>
              </div>
            </div>
          </GlowCard>

          <GlowCard glowColor="rgba(16,185,129,0.08)" className="animate-slide-in-up" style={{ animationDelay: '200ms' }}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-500">CO₂ Evitado</span>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-200">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-display font-extrabold text-slate-900">
                <NumberTicker value={Math.round(co2Saved)} suffix=" kg" />
              </p>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-xs font-medium text-slate-400">≈ {Math.round(co2Saved / 20)} árvores plantadas</span>
              </div>
            </div>
          </GlowCard>

          <GlowCard glowColor="rgba(99,102,241,0.08)" className="animate-slide-in-up" style={{ animationDelay: '300ms' }}>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-500">Pessoas Impactadas</span>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                  <Users className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-3xl font-display font-extrabold text-slate-900">
                <NumberTicker value={portions} />
              </p>
              <div className="flex items-center gap-1 mt-2">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-medium text-amber-600">Top 10% doadores</span>
              </div>
            </div>
          </GlowCard>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <GlowCard>
              <div className="p-6">
                <h3 className="font-display font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-500" /> Ações Rápidas
                </h3>
                <div className="space-y-3">
                  <RippleButton
                    onClick={() => {
                      const btn = document.querySelector('[data-action="new-donation"]') as HTMLElement;
                      btn?.click();
                    }}
                    className="w-full h-12 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-green-200"
                  >
                    <Plus className="w-4 h-4" /> Nova Doação
                  </RippleButton>
                  <button className="w-full h-12 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-all">
                    <BarChart3 className="w-4 h-4" /> Ver Relatório ESG
                  </button>
                  <button className="w-full h-12 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-all">
                    <MapPin className="w-4 h-4" /> Ver no Mapa
                  </button>
                </div>

                {/* Mini Goal Progress */}
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-600">Meta Semanal</span>
                    <span className="text-xs font-mono font-bold text-green-600">3/5 doações</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full transition-all duration-1000"
                      style={{ width: '60%' }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Faltam 2 doações para atingir a meta</p>
                </div>
              </div>
            </GlowCard>
          </div>

          {/* Active Donations Preview */}
          <div className="lg:col-span-2">
            <GlowCard>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                    <Package className="w-5 h-5 text-green-600" /> Doações Ativas
                  </h3>
                  <Badge variant="success" size="sm" dot>{activeDonations.length} ativas</Badge>
                </div>
                {activeDonations.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-3">📦</div>
                    <p className="text-sm text-slate-500">Nenhuma doação ativa no momento</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeDonations.slice(0, 4).map((d) => {
                      const expiryMs = new Date(d.expiryDate).getTime() - Date.now();
                      const hoursLeft = Math.max(0, Math.round(expiryMs / 3600000));
                      const urgencyColor = d.urgencyLevel === 'HIGH' ? 'border-l-red-500' : d.urgencyLevel === 'MEDIUM' ? 'border-l-amber-400' : 'border-l-slate-300';
                      const urgencyBg = d.urgencyLevel === 'HIGH' ? 'bg-red-50' : d.urgencyLevel === 'MEDIUM' ? 'bg-amber-50' : 'bg-slate-50';
                      const urgencyText = d.urgencyLevel === 'HIGH' ? 'text-red-700' : d.urgencyLevel === 'MEDIUM' ? 'text-amber-700' : 'text-slate-600';

                      return (
                        <div key={d.id} className={`flex items-center gap-4 p-4 rounded-xl border border-slate-100 border-l-4 ${urgencyColor} hover:bg-slate-50 transition-all group`}>
                          <div className={`w-12 h-12 rounded-xl ${urgencyBg} flex items-center justify-center text-xl flex-shrink-0`}>
                            {d.imageEmoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">{d.title}</p>
                            <p className="text-xs text-slate-500">{d.category} · {d.weightKg}kg · {d.quantity}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full ${urgencyBg} ${urgencyText}`}>
                              <Clock className="w-3 h-3" />
                              {hoursLeft}h
                            </span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </GlowCard>
          </div>
        </div>

        {/* Recent Activity Timeline */}
        <GlowCard>
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-slate-400" /> Linha do Tempo
              </h3>
              <Badge variant="default" size="sm">Últimas atividades</Badge>
            </div>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-200" />
              <div className="space-y-6">
                <RecentActivity />
              </div>
            </div>
          </div>
        </GlowCard>
      </div>
    );
  }

  // NGO View
  const available = donations.filter((d) => d.status === 'AVAILABLE');
  const inProgress = claims.filter(
    (c) => c.ngoId === currentUser.id && (c.status === 'CLAIMED' || c.status === 'IN_TRANSIT')
  );
  const deliveredClaims = claims.filter((c) => c.ngoId === currentUser.id && c.status === 'DELIVERED');
  const totalPortions = deliveredClaims.reduce((sum, c) => sum + c.weightKg * 2, 0);
  const totalKgNgo = deliveredClaims.reduce((sum, c) => sum + c.weightKg, 0);
  const urgentAvailable = available.filter((d) => d.urgencyLevel === 'HIGH');

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 p-6 sm:p-8 mb-8">
        <SparklesEffect density={20} speed="slow" maxSize={2} color="rgba(255,255,255,0.4)" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="gradient" size="sm">
                <Heart className="w-3 h-3" /> ONG Parceira
              </Badge>
            </div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              {greeting}, {currentUser.name.split(' ')[0]}! 🤝
            </h1>
            <p className="text-indigo-100 mt-1 text-sm sm:text-base">
              <strong className="text-white">{urgentAvailable.length} doações urgentes</strong> esperando resgate.{' '}
              <strong className="text-white">{inProgress.length} coletas</strong> em andamento.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 text-center">
              <p className="text-xs text-indigo-100">Hoje</p>
              <p className="text-lg font-display font-bold text-white">
                {new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3 text-center">
              <p className="text-xs text-indigo-100">Impacto</p>
              <p className="text-lg font-display font-bold text-white">🌟 {totalPortions}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <GlowCard glowColor="rgba(99,102,241,0.08)" className="animate-slide-in-up" style={{ animationDelay: '0ms' }}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-500">Disponíveis</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-200">
                <Package className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-display font-extrabold text-slate-900">
              <NumberTicker value={available.length} />
            </p>
            <div className="flex items-center gap-1 mt-2">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              <span className="text-xs font-medium text-red-600">{urgentAvailable.length} urgentes</span>
            </div>
          </div>
        </GlowCard>

        <GlowCard glowColor="rgba(245,158,11,0.08)" className="animate-slide-in-up" style={{ animationDelay: '100ms' }}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-500">Em Andamento</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-200">
                <Truck className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-display font-extrabold text-slate-900">
              <NumberTicker value={inProgress.length} />
            </p>
            <div className="flex items-center gap-1 mt-2">
              <span className="text-xs font-medium text-slate-400">
                {inProgress.filter((c) => c.status === 'CLAIMED').length} a retirar
              </span>
            </div>
          </div>
        </GlowCard>

        <GlowCard glowColor="rgba(34,197,94,0.08)" className="animate-slide-in-up" style={{ animationDelay: '200ms' }}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-500">Kg Recebidos</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-200">
                <Target className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-display font-extrabold text-slate-900">
              <NumberTicker value={totalKgNgo} suffix=" kg" />
            </p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="w-3.5 h-3.5 text-green-500" />
              <span className="text-xs font-medium text-green-600">+{totalKgNgo * 2.5}kg CO₂</span>
            </div>
          </div>
        </GlowCard>

        <GlowCard glowColor="rgba(99,102,241,0.08)" className="animate-slide-in-up" style={{ animationDelay: '300ms' }}>
          <div className="p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-slate-500">Pessoas Alimentadas</span>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-200">
                <Users className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-3xl font-display font-extrabold text-slate-900">
              <NumberTicker value={totalPortions} />
            </p>
            <div className="flex items-center gap-1 mt-2">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs font-medium text-amber-600">Impacto social real</span>
            </div>
          </div>
        </GlowCard>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <GlowCard glowColor="rgba(99,102,241,0.08)">
            <div className="p-6">
              <h3 className="font-display font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> Ações Rápidas
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => document.querySelector('[data-view="feed"]')?.dispatchEvent(new Event('click'))}
                  className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200"
                >
                  <Globe className="w-4 h-4" /> Ver Doações Disponíveis
                </button>
                <button className="w-full h-12 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-all">
                  <MapPin className="w-4 h-4" /> Abrir Mapa
                </button>
                <button className="w-full h-12 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-all">
                  <BarChart3 className="w-4 h-4" /> Meu Impacto
                </button>
              </div>

              {/* NGO Goal */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-600">Meta Mensal</span>
                  <span className="text-xs font-mono font-bold text-indigo-600">{deliveredClaims.length}/10 claims</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000"
                    style={{ width: `${Math.min(deliveredClaims.length * 10, 100)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2">{Math.max(10 - deliveredClaims.length, 0)} claims restantes para a meta</p>
              </div>
            </div>
          </GlowCard>
        </div>

        {/* Urgent Donations */}
        <div className="lg:col-span-2">
          <GlowCard glowColor="rgba(239,68,68,0.05)">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" /> Doações Urgentes
                </h3>
                <Badge variant="error" size="sm" dot>{urgentAvailable.length} urgentes</Badge>
              </div>
              {urgentAvailable.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-3">✅</div>
                  <p className="text-sm text-slate-500">Nenhuma doação urgente no momento</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {urgentAvailable.map((d) => {
                    const donor = users.find((u) => u.id === d.donorId);
                    const expiryMs = new Date(d.expiryDate).getTime() - Date.now();
                    const hoursLeft = Math.max(0, Math.round(expiryMs / 3600000));

                    return (
                      <div key={d.id} className="flex items-center gap-4 p-4 rounded-xl border border-red-100 border-l-4 border-l-red-500 bg-red-50/30 hover:bg-red-50/60 transition-all group">
                        <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-xl flex-shrink-0 animate-pulse">
                          {d.imageEmoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{d.title}</p>
                          <p className="text-xs text-slate-500">{donor?.name} · {d.weightKg}kg · {d.quantity}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-red-100 text-red-700">
                            <Clock className="w-3 h-3" />
                            {hoursLeft}h
                          </span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </GlowCard>
        </div>
      </div>

      {/* Active Claims */}
      {inProgress.length > 0 && (
        <GlowCard className="mb-8">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-500" /> Coletas em Andamento
              </h3>
              <Badge variant="warning" size="sm">{inProgress.length} ativas</Badge>
            </div>
            <div className="space-y-3">
              {inProgress.map((c) => {
                const donation = donations.find((d) => d.id === c.donationId);
                const donor = users.find((u) => u.id === c.donorId);
                const isTransit = c.status === 'IN_TRANSIT';

                return (
                  <div key={c.id} className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isTransit ? 'bg-amber-100' : 'bg-indigo-100'}`}>
                      {isTransit ? <Truck className="w-5 h-5 text-amber-600" /> : <CheckCircle className="w-5 h-5 text-indigo-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {donation?.title || 'Item'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {donor?.name} · {c.weightKg}kg
                      </p>
                    </div>
                    <Badge variant={isTransit ? 'warning' : 'info'} size="sm">
                      {isTransit ? 'Em Trânsito' : 'Reivindicado'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        </GlowCard>
      )}

      {/* Recent Activity Timeline */}
      <GlowCard>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" /> Linha do Tempo
            </h3>
            <Badge variant="default" size="sm">Últimas atividades</Badge>
          </div>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-slate-200" />
            <div className="space-y-6">
              <RecentActivity />
            </div>
          </div>
        </div>
      </GlowCard>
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
    icon: React.ReactNode;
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
      icon: <Package className="w-3.5 h-3.5 text-green-600" />,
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
      icon: <CheckCircle className="w-3.5 h-3.5 text-indigo-600" />,
    });
    if (c.confirmedAt) {
      events.push({
        id: `evt-transit-${c.id}`,
        type: 'transit',
        title: 'Em trânsito',
        description: `${ngo?.name || 'ONG'} está a caminho para buscar ${c.weightKg}kg`,
        timestamp: c.confirmedAt,
        color: 'bg-amber-500',
        icon: <Truck className="w-3.5 h-3.5 text-amber-600" />,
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
        icon: <Award className="w-3.5 h-3.5 text-slate-600" />,
      });
    }
  });

  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const recent = events.slice(0, 6);

  return recent.map((event, i) => (
    <div key={event.id} className="relative flex items-start gap-4 pl-10 animate-slide-in-up" style={{ animationDelay: `${i * 75}ms` }}>
      <div className={`absolute left-2.5 w-3 h-3 rounded-full ${event.color} ring-4 ring-white mt-1.5`} />
      <div className="flex-1 min-w-0 bg-slate-50 rounded-xl p-4 hover:bg-slate-100 transition-colors">
        <div className="flex items-center gap-2 mb-1">
          {event.icon}
          <p className="text-sm font-semibold text-slate-900">{event.title}</p>
        </div>
        <p className="text-xs text-slate-500">{event.description}</p>
        <p className="text-xs font-mono text-slate-400 mt-2">{formatTimeAgo(event.timestamp)}</p>
      </div>
    </div>
  ));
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
