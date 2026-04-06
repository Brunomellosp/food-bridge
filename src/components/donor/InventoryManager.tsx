import { useState } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { UrgencyBadge } from '@/components/shared/StatusBadge';
import { DonationFormModal } from '@/components/donor/DonationFormModal';
import { Search, Filter, MoreVertical, Pencil, Truck, Trash2, ChevronDown } from 'lucide-react';
import type { FoodCategory, DonationStatus } from '@/data/mockDb';

const categories: FoodCategory[] = [
  'Padaria & Confeitaria',
  'Frutas & Verduras',
  'Laticínios',
  'Refeições Prontas',
  'Grãos & Cereais',
  'Carnes & Proteínas',
  'Bebidas',
];

const statuses: DonationStatus[] = ['AVAILABLE', 'CLAIMED', 'IN_TRANSIT', 'DELIVERED'];

export function InventoryManager() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const donations = useFoodBridgeStore((s) => s.donations);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [openRowId, setOpenRowId] = useState<string | null>(null);

  if (!currentUser) return null;

  const userDonations = donations.filter((d) => d.donorId === currentUser.id);

  const filtered = userDonations.filter((d) => {
    if (search && !d.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterCategory && d.category !== filterCategory) return false;
    if (filterStatus && d.status !== filterStatus) return false;
    return true;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="font-display font-bold text-xl text-slate-900">Meu Inventário de Excedentes</h2>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors"
        >
          + Nova Doação
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por produto..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            aria-label="Buscar doações"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="pl-10 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            aria-label="Filtrar por categoria"
          >
            <option value="">Todas Categorias</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="pl-4 pr-8 py-2.5 rounded-xl border border-slate-200 text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            aria-label="Filtrar por status"
          >
            <option value="">Todos Status</option>
            {statuses.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
          <div className="text-5xl mb-4">📦</div>
          <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Nenhuma doação cadastrada ainda</h3>
          <p className="text-sm text-slate-500 mb-6">Comece cadastrando seu primeiro excedente alimentar.</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 h-10 px-6 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors"
          >
            + Cadastrar Primeira Doação
          </button>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden sm:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Produto</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Categoria</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Peso</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Qtd</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Validade</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Urgência</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{d.imageEmoji}</span>
                          <div>
                            <p className="text-sm font-medium text-slate-900">{d.title}</p>
                            <p className="text-xs text-slate-500 truncate max-w-[200px]">{d.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{d.category}</td>
                      <td className="px-4 py-3 text-sm font-mono text-slate-700">{d.weightKg}kg</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{d.quantity}</td>
                      <td className="px-4 py-3">
                        <ExpiryDate expiryDate={d.expiryDate} />
                      </td>
                      <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                      <td className="px-4 py-3"><UrgencyBadge level={d.urgencyLevel} /></td>
                      <td className="px-4 py-3">
                        <div className="relative">
                          <button
                            onClick={() => setOpenRowId(openRowId === d.id ? null : d.id)}
                            className="p-1.5 rounded-lg hover:bg-slate-100"
                            aria-label="Ações"
                          >
                            <MoreVertical className="w-4 h-4 text-slate-500" />
                          </button>
                          {openRowId === d.id && (
                            <div className="absolute right-0 top-full mt-1 bg-white rounded-xl border border-slate-200 shadow-lg py-1 w-44 z-10">
                              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                                <Pencil className="w-4 h-4" /> Editar
                              </button>
                              {d.status === 'AVAILABLE' && (
                                <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                                  <Truck className="w-4 h-4" /> Marcar como Entregue
                                </button>
                              )}
                              <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50">
                                <Trash2 className="w-4 h-4" /> Remover
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile cards */}
          <div className="sm:hidden space-y-3">
            {filtered.map((d) => (
              <div key={d.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{d.imageEmoji}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{d.title}</p>
                      <p className="text-xs text-slate-500">{d.category}</p>
                    </div>
                  </div>
                  <UrgencyBadge level={d.urgencyLevel} />
                </div>
                <p className="text-sm text-slate-600 mb-2">{d.weightKg}kg · {d.quantity}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ExpiryDate expiryDate={d.expiryDate} />
                  </div>
                  <StatusBadge status={d.status} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <DonationFormModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}

function ExpiryDate({ expiryDate }: { expiryDate: string }) {
  const date = new Date(expiryDate);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffHours = diffMs / 3600000;

  const colorClass = diffHours < 24 ? 'text-red-600 font-semibold' : diffHours < 72 ? 'text-amber-600' : 'text-slate-600';

  return (
    <span className={`text-sm ${colorClass}`}>
      {date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}, {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
}
