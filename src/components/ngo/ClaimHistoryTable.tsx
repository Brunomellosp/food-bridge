import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { kgToCO2, kgToPortions, formatMetric } from '@/utils/impactCalculator';
import { Truck, CheckCircle, FileText } from 'lucide-react';

export function ClaimHistoryTable() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const claims = useFoodBridgeStore((s) => s.claims);
  const donations = useFoodBridgeStore((s) => s.donations);
  const users = useFoodBridgeStore((s) => s.users);
  const markInTransit = useFoodBridgeStore((s) => s.markInTransit);
  const markDelivered = useFoodBridgeStore((s) => s.markDelivered);

  if (!currentUser) return null;

  const ngoClaims = claims.filter((c) => c.ngoId === currentUser.id);

  const totalKg = ngoClaims.reduce((sum, c) => sum + c.weightKg, 0);
  const totalPortions = kgToPortions(totalKg);
  const totalCO2 = kgToCO2(totalKg);

  return (
    <div>
      {/* Impact summary */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200 p-4 mb-6">
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <span className="text-slate-600">
            <strong className="text-green-700 font-display font-bold text-lg">{totalKg}</strong> kg recebido
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-slate-600">
            <strong className="text-green-700 font-display font-bold text-lg">~{formatMetric(totalPortions)}</strong> pessoas alimentadas
          </span>
          <span className="text-slate-300">·</span>
          <span className="text-slate-600">
            <strong className="text-green-700 font-display font-bold text-lg">{formatMetric(totalCO2)}</strong> kg CO₂ evitados
          </span>
        </div>
      </div>

      <h2 className="font-display font-bold text-xl text-slate-900 mb-6">Minhas Claims</h2>

      {ngoClaims.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Nenhuma claim ainda</h3>
          <p className="text-sm text-slate-500">Reivindique doações disponíveis para começar.</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden sm:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Item</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Doador</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Peso</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Reivindicado em</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ngoClaims.map((c) => {
                    const donation = donations.find((d) => d.id === c.donationId);
                    const donor = users.find((u) => u.id === c.donorId);
                    return (
                      <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{donation?.imageEmoji || '📦'}</span>
                            <span className="text-sm font-medium text-slate-900">{donation?.title || 'Item removido'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{donor?.name || '—'}</td>
                        <td className="px-4 py-3 text-sm font-mono text-slate-700">{c.weightKg}kg</td>
                        <td className="px-4 py-3 text-sm font-mono text-slate-500">
                          {new Date(c.claimedAt).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                        <td className="px-4 py-3">
                          <ClaimActions claim={c} onTransit={() => markInTransit(c.donationId)} onDeliver={() => markDelivered(c.donationId)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden space-y-3">
            {ngoClaims.map((c) => {
              const donation = donations.find((d) => d.id === c.donationId);
              const donor = users.find((u) => u.id === c.donorId);
              return (
                <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">{donation?.imageEmoji || '📦'}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{donation?.title || 'Item removido'}</p>
                      <p className="text-xs text-slate-500">{donor?.name || '—'}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-mono text-slate-600">{c.weightKg}kg</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <div className="mt-3">
                    <ClaimActions claim={c} onTransit={() => markInTransit(c.donationId)} onDeliver={() => markDelivered(c.donationId)} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function ClaimActions({ claim, onTransit, onDeliver }: { claim: { status: string }; onTransit: () => void; onDeliver: () => void }) {
  if (claim.status === 'CLAIMED') {
    return (
      <button
        onClick={onTransit}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors"
      >
        <Truck className="w-3.5 h-3.5" /> Confirmar Retirada
      </button>
    );
  }
  if (claim.status === 'IN_TRANSIT') {
    return (
      <button
        onClick={onDeliver}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold transition-colors"
      >
        <CheckCircle className="w-3.5 h-3.5" /> Confirmar Entrega
      </button>
    );
  }
  if (claim.status === 'DELIVERED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
        <FileText className="w-3.5 h-3.5" /> Entregue
      </span>
    );
  }
  return null;
}
