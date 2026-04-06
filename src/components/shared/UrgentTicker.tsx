import { useFoodBridgeStore } from '@/store/useFoodBridgeStore';
import { AlertTriangle } from 'lucide-react';

export function UrgentTicker() {
  const donations = useFoodBridgeStore((s) => s.donations);
  const users = useFoodBridgeStore((s) => s.users);

  const urgentItems = donations.filter(
    (d) => d.status === 'AVAILABLE' && d.urgencyLevel === 'HIGH'
  );

  if (urgentItems.length === 0) return null;

  const items = urgentItems.map((d) => {
    const donor = users.find((u) => u.id === d.donorId);
    const expiryMs = new Date(d.expiryDate).getTime() - Date.now();
    const hoursLeft = Math.max(0, Math.round(expiryMs / 3600000));
    return {
      donorName: donor?.name || 'Doador',
      title: d.title,
      weightKg: d.weightKg,
      hoursLeft,
    };
  });

  const duplicated = [...items, ...items];

  return (
    <div className="bg-red-50 border-y border-red-200 text-red-700 text-sm font-medium py-2 overflow-hidden">
      <div className="animate-ticker-scroll whitespace-nowrap inline-block">
        {duplicated.map((item, i) => (
          <span key={i} className="inline-flex items-center mx-8">
            <AlertTriangle className="w-4 h-4 mr-1.5 flex-shrink-0" />
            <span>
              <strong>{item.donorName}</strong> · {item.title} · {item.weightKg}kg · Expira em {item.hoursLeft}h
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
