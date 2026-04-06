import type { DonationStatus, UrgencyLevel } from '@/data/mockDb';

const statusConfig: Record<DonationStatus, { label: string; className: string }> = {
  AVAILABLE: {
    label: 'Disponível',
    className: 'bg-green-100 text-green-700 border border-green-200',
  },
  CLAIMED: {
    label: 'Reivindicado',
    className: 'bg-indigo-100 text-indigo-700 border border-indigo-200',
  },
  IN_TRANSIT: {
    label: 'Em Trânsito',
    className: 'bg-amber-100 text-amber-700 border border-amber-200',
  },
  DELIVERED: {
    label: 'Entregue',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
};

interface StatusBadgeProps {
  status: DonationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
}

const urgencyConfig: Record<UrgencyLevel, { label: string; className: string }> = {
  HIGH: {
    label: 'ALTA',
    className: 'bg-red-100 text-red-700 border border-red-200 animate-pulse-urgent',
  },
  MEDIUM: {
    label: 'MÉDIA',
    className: 'bg-amber-100 text-amber-700 border border-amber-200',
  },
  LOW: {
    label: 'BAIXA',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
  },
};

interface UrgencyBadgeProps {
  level: UrgencyLevel;
}

export function UrgencyBadge({ level }: UrgencyBadgeProps) {
  const config = urgencyConfig[level];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.className}`}>
      {level === 'HIGH' && <span className="w-1.5 h-1.5 bg-red-500 rounded-full mr-1.5 animate-pulse" />}
      {config.label}
    </span>
  );
}
