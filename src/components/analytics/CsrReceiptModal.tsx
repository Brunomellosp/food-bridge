import { useEffect, useRef } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { kgToCO2, kgToPortions, formatMetric } from '@/utils/impactCalculator';
import { X, Printer, Download } from 'lucide-react';

interface CsrReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CsrReceiptModal({ isOpen, onClose }: CsrReceiptModalProps) {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const donations = useFoodBridgeStore((s) => s.donations);
  const users = useFoodBridgeStore((s) => s.users);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !currentUser) return null;

  const relevantDonations = currentUser.role === 'DONOR'
    ? donations.filter((d) => d.donorId === currentUser.id && d.status === 'DELIVERED')
    : donations.filter((d) => d.status === 'DELIVERED');

  const totalKg = relevantDonations.reduce((sum, d) => sum + d.weightKg, 0);
  const totalCO2 = kgToCO2(totalKg);
  const totalPortions = kgToPortions(totalKg);
  const ngoCount = new Set(relevantDonations.map((d) => d.claimedByNgoId).filter(Boolean)).size;

  const now = new Date();
  const period = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const donorInfo = currentUser.role === 'DONOR' ? currentUser : users.find((u) => u.id === relevantDonations[0]?.donorId);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Relatório de Impacto Socioambiental"
    >
      <div
        className="bg-white rounded-2xl shadow-xl max-w-2xl w-full my-8 animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h2 className="font-display font-bold text-lg text-slate-900">Relatório de Impacto</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100" aria-label="Fechar">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div ref={receiptRef} className="p-6" id="receipt-content">
          {/* Header */}
          <div className="text-center mb-6 pb-6 border-b-2 border-green-600">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 mb-3">
              <span className="text-white text-xl">🌿</span>
            </div>
            <h3 className="font-display font-extrabold text-xl text-green-700">FoodBridge</h3>
            <p className="text-sm font-semibold text-slate-700 mt-1">RELATÓRIO DE IMPACTO SOCIOAMBIENTAL</p>
            {donorInfo && (
              <p className="text-xs font-mono text-slate-400 mt-1">CNPJ: {donorInfo.cnpj} · Período: {period}</p>
            )}
          </div>

          {/* Company info */}
          {donorInfo && (
            <div className="bg-slate-50 rounded-xl p-4 mb-6">
              <p className="text-sm"><strong className="text-slate-700">EMPRESA DOADORA:</strong> <span className="text-slate-600">{donorInfo.name}</span></p>
              <p className="text-sm"><strong className="text-slate-700">ENDEREÇO:</strong> <span className="text-slate-600">{donorInfo.address}</span></p>
              <p className="text-sm"><strong className="text-slate-700">CATEGORIA:</strong> <span className="text-slate-600">{donorInfo.category}</span></p>
            </div>
          )}

          {/* Donations table */}
          <h4 className="font-display font-bold text-sm text-slate-900 mb-3">RESUMO DAS DOAÇÕES</h4>
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Item</th>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Qtd</th>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Peso</th>
                  <th className="text-left px-3 py-2 text-xs font-semibold text-slate-500">Validade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {relevantDonations.map((d) => (
                  <tr key={d.id}>
                    <td className="px-3 py-2">
                      <span className="mr-1">{d.imageEmoji}</span>
                      {d.title}
                    </td>
                    <td className="px-3 py-2 font-mono text-xs">{d.quantity}</td>
                    <td className="px-3 py-2 font-mono text-xs">{d.weightKg}kg</td>
                    <td className="px-3 py-2 text-xs text-slate-500">
                      {new Date(d.expiryDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Impact summary */}
          <div className="bg-green-50 rounded-xl border border-green-200 p-5 mb-6">
            <h4 className="font-display font-bold text-sm text-green-800 mb-3">IMPACTO CALCULADO</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-green-600">Total de alimentos doados</p>
                <p className="text-lg font-display font-extrabold text-green-700">{totalKg} kg</p>
              </div>
              <div>
                <p className="text-xs text-green-600">Emissões de CO₂ evitadas</p>
                <p className="text-lg font-display font-extrabold text-green-700">{formatMetric(Math.round(totalCO2))} kg</p>
              </div>
              <div>
                <p className="text-xs text-green-600">Pessoas beneficiadas (estimativa)</p>
                <p className="text-lg font-display font-extrabold text-green-700">{formatMetric(totalPortions)}</p>
              </div>
              <div>
                <p className="text-xs text-green-600">Organizações atendidas</p>
                <p className="text-lg font-display font-extrabold text-green-700">{ngoCount} ONGs</p>
              </div>
            </div>
          </div>

          {/* Certification */}
          <div className="border border-slate-200 rounded-xl p-5 mb-6 text-center">
            <p className="text-sm font-semibold text-slate-700">CERTIFICAÇÃO PLATAFORMA FOODBRIDGE</p>
            <p className="text-xs text-slate-500 mt-2 max-w-md mx-auto">
              Este relatório certifica a participação no Programa ESG FoodBridge de redução do desperdício alimentar urbano, contribuindo para os Objetivos de Desenvolvimento Sustentável (ODS) da ONU.
            </p>
            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-xs font-mono text-slate-400">Assinatura digital simulada</p>
              <p className="text-xs font-mono text-slate-300">FB-{now.getFullYear()}-{String(now.getMonth() + 1).padStart(2, '0')}-{String(now.getDate()).padStart(2, '0')}-{Math.random().toString(36).slice(2, 8).toUpperCase()}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Printer className="w-4 h-4" /> Imprimir
          </button>
          <button
            onClick={() => {
              handlePrint();
            }}
            className="flex-1 h-12 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" /> Baixar PDF (simulado)
          </button>
        </div>
      </div>
    </div>
  );
}
