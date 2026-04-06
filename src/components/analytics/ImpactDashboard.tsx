import { useState, useEffect, useRef } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { kgToCO2, kgToPortions, formatMetric } from '@/utils/impactCalculator';
import { CsrReceiptModal } from '@/components/analytics/CsrReceiptModal';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, ReferenceLine,
} from 'recharts';
import { FileText, Download } from 'lucide-react';

const BAR_COLORS = ['#22c55e', '#16a34a'];
const PIE_COLORS = ['#22c55e', '#6366f1', '#f59e0b', '#94a3b8'];
const PIE_LABELS = ['Disponível', 'Reivindicado', 'Em Trânsito', 'Entregue'];
const LINE_COLOR = '#6366f1';

const categoryShort: Record<string, string> = {
  'Padaria & Confeitaria': 'Padaria',
  'Frutas & Verduras': 'Frutas',
  'Laticínios': 'Laticínios',
  'Refeições Prontas': 'Refeições',
  'Grãos & Cereais': 'Grãos',
  'Carnes & Proteínas': 'Carnes',
  'Bebidas': 'Bebidas',
};

const daysOfWeek = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const timeSlots = ['Manhã', 'Tarde', 'Noite'];

function AnimatedCounter({ target, duration = 800 }: { target: number; duration?: number }) {
  const [value, setValue] = useState(0);
  const ref = useRef(0);

  useEffect(() => {
    const start = Date.now();
    const animate = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [target, duration]);

  return <>{formatMetric(value)}</>;
}

export function ImpactDashboard() {
  const currentUser = useFoodBridgeStore((s) => s.currentUser);
  const donations = useFoodBridgeStore((s) => s.donations);
  const claims = useFoodBridgeStore((s) => s.claims);
  const [showReceipt, setShowReceipt] = useState(false);

  if (!currentUser) return null;

  const relevantDonations = currentUser.role === 'DONOR'
    ? donations.filter((d) => d.donorId === currentUser.id)
    : donations;

  const delivered = relevantDonations.filter((d) => d.status === 'DELIVERED');
  const totalKg = delivered.reduce((sum, d) => sum + d.weightKg, 0);
  const totalCO2 = kgToCO2(totalKg);
  const totalPortions = kgToPortions(totalKg);
  const completedCount = delivered.length;

  // Bar chart data: kg by category
  const categoryData = Object.entries(categoryShort).map(([full, short]) => {
    const kg = relevantDonations
      .filter((d) => d.category === full)
      .reduce((sum, d) => sum + d.weightKg, 0);
    return { name: short, kg, co2: kgToCO2(kg) };
  });

  // Line chart data: last 7 days
  const lineData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toISOString().split('T')[0];
    const count = relevantDonations.filter((d) => d.createdAt.startsWith(dateStr)).length;
    return {
      day: date.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3),
      count,
    };
  });

  // Pie chart data
  const statusCounts = [
    { name: 'Disponível', value: relevantDonations.filter((d) => d.status === 'AVAILABLE').length },
    { name: 'Reivindicado', value: relevantDonations.filter((d) => d.status === 'CLAIMED').length },
    { name: 'Em Trânsito', value: relevantDonations.filter((d) => d.status === 'IN_TRANSIT').length },
    { name: 'Entregue', value: relevantDonations.filter((d) => d.status === 'DELIVERED').length },
  ].filter((s) => s.value > 0);

  // Heatmap data
  const heatmapData = daysOfWeek.map((day) => {
    const row: Record<string, number> = { day };
    timeSlots.forEach((slot) => {
      row[slot] = Math.floor(Math.random() * 8) + 1;
    });
    return row;
  });

  const heatColor = (v: number) => {
    if (v >= 7) return 'bg-green-600';
    if (v >= 5) return 'bg-green-500';
    if (v >= 3) return 'bg-green-400';
    if (v >= 2) return 'bg-green-300';
    return 'bg-green-200';
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h2 className="font-display font-bold text-xl text-slate-900">Painel de Impacto ESG</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowReceipt(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors"
          >
            <FileText className="w-4 h-4" /> Gerar Relatório CSR
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-500">Total Doado</span>
            <span className="text-2xl">⚖️</span>
          </div>
          <p className="text-2xl font-display font-extrabold text-green-600">
            <AnimatedCounter target={totalKg} />
          </p>
          <p className="text-xs text-slate-400 mt-1">kg</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-500">Emissões Evitadas</span>
            <span className="text-2xl">🌱</span>
          </div>
          <p className="text-2xl font-display font-extrabold text-emerald-600">
            <AnimatedCounter target={Math.round(totalCO2)} />
          </p>
          <p className="text-xs text-slate-400 mt-1">kg CO₂</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-500">Pessoas Alimentadas</span>
            <span className="text-2xl">👥</span>
          </div>
          <p className="text-2xl font-display font-extrabold text-blue-600">
            <AnimatedCounter target={totalPortions} />
          </p>
          <p className="text-xs text-slate-400 mt-1">porções</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-slate-500">Doações Concluídas</span>
            <span className="text-2xl">✅</span>
          </div>
          <p className="text-2xl font-display font-extrabold text-slate-700">
            <AnimatedCounter target={completedCount} />
          </p>
          <p className="text-xs text-slate-400 mt-1">entregues</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Bar Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-900 mb-4">Kg Doados por Categoria</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                formatter={(value: number, name: string, props: unknown) => {
                  const p = props as { payload: { kg: number; co2: number } };
                  return [`${value} kg`, 'Peso'];
                }}
              />
              <Bar dataKey="kg" fill="#22c55e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-900 mb-4">Doações ao Longo do Tempo</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
              <ReferenceLine y={5} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Meta', position: 'right', fontSize: 10, fill: '#94a3b8' }} />
              <Line type="monotone" dataKey="count" stroke={LINE_COLOR} strokeWidth={2} dot={{ fill: LINE_COLOR, r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-900 mb-4">Status das Doações</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={statusCounts}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {statusCounts.map((_, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap justify-center gap-3 mt-2">
            {statusCounts.map((s, i) => (
              <span key={s.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                {s.name} ({s.value})
              </span>
            ))}
          </div>
        </div>

        {/* Heatmap */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-display font-bold text-sm text-slate-900 mb-4">Distribuição Temporal das Doações</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left text-xs font-semibold text-slate-500 pb-2"></th>
                  {timeSlots.map((s) => (
                    <th key={s} className="text-center text-xs font-semibold text-slate-500 pb-2">{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {heatmapData.map((row) => (
                  <tr key={row.day}>
                    <td className="text-xs font-medium text-slate-600 py-1 pr-2">{row.day}</td>
                    {timeSlots.map((slot) => (
                      <td key={slot} className="p-1">
                        <div className={`rounded-lg ${heatColor(row[slot] as number)} h-8 flex items-center justify-center text-white text-xs font-mono`}>
                          {row[slot]}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <CsrReceiptModal isOpen={showReceipt} onClose={() => setShowReceipt(false)} />
    </div>
  );
}
