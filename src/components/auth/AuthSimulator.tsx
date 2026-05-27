import { useState, useEffect, useRef } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { donorCategories, ngoCategories } from '@/data/categories';
import {
  ArrowRight, Leaf, Shield, Building2, CheckCircle,
  Menu, X, TrendingUp, MapPin,
  ChevronRight, Sparkles, Target, BarChart3,
  Heart, Globe, Zap, Star,
  Users, Package, Receipt, Megaphone, Route, GitCommit, Bell,
  Lock, EyeOff,
} from 'lucide-react';
import { Sparkles as SparklesEffect } from '@/components/ui/Sparkles';
import { BentoGrid, BentoCard } from '@/components/ui/BentoGrid';
import { Marquee } from '@/components/ui/Marquee';
import { GlowCard } from '@/components/ui/GlowCard';
import { TextShimmer } from '@/components/ui/TextShimmer';
import { RippleButton } from '@/components/ui/RippleButton';
import { AuthButton } from '@/components/ui/AuthButton';
import { NumberTicker } from '@/components/ui/NumberTicker';
import { Badge } from '@/components/ui/Badge';
import { AnimatedGradient } from '@/components/ui/AnimatedGradient';
import { TestimonialCard } from '@/components/ui/TestimonialCard';

const FOOD_PREVIEW_ROTATIO_MS = 4500;

interface FoodPreviewItem {
  emoji: string;
  title: string;
  kg: string;
  status: 'Disponível' | 'Urgente' | 'Reservado';
  color: string;
}

const FOOD_PREVIEW_DATA: FoodPreviewItem[] = [
  { emoji: '🍞', title: 'Pão Francês Excedente', kg: '48kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🍱', title: 'Refeições do Buffet', kg: '40kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
  { emoji: '🥬', title: 'Frutas e Verduras', kg: '35kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🧀', title: 'Laticínios', kg: '22kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
  { emoji: '🥖', title: 'Pães Especiais', kg: '18kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🍇', title: 'Uvas e Frutas Vermelhas', kg: '15kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
  { emoji: '🥩', title: 'Carnes Nobres', kg: '25kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
  { emoji: '🍰', title: 'Bolos e Doces', kg: '12kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🥗', title: 'Saladas Prontas', kg: '20kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🍲', title: 'Sopas e Caldos', kg: '30kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
  { emoji: '🥛', title: 'Leites e Bebidas', kg: '28kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🍕', title: 'Pizzas e Massas', kg: '16kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
  { emoji: '🥑', title: 'Abacates e Grãos', kg: '14kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🍎', title: 'Maçãs e Pêras', kg: '19kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🥐', title: 'Croissants e Confeitaria', kg: '10kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
  { emoji: '🍜', title: 'Pratos Quentes', kg: '22kg', status: 'Reservado', color: 'text-amber-600 bg-amber-50' },
  { emoji: '🥦', title: 'Brócolis e Legumes', kg: '17kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
  { emoji: '🧁', title: 'Cupcakes e Muffins', kg: '8kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
];

function useFoodPreviewRotation(intervalMs: number = 4000, itemsPerView: number = 4) {
  const [data, setData] = useState({ items: [] as FoodPreviewItem[], addedWeight: 0 });
  const recent = useRef<string[][]>([]);

  useEffect(() => {
    const update = () => {
      const available = FOOD_PREVIEW_DATA.filter(item => !recent.current.includes(item.title));
      const pool = available.length >= itemsPerView ? available : FOOD_PREVIEW_DATA;
      const selected = [...pool].sort(() => Math.random() - 0.5).slice(0, itemsPerView);

      recent.current = selected.map(item => item.title);
      const weight = selected.reduce((acc, item) => acc + (parseInt(item.kg, 10) || 0), 0);

      setData(prev => ({ items: selected, addedWeight: prev.addedWeight + weight }));
    };

    update();
    const interval = setInterval(update, intervalMs);
    return () => clearInterval(interval);
  }, [intervalMs, itemsPerView]);

  return data;
}

function renderFoodPreviewItem(item: FoodPreviewItem, index: number) {
  return (
    <div key={`${item.title}-${index}`} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
      <span className="text-xl">{item.emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
        <p className="text-xs text-slate-500">{item.kg}</p>
      </div>
      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${item.color}`}>
        {item.status}
      </span>
    </div>
  );
}

export function AuthSimulator() {
  const donations = useFoodBridgeStore((s) => s.donations);

  const [selectedDonor, setSelectedDonor] = useState('');
  const [selectedNgo, setSelectedNgo] = useState('');
  const [animating, setAnimating] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const { items: previewItems, addedWeight } = useFoodPreviewRotation(FOOD_PREVIEW_ROTATIO_MS);

  const [baseTotal] = useState(() => Math.floor(Math.random() * 31) + 15);

  const displayTotal = baseTotal + addedWeight;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalKg = donations.reduce((s, d) => s + d.weightKg, 0);
  const totalPortions = totalKg * 2;
  const totalCO2 = totalKg * 2.5;

  const partners = [
    { name: 'Mercado Bom Preço', emoji: '🏪' },
    { name: 'Restaurante Sabor & Arte', emoji: '🍽️' },
    { name: 'Padaria Central', emoji: '🥐' },
    { name: 'Casa do Pão', emoji: '🤝' },
    { name: 'Banco de Alimentos', emoji: '🏦' },
    { name: 'ONG Raízes', emoji: '🌱' },
    { name: 'Hotel Grand Plaza', emoji: '🏨' },
    { name: 'FreshFoods', emoji: '🥬' },
  ];

  const testimonials = [
    { quote: 'Reduzimos 40% do desperdício no primeiro mês. A plataforma é intuitiva e o impacto é mensurável.', author: 'Carlos Silva', role: 'Gerente — Mercado Bom Preço', avatar: 'CS' },
    { quote: 'Recebemos 200kg de alimentos na primeira semana. Mudou a realidade das famílias que atendemos.', author: 'Ana Oliveira', role: 'Diretora — Casa do Pão', avatar: 'AO' },
    { quote: 'Os relatórios CSR automáticos economizam horas da nossa equipe. Ferramenta essencial.', author: 'Roberto Santos', role: 'CEO — Hotel Grand Plaza', avatar: 'RS' },
    { quote: 'A transparência do processo nos dá confiança. Cada kg resgatado é registrado e auditável.', author: 'Maria Costa', role: 'Coordenadora — ONG Raízes', avatar: 'MC' },
  ];

  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-white/80 backdrop-blur-xl shadow-sm border-b border-slate-200/50' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <a href="#" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20 group-hover:shadow-green-500/40 transition-shadow">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-slate-900">FoodBridge</span>
            </a>
            <div className="hidden md:flex items-center gap-1">
              {['como-funciona', 'impacto', 'recursos', 'depoimentos', 'acessar'].map((id) => (
                <a key={id} href={`#${id}`} className="px-3 py-2 rounded-lg text-sm text-slate-600 hover:text-green-600 hover:bg-green-50 transition-all capitalize">
                  {id.replace('-', ' ')}
                </a>
              ))}
            </div>
            <div className="hidden md:flex items-center gap-3">
              <AuthButton variant="cadastro" size="sm" onClick={() => window.location.href = '/register'} />
              <AuthButton variant="entrar" size="sm" onClick={() => window.location.href = '/login'} />
            </div>
            <button className="md:hidden p-2 rounded-lg hover:bg-slate-100" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Menu">
              {mobileMenuOpen ? <X className="w-5 h-5 text-slate-600" /> : <Menu className="w-5 h-5 text-slate-600" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden bg-white/95 backdrop-blur-xl border-t border-slate-200 shadow-xl animate-slide-in-up">
            <div className="px-4 py-4 space-y-1">
              {['como-funciona', 'impacto', 'recursos', 'depoimentos', 'acessar'].map((id) => (
                <a key={id} href={`#${id}`} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-green-50 hover:text-green-600 transition-colors capitalize">
                  {id.replace('-', ' ')}
                </a>
              ))}
              <AuthButton variant="entrar" size="sm" onClick={() => { window.location.href = '/login'; setMobileMenuOpen(false); }} className="block w-full mt-3">
                Entrar na Plataforma
              </AuthButton>
            </div>
          </div>
        )}
      </nav>

      {/* ===== HERO SECTION ===== */}
      <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        <AnimatedGradient className="opacity-60" colors={['#f0fdf4', '#dcfce7', '#f0fdf4', '#ecfdf5']} speed={4} />
        <SparklesEffect density={40} speed="slow" maxSize={2} color="#22c55e" />
        <div className="absolute top-1/4 right-0 w-[600px] h-[600px] bg-green-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-200/20 rounded-full blur-3xl" />

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #0f172a 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left — Content */}
            <div className="animate-slide-in-up">
              <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm border border-green-200 rounded-full px-4 py-1.5 text-sm font-medium text-green-700 mb-8 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                Plataforma ESG B2B — Demo Interativa
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-slate-900 leading-[1.1] tracking-tight">
                Transforme{' '}
                <TextShimmer duration={4}>
                  excedentes
                </TextShimmer>
                {' '}em impacto social
              </h1>

              <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-xl">
                Conectamos empresas com excedente alimentar a organizações sociais.
                Reduza desperdício, cumpra metas ESG e alimente quem precisa — tudo em uma plataforma.
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <RippleButton
                  onClick={() => window.location.href = '/register'}
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold text-base transition-all shadow-xl shadow-green-600/25 hover:shadow-green-600/40 hover:-translate-y-0.5"
                >
                  Começar Agora <ArrowRight className="w-5 h-5" />
                </RippleButton>
                <a
                  href="#como-funciona"
                  className="ring-2 ring-green-700/50 inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl border border-slate-200 hover:border-slate-300 bg-white/80 backdrop-blur-sm text-slate-700 font-semibold text-base transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-600/40"
                >
                  Como Funciona <ChevronRight className="w-4 h-4" />
                </a>
              </div>

              {/* Social proof */}
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <div className="flex -space-x-2.5">
                  {['MB', 'SA', 'CP', 'SF', 'HG'].map((initials, i) => (
                    <div key={i} className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 border-2 border-white flex items-center justify-center text-white text-[10px] font-bold shadow-md">
                      {initials}
                    </div>
                  ))}
                  <div className="w-9 h-9 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center text-slate-500 text-[10px] font-bold">
                    +7
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="text-sm font-semibold text-slate-700 ml-1">4.9</span>
                </div>
                <p className="text-sm text-slate-500">
                  <strong className="text-slate-700">12+</strong> organizações ativas em SP
                </p>
              </div>
            </div>

            {/* Right — Live Preview */}
            <div className="hidden lg:flex items-center justify-center animate-slide-in-right">
              <div className="relative">
                <div className="min-w-98 bg-white rounded-2xl shadow-xl border border-slate-100 p-6 max-w-md ml-auto">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-bold text-slate-900">Atividade em Tempo Real</h3>
                    <span className="text-xs font-mono text-green-600 bg-green-50 px-2 py-1 rounded-full">● LIVE</span>
                  </div>
                  <div className="space-y-3">
                    {previewItems.map((item, i) => renderFoodPreviewItem(item, i))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <p className="text-xs text-slate-500">Última atualização: agora</p>
                    <button className="text-xs text-green-600 font-semibold hover:text-green-700 flex items-center gap-1">
                      Ver todas <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="absolute shadow-xl shadow-green-500/50 -bottom-14 -left-18 bg-white rounded-xl border border-slate-100 p-4 animate-slide-in-up" style={{ animationDelay: '200ms' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Impacto Total</p>
                      <p className="text-lg font-display font-bold text-slate-900">{displayTotal} kg</p>
                    </div>
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute shadow-cyan-200/40 -top-7 -right-10 bg-white/90 backdrop-blur-sm rounded-xl border border-slate-200 shadow-xl px-3 py-2 animate-float" style={{ animationDelay: '1s' }}>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-xs font-semibold text-slate-700">8 doações ativas</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PARTNER MARQUEE ===== */}
      <section className="py-12 border-y border-slate-100 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
          <p className="text-center text-xs font-semibold text-slate-400 uppercase tracking-widest">Organizações que confiam no FoodBridge</p>
        </div>
        <Marquee speed="slow" pauseOnHover>
          {partners.map((p, i) => (
            <div key={i} className="flex items-center gap-2 px-6 py-3 mx-2 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-default">
              <span className="text-xl">{p.emoji}</span>
              <span className="text-sm font-medium text-slate-700 whitespace-nowrap">{p.name}</span>
            </div>
          ))}
        </Marquee>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section id="impacto" className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="gradient" size="md">Impacto Real</Badge>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-white">
              Números que transformam vidas
            </h2>
            <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto">
              Cada quilograma resgatado é uma refeição garantida e emissões evitadas.
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { value: totalKg, label: 'Kg Resgatados', icon: '📦', suffix: '+' },
              { value: totalPortions, label: 'Pessoas Alimentadas', icon: '👥', suffix: '+' },
              { value: Math.round(totalCO2), label: 'Kg CO₂ Evitados', icon: '🌱', suffix: '+' },
              { value: 12, label: 'Organizações', icon: '🤝', suffix: '' },
            ].map((stat, i) => (
              <div key={i} className="group relative bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 p-6 hover:bg-white/10 hover:border-white/20 transition-all duration-300 animate-slide-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="text-3xl mb-3">{stat.icon}</div>
                <p className="text-3xl sm:text-4xl font-display font-extrabold text-white">
                  <NumberTicker value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-sm text-slate-400 mt-2">{stat.label}</p>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-green-500/0 to-emerald-500/0 group-hover:from-green-500/5 group-hover:to-emerald-500/5 transition-all duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="como-funciona" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="success" size="md" dot>Simples e Eficiente</Badge>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Como Funciona
            </h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              Em três passos simples, conectamos quem tem excedente a quem precisa.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: '📦', title: 'Cadastre o Excedente', desc: 'Empresas registram alimentos disponíveis em segundos — tipo, peso, validade e localização.', color: 'from-orange-500 to-amber-500', shadow: 'shadow-orange-200' },
              { step: '02', icon: '📍', title: 'ONGs Encontram e Reivindicam', desc: 'Organizações próximas veem as doações disponíveis e reivindicam com um clique.', color: 'from-indigo-500 to-purple-500', shadow: 'shadow-indigo-200' },
              { step: '03', icon: '🚚', title: 'Coleta e Entrega', desc: 'A ONG retira o alimento, confirma a entrega e o impacto é calculado automaticamente.', color: 'from-green-500 to-emerald-500', shadow: 'shadow-green-200' },
            ].map((item, i) => (
              <div key={i} className="relative group">
                {i < 2 && (
                  <div className="hidden md:block absolute top-12 -right-4 z-10 text-slate-300">
                    <ArrowRight className="w-8 h-8" />
                  </div>
                )}
                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1">
                  <div className={`inline-flex w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} items-center justify-center text-2xl shadow-lg ${item.shadow} mb-6 group-hover:scale-110 transition-transform`}>
                    {item.icon}
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-mono font-bold text-slate-400">PASSO {item.step}</span>
                  </div>
                  <h3 className="font-display font-bold text-xl text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== BENTO GRID FEATURES ===== */}
      <section id="recursos" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="info" size="md">Recursos</Badge>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Tudo em um só lugar
            </h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              Ferramentas poderosas para doadores e ONGs gerenciarem o ciclo completo de doações.
            </p>
          </div>
          <BentoGrid>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Mapa Interativo de Geolocalização</h3>
              <p className="text-sm text-slate-600">Visualize doadores e ONGs no mapa com geolocalização precisa e filtros por categoria e distância.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mb-4">
                <Route className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Cálculo de Distância e Otimização de Rotas</h3>
              <p className="text-sm text-slate-600">Cálculo automático de distâncias via Haversine e sugestão de rotas otimizadas para coleta.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Controle de Acesso Baseado em Funções (RBAC)</h3>
              <p className="text-sm text-slate-600">Perfis granulares para doadores, ONGs e administradores com acesso seguro e controlado.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center mb-4">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Gestão de Inventário de Excedentes</h3>
              <p className="text-sm text-slate-600">Cadastre e acompanhe excedentes alimentares com controle de validade, peso e categoria.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center mb-4">
                <Receipt className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Geração Automatizada de CSR e Recibos Fiscais</h3>
              <p className="text-sm text-slate-600">Documentos fiscais e relatórios de responsabilidade social gerados automaticamente.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Motor de Reivindicação de Doações em Tempo Real</h3>
              <p className="text-sm text-slate-600">Sistema de claims com reserva otimista e matching inteligente entre doadores e ONGs.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mb-4">
                <Megaphone className="w-6 h-6 text-red-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Broadcast de Necessidades Urgentes</h3>
              <p className="text-sm text-slate-600">Comunique necessidades urgentes para a rede com notificações prioritárias e geolocalização.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center mb-4">
                <GitCommit className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Rastreabilidade do Ciclo de Vida da Doação</h3>
              <p className="text-sm text-slate-600">Acompanhe cada doação do cadastro à entrega com histórico completo e status em tempo real.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center mb-4">
                <Bell className="w-6 h-6 text-rose-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Alertas Transacionais Instantâneos</h3>
              <p className="text-sm text-slate-600">Notificações por email e push para cada etapa — reserva, coleta e entrega confirmada.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Painel de Análise de Impacto ESG</h3>
              <p className="text-sm text-slate-600">Dashboard completo com métricas de impacto ambiental e social para relatórios e auditorias.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-cyan-50 flex items-center justify-center mb-4">
                <Lock className="w-6 h-6 text-cyan-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Segurança de Dados</h3>
              <p className="text-sm text-slate-600">Proteção robusta de dados com criptografia e protocolos de segurança empresarial.</p>
            </BentoCard>
            <BentoCard>
              <div className="w-12 h-12 rounded-xl bg-sky-50 flex items-center justify-center mb-4">
                <EyeOff className="w-6 h-6 text-sky-600" />
              </div>
              <h3 className="font-display font-bold text-lg text-slate-900 mb-2">Privacidade Avançada</h3>
              <p className="text-sm text-slate-600">Controle granular sobre quem vê suas informações, em conformidade com a LGPD.</p>
            </BentoCard>
          </BentoGrid>
        </div>
      </section>

      {/* ===== TESTIMONIALS ===== */}
      <section id="depoimentos" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="warning" size="md" dot>Depoimentos</Badge>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              O que dizem sobre nós
            </h2>
            <p className="mt-4 text-lg text-slate-600">Histórias reais de impacto social e ambiental.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <TestimonialCard key={i} {...t} className="h-64" />
            ))}
          </div>
        </div>
      </section>

      {/* ===== LOGIN SECTION ===== */}
      <section id="acessar" className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-emerald-50" />
        <SparklesEffect density={20} speed="slow" maxSize={2} color="#22c55e" />
        <div className="relative max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="gradient" size="lg">Demo Interativa</Badge>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Selecione seu perfil
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Experimente a plataforma como doador ou ONG — sem necessidade de cadastro.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Donor Card */}
            <GlowCard glowColor="rgba(249,115,22,0.1)" className="border-orange-200 hover:border-orange-400">
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-3xl shadow-xl shadow-orange-200">
                    🏪
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl text-slate-900">Doador</h3>
                    <p className="text-sm text-slate-500">Empresas com excedente</p>
                  </div>
                </div>
                <ul className="space-y-3 mb-6">
                  {[
                    'Cadastre doações em segundos',
                    'Acompanhe impacto ESG em tempo real',
                    'Gere relatórios CSR automaticamente',
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-slate-600">
                      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
                <select
                  value={selectedDonor}
                  onChange={(e) => setSelectedDonor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white appearance-none cursor-pointer"
                  aria-label="Selecionar categoria do doador"
                >
                  <option value="">Selecione uma categoria...</option>
                  {donorCategories.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <AuthButton
                  variant="donor"
                  size="lg"
                  onClick={() => {
                    sessionStorage.setItem('registerType', 'DONOR');
                    sessionStorage.setItem('registerCategory', selectedDonor);
                    window.location.href = '/register';
                  }}
                  disabled={!selectedDonor || animating}
                  rippleColor="rgba(255,255,255,0.3)"
                  className="w-full flex items-center justify-center gap-2"
                >
                  Acessar como Doador <ArrowRight className="w-4 h-4" />
                </AuthButton>
              </div>
            </GlowCard>

            {/* NGO Card */}
            <GlowCard glowColor="rgba(99,102,241,0.1)" className="border-indigo-200 hover:border-indigo-400">
              <div className="p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-3xl shadow-xl shadow-indigo-200">
                    🤝
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-xl text-slate-900">ONG</h3>
                    <p className="text-sm text-slate-500">Organizações sociais</p>
                  </div>
                </div>
                <ul className="space-y-3 mb-6">
                  {[
                    'Encontre doações próximas a você',
                    'Reivindique com um clique',
                    'Acompanhe coleta e entrega',
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm text-slate-600">
                      <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
                <select
                  value={selectedNgo}
                  onChange={(e) => setSelectedNgo(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-white appearance-none cursor-pointer"
                  aria-label="Selecionar categoria da ONG"
                >
                  <option value="">Selecione uma categoria...</option>
                  {ngoCategories.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
                <AuthButton
                  variant="ngo"
                  size="lg"
                  onClick={() => {
                    sessionStorage.setItem('registerType', 'NGO');
                    sessionStorage.setItem('registerCategory', selectedNgo);
                    window.location.href = '/register';
                  }}
                  disabled={!selectedNgo || animating}
                  rippleColor="rgba(255,255,255,0.3)"
                  className="w-full flex items-center justify-center gap-2"
                >
                  Acessar como ONG <ArrowRight className="w-4 h-4" />
                </AuthButton>
              </div>
            </GlowCard>
          </div>
        </div>
      </section>

      {/* ===== CTA BANNER ===== */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto relative overflow-hidden rounded-3xl">
          <div className="absolute inset-0 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600" />
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <SparklesEffect density={15} speed="slow" maxSize={2} color="rgba(255,255,255,0.6)" />
          <div className="relative text-center py-16 px-8">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm text-white/90 mb-6">
              <Heart className="w-4 h-4" /> Faça parte da mudança
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white mb-4">
              Pronto para reduzir o desperdício?
            </h2>
            <p className="text-green-100 text-lg mb-8 max-w-xl mx-auto">
              Junte-se a empresas e ONGs que já estão transformando excedente em impacto social real.
            </p>
            <AuthButton
              variant="cta"
              size="lg"
              onClick={() => document.getElementById('acessar')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2"
            >
              Acessar a Plataforma <ArrowRight className="w-5 h-5" />
            </AuthButton>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-slate-200 bg-slate-50/50 py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="font-display font-bold text-xl text-slate-900">FoodBridge</span>
              </div>
              <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                Plataforma ESG para redução do desperdício alimentar urbano. Conectando excedentes a quem precisa desde 2024.
              </p>
              <div className="flex items-center gap-3 mt-6">
                <Badge variant="success" size="sm">🌱 ESG</Badge>
                <Badge variant="info" size="sm"><Shield className="w-3 h-3" /> LGPD</Badge>
                <Badge variant="warning" size="sm"><Building2 className="w-3 h-3" /> B2B</Badge>
              </div>
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-slate-900 mb-4">Plataforma</h4>
              <ul className="space-y-2">
                {['Dashboard', 'Mapa Interativo', 'Relatórios CSR', 'API (em breve)'].map((item) => (
                  <li key={item}><a href="#" className="text-sm text-slate-500 hover:text-green-600 transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-slate-900 mb-4">Empresa</h4>
              <ul className="space-y-2">
                {['Sobre Nós', 'Blog', 'Carreiras', 'Contato'].map((item) => (
                  <li key={item}><a href="#" className="text-sm text-slate-500 hover:text-green-600 transition-colors">{item}</a></li>
                ))}
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} FoodBridge. Dados simulados para demonstração.
            </p>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              Feito com <Heart className="w-3 h-3 text-red-400 fill-red-400" /> em São Paulo
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
