import { useState, useEffect } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import type { User } from '@/data/mockDb';
import {
  ArrowRight, Leaf, Shield, Building2, CheckCircle,
  Menu, X, TrendingUp, Users, MapPin, Clock,
  ChevronDown, Star, ArrowUpRight,
} from 'lucide-react';

export function AuthSimulator() {
  const setCurrentUser = useFoodBridgeStore((s) => s.setCurrentUser);
  const users = useFoodBridgeStore((s) => s.users);
  const donations = useFoodBridgeStore((s) => s.donations);

  const donors = users.filter((u) => u.role === 'DONOR');
  const ngos = users.filter((u) => u.role === 'NGO');

  const [selectedDonor, setSelectedDonor] = useState('');
  const [selectedNgo, setSelectedNgo] = useState('');
  const [animating, setAnimating] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const handleLogin = (user: User) => {
    setAnimating(true);
    setTimeout(() => {
      setCurrentUser(user);
      window.location.href = '/dashboard';
    }, 400);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const totalKg = donations.reduce((s, d) => s + d.weightKg, 0);
  const totalPortions = totalKg * 2;
  const totalCO2 = totalKg * 2.5;

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-green-700">FoodBridge</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#como-funciona" className="text-sm text-slate-600 hover:text-green-600 transition-colors">Como Funciona</a>
              <a href="#impacto" className="text-sm text-slate-600 hover:text-green-600 transition-colors">Impacto</a>
              <a href="#recursos" className="text-sm text-slate-600 hover:text-green-600 transition-colors">Recursos</a>
              <a href="#acessar" className="text-sm text-slate-600 hover:text-green-600 transition-colors">Acessar</a>
            </div>
            <div className="hidden md:flex items-center gap-3">
                              <a href="#acessar" className="pt-2 h-9 px-4 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors">
                Entrar na Plataforma
              </a>
            </div>
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-slate-600" /> : <Menu className="w-5 h-5 text-slate-600" />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 shadow-lg animate-slide-in-up">
            <div className="px-4 py-4 space-y-2">
              {['como-funciona', 'impacto', 'recursos', 'acessar'].map((id) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 capitalize"
                >
                  {id.replace('-', ' ')}
                </a>
              ))}
              <a
                href="#acessar"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center h-10 rounded-lg bg-green-600 text-white text-sm font-semibold"
              >
                Entrar na Plataforma
              </a>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-emerald-50" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-green-100 rounded-full blur-3xl opacity-40" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-emerald-100 rounded-full blur-3xl opacity-30" />
        <div className="relative max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-in-up">
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Plataforma ESG B2B
              </div>
              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-slate-900 leading-tight">
                Transforme{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-500">
                  excedentes
                </span>{' '}
                em impacto social
              </h1>
              <p className="mt-6 text-lg text-slate-600 leading-relaxed max-w-xl">
                Conectamos empresas com excedente alimentar a organizações sociais. 
                Reduza desperdício, cumpra metas ESG e alimente quem precisa — tudo em uma plataforma.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <a
                  href="#acessar"
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-base transition-colors shadow-lg shadow-green-600/20"
                >
                  Começar Agora <ArrowRight className="w-5 h-5" />
                </a>
                <a
                  href="#como-funciona"
                  className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold text-base transition-colors"
                >
                  Como Funciona
                </a>
              </div>
              <div className="mt-8 flex items-center gap-6">
                <div className="flex -space-x-2">
                  {['MB', 'SA', 'CP', 'SF'].map((initials, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                      {initials}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-500">
                  <strong className="text-slate-700">12+</strong> empresas ativas em São Paulo
                </p>
              </div>
            </div>
            <div className="hidden lg:block animate-slide-in-right">
              <div className="relative">
                <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 max-w-md ml-auto">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-bold text-slate-900">Atividade em Tempo Real</h3>
                    <span className="text-xs font-mono text-green-600 bg-green-50 px-2 py-1 rounded-full">● LIVE</span>
                  </div>
                  <div className="space-y-3">
                    {[
                      { emoji: '🍞', title: 'Pão Francês Excedente', kg: '48kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
                      { emoji: '🍱', title: 'Refeições do Buffet', kg: '40kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
                      { emoji: '🥬', title: 'Frutas e Verduras', kg: '35kg', status: 'Disponível', color: 'text-green-600 bg-green-50' },
                      { emoji: '🧀', title: 'Laticínios', kg: '22kg', status: 'Urgente', color: 'text-red-600 bg-red-50' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                        <span className="text-xl">{item.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{item.title}</p>
                          <p className="text-xs text-slate-500">{item.kg}</p>
                        </div>
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${item.color}`}>
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <p className="text-xs text-slate-500">Última atualização: agora</p>
                    <button className="text-xs text-green-600 font-semibold hover:text-green-700 flex items-center gap-1">
                      Ver todas <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-lg border border-slate-100 p-4 animate-slide-in-up" style={{ animationDelay: '200ms' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Impacto Total</p>
                      <p className="text-lg font-display font-bold text-slate-900">{totalKg} kg</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section id="impacto" className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: `${totalKg}+`, label: 'Kg de Alimentos Resgatados', icon: '📦' },
              { value: `${totalPortions}+`, label: 'Pessoas Potencialmente Alimentadas', icon: '👥' },
              { value: `${Math.round(totalCO2)}+`, label: 'Kg de CO₂ Evitados', icon: '🌱' },
              { value: '12', label: 'Organizações Conectadas', icon: '🤝' },
            ].map((stat, i) => (
              <div key={i} className="text-center animate-slide-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="text-3xl mb-2">{stat.icon}</div>
                <p className="text-3xl sm:text-4xl font-display font-extrabold text-white">{stat.value}</p>
                <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="como-funciona" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm font-semibold text-green-600 uppercase tracking-wider">Simples e Eficiente</span>
            <h2 className="mt-3 font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Como Funciona
            </h2>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">
              Em três passos simples, conectamos quem tem excedente a quem precisa.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: '📦',
                title: 'Cadastre o Excedente',
                desc: 'Empresas registram alimentos disponíveis em segundos — tipo, peso, validade e localização.',
                color: 'from-orange-500 to-amber-500',
              },
              {
                step: '02',
                icon: '📍',
                title: 'ONGs Encontram e Reivindicam',
                desc: 'Organizações próximas veem as doações disponíveis e reivindicam com um clique.',
                color: 'from-indigo-500 to-purple-500',
              },
              {
                step: '03',
                icon: '🚚',
                title: 'Coleta e Entrega',
                desc: 'A ONG retira o alimento, confirma a entrega e o impacto é calculado automaticamente.',
                color: 'from-green-500 to-emerald-500',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="relative bg-white rounded-2xl border border-slate-200 p-8 shadow-sm hover:shadow-lg transition-all group"
              >
                <div className={`absolute -top-4 -left-2 w-8 h-8 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center text-white text-xs font-bold shadow-md`}>
                  {item.step}
                </div>
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="font-display font-bold text-xl text-slate-900 mb-3">{item.title}</h3>
                <p className="text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="recursos" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-sm font-semibold text-green-600 uppercase tracking-wider">Recursos</span>
            <h2 className="mt-3 font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Tudo que você precisa em um só lugar
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: MapPin, title: 'Mapa Interativo', desc: 'Visualize doadores e ONGs em tempo real com distâncias e tempos de deslocamento.', color: 'text-blue-600 bg-blue-50' },
              { icon: TrendingUp, title: 'Dashboard ESG', desc: 'Acompanhe métricas de impacto com gráficos e relatórios CSR prontos.', color: 'text-green-600 bg-green-50' },
              { icon: Clock, title: 'Alertas de Urgência', desc: 'Notificações em tempo real para itens próximos do vencimento.', color: 'text-red-600 bg-red-50' },
              { icon: Users, title: 'Gestão de Claims', desc: 'Fluxo completo de reivindicação, coleta e confirmação de entrega.', color: 'text-indigo-600 bg-indigo-50' },
              { icon: Shield, title: 'LGPD Compliant', desc: 'Dados protegidos com criptografia e conformidade total com a LGPD.', color: 'text-purple-600 bg-purple-50' },
              { icon: Building2, title: 'Relatórios CSR', desc: 'Gere relatórios de impacto socioambiental com um clique.', color: 'text-amber-600 bg-amber-50' },
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all">
                  <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Login Section */}
      <section id="acessar" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-sm font-semibold text-green-600 uppercase tracking-wider">Demonstração Interativa</span>
            <h2 className="mt-3 font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
              Selecione seu perfil de acesso
            </h2>
            <p className="mt-4 text-lg text-slate-600">
              Experimente a plataforma como doador ou ONG — sem necessidade de cadastro.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Donor Card */}
            <div className="bg-white rounded-2xl border-2 border-orange-200 p-8 shadow-sm hover:shadow-orange-100 hover:border-orange-400 transition-all group">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center text-white text-2xl shadow-lg shadow-orange-200">
                  🏪
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-slate-900">Entrar como Doador</h3>
                  <p className="text-sm text-slate-500">Empresas com excedente alimentar</p>
                </div>
              </div>
              <ul className="space-y-2 mb-6">
                {[
                  'Cadastre doações em segundos',
                  'Acompanhe impacto ESG em tempo real',
                  'Gere relatórios CSR automaticamente',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <select
                value={selectedDonor}
                onChange={(e) => setSelectedDonor(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm font-body mb-4 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent bg-white"
                aria-label="Selecionar doador"
              >
                <option value="">Selecione um doador...</option>
                {donors.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  const donor = donors.find((d) => d.id === selectedDonor);
                  if (donor) handleLogin(donor);
                }}
                disabled={!selectedDonor || animating}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-orange-200 disabled:shadow-none"
              >
                Acessar como Doador <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* NGO Card */}
            <div className="bg-white rounded-2xl border-2 border-indigo-200 p-8 shadow-sm hover:shadow-indigo-100 hover:border-indigo-400 transition-all group">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-2xl shadow-lg shadow-indigo-200">
                  🤝
                </div>
                <div>
                  <h3 className="font-display font-bold text-xl text-slate-900">Entrar como ONG</h3>
                  <p className="text-sm text-slate-500">Organizações que resgatam alimentos</p>
                </div>
              </div>
              <ul className="space-y-2 mb-6">
                {[
                  'Encontre doações próximas a você',
                  'Reivindique com um clique',
                  'Acompanhe o fluxo de coleta e entrega',
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <select
                value={selectedNgo}
                onChange={(e) => setSelectedNgo(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm font-body mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent bg-white"
                aria-label="Selecionar ONG"
              >
                <option value="">Selecione uma ONG...</option>
                {ngos.map((n) => (
                  <option key={n.id} value={n.id}>{n.name}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  const ngo = ngos.find((n) => n.id === selectedNgo);
                  if (ngo) handleLogin(ngo);
                }}
                disabled={!selectedNgo || animating}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 disabled:from-slate-200 disabled:to-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200 disabled:shadow-none"
              >
                Acessar como ONG <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 sm:p-12 text-center shadow-xl shadow-green-600/20">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white mb-4">
            Pronto para reduzir o desperdício?
          </h2>
          <p className="text-green-100 text-lg mb-8 max-w-xl mx-auto">
            Junte-se a empresas e ONGs que já estão transformando excedente alimentar em impacto social real.
          </p>
          <a
            href="#acessar"
            className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-white text-green-700 font-semibold text-base hover:bg-green-50 transition-colors shadow-lg"
          >
            Acessar a Plataforma <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-slate-900">FoodBridge</span>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-sm text-slate-500">Plataforma ESG para redução do desperdício alimentar urbano</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 rounded-full px-3 py-1.5 border border-slate-200">
                🌱 ESG
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 rounded-full px-3 py-1.5 border border-slate-200">
                <Shield className="w-3 h-3" /> LGPD
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 rounded-full px-3 py-1.5 border border-slate-200">
                <Building2 className="w-3 h-3" /> B2B
              </span>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} FoodBridge. Todos os direitos reservados. Dados simulados para demonstração.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
