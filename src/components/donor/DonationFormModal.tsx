import { useState, useEffect, useRef } from 'react';
import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { kgToPortions } from '@/utils/impactCalculator';
import { X, Calendar, AlertTriangle, ChevronDown } from 'lucide-react';
import type { FoodCategory, UrgencyLevel } from '@/data/mockDb';

const categories: { value: FoodCategory; emoji: string }[] = [
  { value: 'Padaria & Confeitaria', emoji: '🍞' },
  { value: 'Frutas & Verduras', emoji: '🥬' },
  { value: 'Laticínios', emoji: '🧀' },
  { value: 'Refeições Prontas', emoji: '🍱' },
  { value: 'Grãos & Cereais', emoji: '🌾' },
  { value: 'Carnes & Proteínas', emoji: '🥩' },
  { value: 'Bebidas', emoji: '🧃' },
];

interface DonationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DonationFormModal({ isOpen, onClose }: DonationFormModalProps) {
  const addDonation = useFoodBridgeStore((s) => s.addDonation);
  const currentUser = useFoodBridgeStore((s) => s.currentUser);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Padaria & Confeitaria');
  const [weightKg, setWeightKg] = useState('');
  const [quantity, setQuantity] = useState('');
  const [description, setDescription] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [urgencyLevel, setUrgencyLevel] = useState<UrgencyLevel>('MEDIUM');
  const [charCount, setCharCount] = useState(0);

  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (expiryDate) {
      const expiry = new Date(expiryDate).getTime();
      const diffHours = (expiry - Date.now()) / 3600000;
      if (diffHours < 24) {
        setUrgencyLevel('HIGH');
      } else if (diffHours < 72) {
        setUrgencyLevel('MEDIUM');
      } else {
        setUrgencyLevel('LOW');
      }
    }
  }, [expiryDate]);

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= 200) {
      setDescription(val);
      setCharCount(val.length);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const selectedCat = categories.find((c) => c.value === category);

    addDonation({
      donorId: currentUser.id,
      title,
      description,
      category,
      weightKg: parseFloat(weightKg),
      quantity,
      expiryDate: new Date(expiryDate).toISOString(),
      urgencyLevel,
      imageEmoji: selectedCat?.emoji || '📦',
      portionsEstimate: kgToPortions(parseFloat(weightKg)),
    });

    setTitle('');
    setCategory('Padaria & Confeitaria');
    setWeightKg('');
    setQuantity('');
    setDescription('');
    setExpiryDate('');
    setUrgencyLevel('MEDIUM');
    setCharCount(0);
    onClose();
  };

  if (!isOpen) return null;

  const expiryWarning = expiryDate && (new Date(expiryDate).getTime() - Date.now()) / 3600000 < 24;
  const portions = weightKg ? kgToPortions(parseFloat(weightKg)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Nova Doação"
    >
      <div
        ref={modalRef}
        className="bg-white w-full sm:max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[90vh] overflow-y-auto animate-slide-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
          <h2 className="font-display font-bold text-lg text-slate-900">Nova Doação</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100" aria-label="Fechar">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Título */}
          <div>
            <label htmlFor="donation-title" className="block text-sm font-medium text-slate-700 mb-1.5">
              Título *
            </label>
            <input
              id="donation-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Pão francês excedente do dia"
              required
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
            />
          </div>

          {/* Categoria */}
          <div>
            <label htmlFor="donation-category" className="block text-sm font-medium text-slate-700 mb-1.5">
              Categoria *
            </label>
            <div className="relative">
              <select
                id="donation-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
              >
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.emoji} {c.value}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Peso e Quantidade */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="donation-weight" className="block text-sm font-medium text-slate-700 mb-1.5">
                Peso (kg) *
              </label>
              <input
                id="donation-weight"
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                min="0.5"
                step="0.5"
                required
                placeholder="Ex: 48"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
              />
            </div>
            <div>
              <label htmlFor="donation-quantity" className="block text-sm font-medium text-slate-700 mb-1.5">
                Quantidade *
              </label>
              <input
                id="donation-quantity"
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Ex: 48 unidades"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
              />
            </div>
          </div>

          {/* Descrição */}
          <div>
            <label htmlFor="donation-desc" className="block text-sm font-medium text-slate-700 mb-1.5">
              Descrição <span className="text-slate-400">(opcional)</span>
            </label>
            <textarea
              id="donation-desc"
              value={description}
              onChange={handleDescriptionChange}
              rows={3}
              placeholder="Descreva o estado e detalhes do alimento..."
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent resize-none"
            />
            <p className="text-xs text-slate-400 mt-1 text-right">{charCount}/200</p>
          </div>

          {/* Validade */}
          <div>
            <label htmlFor="donation-expiry" className="block text-sm font-medium text-slate-700 mb-1.5">
              Data/hora de Validade *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                id="donation-expiry"
                type="datetime-local"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent"
              />
            </div>
            {expiryWarning && (
              <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                Item com validade crítica — será marcado como urgência ALTA
              </p>
            )}
          </div>

          {/* Urgência */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Nível de Urgência</label>
            <div className="flex gap-2">
              {(['LOW', 'MEDIUM', 'HIGH'] as UrgencyLevel[]).map((level) => {
                const labels = { LOW: 'BAIXA', MEDIUM: 'MÉDIA', HIGH: 'ALTA' };
                const colors = {
                  LOW: urgencyLevel === level ? 'bg-slate-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                  MEDIUM: urgencyLevel === level ? 'bg-amber-500 text-white' : 'bg-amber-100 text-amber-700 hover:bg-amber-200',
                  HIGH: urgencyLevel === level ? 'bg-red-500 text-white' : 'bg-red-100 text-red-700 hover:bg-red-200',
                };
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setUrgencyLevel(level)}
                    className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-colors ${colors[level]}`}
                  >
                    {labels[level]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Porções estimadas */}
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <p className="text-sm text-green-700">
              <span className="font-semibold">Estimativa de porções:</span>{' '}
              <span className="font-mono font-bold">~{portions}</span> pessoas alimentadas
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-base transition-colors"
          >
            Cadastrar Doação
          </button>
        </form>
      </div>
    </div>
  );
}
