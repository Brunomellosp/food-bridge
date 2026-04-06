import { useState } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { haversine, formatDistance, estimateDriveTime } from '@/utils/haversine';
import { StatusBadge, UrgencyBadge } from '@/components/shared/StatusBadge';
import { MapPin, Clock, Users, Loader2, Map as MapIcon, Search, ChevronDown, ArrowUpDown } from 'lucide-react';
import type { FoodCategory } from '@/data/mockDb';

const categories: FoodCategory[] = [
  'Padaria & Confeitaria',
  'Frutas & Verduras',
  'Laticínios',
  'Refeições Prontas',
  'Grãos & Cereais',
  'Carnes & Proteínas',
  'Bebidas',
];

const urgencyOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };

export function DonationFeed() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const donations = useFoodBridgeStore((s) => s.donations);
  const users = useFoodBridgeStore((s) => s.users);
  const claimDonation = useFoodBridgeStore((s) => s.claimDonation);
  const claimingDonations = useFoodBridgeStore((s) =>
    s.donations.filter((d) => d.status === 'CLAIMING').map((d) => d.id)
  );

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState<'urgency' | 'distance' | 'expiry'>('urgency');
  const [claimingMap, setClaimingMap] = useState<Record<string, boolean>>({});

  if (!currentUser) return null;

  const available = donations.filter((d) => d.status === 'AVAILABLE');

  const filtered = available.filter((d) => {
    if (search && !d.title.toLowerCase().includes(search.toLowerCase()) && !d.category.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory && d.category !== filterCategory) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'urgency') {
      const ua = urgencyOrder[a.urgencyLevel];
      const ub = urgencyOrder[b.urgencyLevel];
      if (ua !== ub) return ua - ub;
      return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
    }
    if (sortBy === 'distance') {
      const distA = haversine(currentUser.lat, currentUser.lng, a.weightKg > 0 ? a.weightKg : 0, 0);
      const donorA = users.find((u) => u.id === a.donorId);
      const donorB = users.find((u) => u.id === b.donorId);
      if (!donorA || !donorB) return 0;
      const da = haversine(currentUser.lat, currentUser.lng, donorA.lat, donorA.lng);
      const db = haversine(currentUser.lat, currentUser.lng, donorB.lat, donorB.lng);
      return da - db;
    }
    return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
  });

  const handleClaim = async (donationId: string) => {
    setClaimingMap((prev) => ({ ...prev, [donationId]: true }));
    await claimDonation(donationId, currentUser.id);
    setClaimingMap((prev) => {
      const next = { ...prev };
      delete next[donationId];
      return next;
    });
  };

  const isClaimedByMe = (d: typeof sorted[0]) => d.claimedByNgoId === currentUser.id;
  const isClaimedByOther = (d: typeof sorted[0]) => d.claimedByNgoId && d.claimedByNgoId !== currentUser.id;

  if (sorted.length === 0) {
    return (
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h2 className="font-display font-bold text-xl text-slate-900">Doações Disponíveis</h2>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
          <div className="text-5xl mb-4 animate-pulse">🍽️</div>
          <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Nenhuma doação disponível no momento</h3>
          <p className="text-sm text-slate-500">Você será notificado quando novos itens aparecerem.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="font-display font-bold text-xl text-slate-900">Doações Disponíveis</h2>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por título ou categoria..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            aria-label="Buscar doações"
          />
        </div>
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="pl-4 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            aria-label="Ordenar por"
          >
            <option value="urgency">Ordenar: Urgência</option>
            <option value="distance">Ordenar: Distância</option>
            <option value="expiry">Ordenar: Validade</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="pl-4 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
            aria-label="Filtrar por categoria"
          >
            <option value="">Filtrar: Categoria</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Feed */}
      <div className="space-y-4">
        {sorted.map((d) => {
          const donor = users.find((u) => u.id === d.donorId);
          const dist = donor ? haversine(currentUser.lat, currentUser.lng, donor.lat, donor.lng) : 0;
          const driveTime = estimateDriveTime(dist);
          const expiryMs = new Date(d.expiryDate).getTime() - Date.now();
          const hoursLeft = Math.max(0, Math.round(expiryMs / 3600000));
          const minsLeft = Math.max(0, Math.round(expiryMs / 60000));
          const expiryText = hoursLeft > 0 ? `Expira em ${hoursLeft}h` : `Expira em ${minsLeft}min`;

          const borderClass = d.urgencyLevel === 'HIGH'
            ? 'border-l-4 border-l-red-500'
            : d.urgencyLevel === 'MEDIUM'
            ? 'border-l-4 border-l-amber-400'
            : 'border-l-4 border-l-slate-300';

          const isClaiming = claimingMap[d.id] || claimingDonations.includes(d.id);
          const claimedByMe = isClaimedByMe(d);
          const claimedByOther = isClaimedByOther(d);

          return (
            <div
              key={d.id}
              className={`bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all p-5 ${borderClass} ${d.urgencyLevel === 'HIGH' ? 'animate-pulse-urgent' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{d.imageEmoji}</span>
                  <div>
                    <h3 className="font-semibold text-slate-900">{d.title}</h3>
                    <p className="text-sm text-slate-500">{d.category} — {d.quantity}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <UrgencyBadge level={d.urgencyLevel} />
                  <StatusBadge status="AVAILABLE" />
                </div>
              </div>

              <div className="text-right mb-3">
                <span className="text-lg font-display font-bold text-slate-900">{d.weightKg} kg</span>
              </div>

              <div className="space-y-2 text-sm text-slate-600 mb-4">
                {donor && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                    <span>{donor.name} — {formatDistance(dist)} · {driveTime} de carro</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>Validade: {new Date(d.expiryDate).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} ({expiryText})</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span>Estimativa: ~{d.portionsEstimate} porções</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-indigo-600 transition-colors">
                  <MapIcon className="w-4 h-4" /> Ver no mapa
                </button>

                {claimedByMe ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-100 text-green-700 border border-green-300 text-sm font-medium cursor-default">
                    ✓ Reivindicado
                  </span>
                ) : claimedByOther ? (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-400 text-sm font-medium cursor-not-allowed">
                    Indisponível
                  </span>
                ) : (
                  <button
                    onClick={() => handleClaim(d.id)}
                    disabled={isClaiming}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      isClaiming
                        ? 'bg-indigo-400 text-white cursor-wait'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {isClaiming ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" /> Reservando…
                      </>
                    ) : (
                      <>Reivindicar →</>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
