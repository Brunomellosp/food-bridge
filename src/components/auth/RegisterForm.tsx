import { useState, useEffect, useCallback } from 'react';
import { Sparkles, Loader2, ArrowRight, Building2, HeartHandshake, MapPin, Wand2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import type { UserRole } from '@/data/mockDb';
import { donorCategories, ngoCategories } from '@/data/categories';
import { AnimatedGradient } from '@/components/ui/AnimatedGradient';
import { ErrorMessage } from './ErrorMessage';
import 'leaflet/dist/leaflet.css';
import { faker } from '@faker-js/faker';

const API_BASE_URL = import.meta.env.PUBLIC_API_BASE_URL || 'http://localhost:8080';

// ========== MASK HELPERS ==========
function maskCNPJ(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 14);
  return digits
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
}

function stripCNPJ(value: string) {
  return value.replace(/\D/g, '');
}

function maskPhone(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 11);

  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  } else if (digits.length > 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  } else if (digits.length > 2) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  } else if (digits.length > 0) {
    return `(${digits}`;
  }

  return '';
}

function stripPhone(value: string) {
  return value.replace(/\D/g, '');
}

function LocationPicker({
  onSelect,
  position,
}: {
  onSelect: (lat: number, lng: number) => void;
  position: [number, number] | null;
}) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  const icon = L.divIcon({
    className: 'custom-marker',
    html: `<div style="width:24px;height:24px;background:#ef4444;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 24],
  });

  return position ? <Marker position={position} icon={icon} /> : null;
}

function validateField(name: string, value: string, allValues: Record<string, string>, userType: UserRole) {
  switch (name) {
    case 'name':
      return value.trim().length > 0 ? '' : 'Campo obrigatório';
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Email inválido';
    case 'password':
      return value.length >= 6 ? '' : 'Mínimo 6 caracteres';
    case 'confirmPassword':
      return value === allValues.password ? '' : 'Senhas não coincidem';
    case 'address':
      return value.trim().length > 0 ? '' : 'Campo obrigatório';
    case 'phone':
      return stripPhone(value).length >= 10 ? '' : 'Telefone inválido';
    case 'cnpj':
      return stripCNPJ(value).length === 14 ? '' : 'CNPJ inválido';
    case 'category':
      return value ? '' : 'Selecione uma categoria';
    default:
      return '';
  }
}

export function RegisterForm() {
  const setCurrentUser = useFoodBridgeStore((s) => s.setCurrentUser);

  const [userType, setUserType] = useState<UserRole>('DONOR');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [phone, setPhone] = useState('');
  const [cnpj, setCnpj] = useState('');
  const [category, setCategory] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const type = sessionStorage.getItem('registerType');
    const savedCategory = sessionStorage.getItem('registerCategory');
    if (type === 'DONOR' || type === 'NGO') {
      setUserType(type);
      sessionStorage.removeItem('registerType');
    }
    if (savedCategory) {
      setCategory(savedCategory);
      sessionStorage.removeItem('registerCategory');
    }
  }, []);

  const allValues = { name, email, password, confirmPassword, address, phone, cnpj, category };

  const errors = {
    name: touched.name ? validateField('name', name, allValues, userType) : '',
    email: touched.email ? validateField('email', email, allValues, userType) : '',
    password: touched.password ? validateField('password', password, allValues, userType) : '',
    confirmPassword: touched.confirmPassword ? validateField('confirmPassword', confirmPassword, allValues, userType) : '',
    address: touched.address ? validateField('address', address, allValues, userType) : '',
    phone: touched.phone ? validateField('phone', phone, allValues, userType) : '',
    cnpj: touched.cnpj ? validateField('cnpj', cnpj, allValues, userType) : '',
    category: touched.category ? validateField('category', category, allValues, userType) : '',
    location: touched.location && (lat === null || lng === null) ? 'Selecione no mapa' : '',
    acceptedTerms: touched.acceptedTerms && !acceptedTerms ? 'Você precisa aceitar os termos' : '',
  };

  useEffect(() => {
    if (error) setError('');
  }, [userType, name, email, password, confirmPassword, address, phone, cnpj, category, lat, lng]);

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handlePhoneChange = (value: string) => {
    const stripped = stripPhone(value);
    setPhone(maskPhone(stripped));
  };

  const handleCNPJChange = (value: string) => {
    setCnpj(maskCNPJ(value));
  };

  const handleMapSelect = useCallback((newLat: number, newLng: number) => {
    setLat(newLat);
    setLng(newLng);
    setTouched((prev) => ({ ...prev, location: true }));
  }, []);

  const isDonor = userType === 'DONOR';

  const focusRing = isDonor ? 'focus:ring-orange-400' : 'focus:ring-indigo-400';
  const submitGradient = isDonor
    ? 'bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-400 shadow-[0_6px_12px_-3px_rgba(245,158,11,0.4)] hover:shadow-[0_10px_20px_-5px_rgba(245,158,11,0.5)]'
    : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-[0_6px_12px_-3px_rgba(99,102,241,0.4)] hover:shadow-[0_10px_20px_-5px_rgba(99,102,241,0.5)]';

  const inputBase = `w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${focusRing} focus:border-transparent bg-white/80 backdrop-blur-sm transition-all`;

  const getInputClass = (fieldError: string) =>
    `${inputBase} ${fieldError ? 'border-red-300' : 'border-slate-200'}`;

  const categories = isDonor ? donorCategories : ngoCategories;

  // ===== DEV-ONLY =====
  const handleAutoFill = async () => {
    const fakePassword = faker.internet.password({ length: 10 });
    const fakeEmail = faker.internet.email({ firstName: faker.person.firstName(), lastName: faker.person.lastName() }).toLowerCase();

    await navigator.clipboard.writeText(`${fakeEmail}:${fakePassword}`);

    setName(faker.company.name());
    setEmail(fakeEmail);
    setPassword(fakePassword);
    setConfirmPassword(fakePassword);
    setAddress(`${faker.location.streetAddress()}, ${faker.location.city()} - ${faker.location.state({ abbreviated: true })}`);
    setLat(-23.5505 + (Math.random() - 0.5) * 0.1);
    setLng(-46.6333 + (Math.random() - 0.5) * 0.1);
    setPhone(maskPhone(faker.string.numeric(11)));
    setCnpj(maskCNPJ(faker.string.numeric(14)));

    const pool = isDonor ? donorCategories : ngoCategories;
    setCategory(pool[Math.floor(Math.random() * pool.length)].value);

    setAcceptedTerms(true);

    setTouched({
      name: true, email: true, password: true, confirmPassword: true,
      address: true, phone: true, cnpj: true, category: true, location: true, acceptedTerms: true,
    });
  };
  // ===== END DEV-ONLY BLOCK =====

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError('');

    // Touch all fields
    setTouched({
      name: true, email: true, password: true, confirmPassword: true,
      address: true, phone: true, cnpj: true, category: true, location: true, acceptedTerms: true,
    });

    const allErrors = Object.entries(allValues).map(([k, v]) => validateField(k, v, allValues, userType));
    const hasErrors = allErrors.some((err) => err !== '') || lat === null || lng === null || !acceptedTerms;
    if (hasErrors) return;

    setLoading(true);

    try {
      const body = {
        userType,
        name,
        email,
        password,
        address,
        lat,
        lng,
        phone: `+55${stripPhone(phone)}`,
        cnpj: stripCNPJ(cnpj),
        category,
      };

      const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('foodbridge-token', data.token);
        const user = {
          id: data.userId,
          name: data.name,
          role: data.userType as UserRole,
          avatar: data.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase(),
          address,
          lat: lat!,
          lng: lng!,
          phone: `+55${stripPhone(phone)}`,
          category,
          cnpj: stripCNPJ(cnpj),
          verified: false,
          joinedAt: new Date().toISOString(),
        };
        setCurrentUser(user);
        window.location.href = '/dashboard';
      } else {
        const errorData = await response.json().catch(() => null);
        setError(errorData?.error || `Erro ${response.status}: não foi possível criar a conta.`);
      }
    } catch (err) {
      setError('Erro de conexão. Tente novamente mais tarde.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto relative">
      <AnimatedGradient className="opacity-60" colors={['#f0fdf4', '#dcfce7', '#f0fdf4', '#ecfdf5']} speed={4} />
      <div className="absolute -top-6 -right-6 w-24 h-24 bg-green-200/30 rounded-full blur-2xl animate-pulse" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-emerald-200/20 rounded-full blur-3xl" />

      <div className="relative bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 md:p-10 animate-slide-in-up">
        <div className="text-center mb-8">
          <h1 className="font-display font-extrabold text-3xl text-slate-900">Criar conta</h1>
          <p className="text-sm text-slate-500 mt-2 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-green-600" />
            Junte-se ao FoodBridge
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* User type toggle */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => { setUserType('DONOR'); setCategory(''); }}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${
                isDonor
                  ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Doador
            </button>
            <button
              type="button"
              onClick={() => { setUserType('NGO'); setCategory(''); }}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all ${
                userType === 'NGO'
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              ONG
            </button>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1.5">Nome da organização</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => handleBlur('name')}
              placeholder="Ex: Supermercado Central"
              required
              className={getInputClass(errors.name)}
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur('email')}
              placeholder="seu@email.com"
              required
              className={getInputClass(errors.email)}
            />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
          </div>

          {/* Password + Confirm */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1.5">Senha</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => handleBlur('password')}
                placeholder="••••••••"
                required
                className={getInputClass(errors.password)}
              />
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-700 mb-1.5">Confirmar senha</label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onBlur={() => handleBlur('confirmPassword')}
                placeholder="••••••••"
                required
                className={getInputClass(errors.confirmPassword)}
              />
              {errors.confirmPassword && <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>}
            </div>
          </div>

          {/* Address */}
          <div>
            <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1.5">Endereço completo</label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={() => handleBlur('address')}
              placeholder="Rua, número, bairro, cidade - UF"
              required
              className={getInputClass(errors.address)}
            />
            {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
          </div>

          {/* Map */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Localização <span className="text-slate-400 font-normal">(clique no mapa)</span>
            </label>
            <div className={`rounded-xl border overflow-hidden ${errors.location ? 'border-red-300 ring-1 ring-red-300' : 'border-slate-200'} ${focusRing} focus-within:ring-2`}>
              <MapContainer
                center={[-23.5505, -46.6333]}
                zoom={12}
                scrollWheelZoom={false}
                className="h-64 w-full z-0"
                style={{ height: '16rem' }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationPicker
                  onSelect={handleMapSelect}
                  position={lat !== null && lng !== null ? [lat, lng] : null}
                />
              </MapContainer>
            </div>
            {errors.location && <p className="text-xs text-red-600 mt-1">{errors.location}</p>}
            {lat !== null && lng !== null && (
              <p className="text-xs text-slate-500 mt-1">Lat: {lat.toFixed(5)}, Lng: {lng.toFixed(5)}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1.5">Telefone</label>
            <div className={`flex items-center rounded-xl border ${errors.phone ? 'border-red-300' : 'border-slate-200'} ${focusRing} focus-within:ring-2 bg-white/80 backdrop-blur-sm transition-all`}>
              <span className="pl-4 pr-2 text-sm text-slate-500 flex items-center gap-1 select-none" aria-hidden>
                🇧🇷 +55
              </span>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                onBlur={() => handleBlur('phone')}
                placeholder="(11) 99999-9999"
                required
                className="flex-1 rounded-r-xl border-0 px-0 py-2.5 pr-4 text-sm focus:outline-none focus:ring-0 bg-transparent"
              />
            </div>
            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
          </div>

          {/* CNPJ */}
          <div>
            <label htmlFor="cnpj" className="block text-sm font-medium text-slate-700 mb-1.5">CNPJ</label>
            <input
              id="cnpj"
              type="text"
              inputMode="numeric"
              value={cnpj}
              onChange={(e) => handleCNPJChange(e.target.value)}
              onBlur={() => handleBlur('cnpj')}
              placeholder="12.345.678/0001-95"
              required
              className={getInputClass(errors.cnpj)}
            />
            {errors.cnpj && <p className="text-xs text-red-600 mt-1">{errors.cnpj}</p>}
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1.5">Categoria</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              onBlur={() => handleBlur('category')}
              required
              className={`${getInputClass(errors.category)} appearance-none cursor-pointer`}
            >
              <option value="" disabled>Selecione uma categoria...</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category}</p>}
          </div>

          {/* Terms / LGPD */}
          <div className="flex items-start gap-3">
            <input
              id="acceptedTerms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              onBlur={() => handleBlur('acceptedTerms')}
              style={{ accentColor: isDonor ? '#ea580c' : '#4f46e5' }}
              className={`mt-0.5 h-4 w-4 rounded border-slate-300 cursor-pointer ${errors.acceptedTerms ? 'border-red-400' : ''}`}
            />
            <label htmlFor="acceptedTerms" className="text-xs text-slate-600 leading-snug">
              Li e aceito os{' '}
              <a
                href="/terms-and-conditions"
                target="_blank"
                className="text-green-600 hover:text-green-700 font-medium underline underline-offset-2"
              >
                Termos de Uso
              </a>{' '}
              e a{' '}
              <a
                href="/privacy-policy"
                target="_blank"
                className="text-green-600 hover:text-green-700 font-medium underline underline-offset-2"
              >
                Política de Privacidade (LGPD)
              </a>.
            </label>
          </div>
          {errors.acceptedTerms && <p className="text-xs text-red-600 -mt-3">{errors.acceptedTerms}</p>}

          <ErrorMessage message={error} />

          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl font-semibold text-base transition-all duration-300 flex items-center justify-center gap-2 text-white h-12 ${
              loading
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                : submitGradient + ' hover:-translate-y-0.5 active:scale-[0.98]'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Cadastrando...
              </>
            ) : (
              <>
                Criar conta
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100">
          <p className="text-center text-sm text-slate-500">
            Já tem uma conta?{' '}
            <a
              href="/login"
              className="text-green-600 hover:text-green-700 font-semibold inline-flex items-center gap-1 group transition-all"
            >
              Entrar
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </p>
        </div>
      </div>

      {/* ===== DEV-ONLY ===== */}
      <button
        type="button"
        onClick={handleAutoFill}
        title="Preencher com dados fake (copia email:senha)"
        className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-slate-900 text-white shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center"
      >
        <Wand2 className="w-5 h-5" />
      </button>
      {/* ===== END DEV-ONLY BLOCK ===== */}
    </div>
  );
}
