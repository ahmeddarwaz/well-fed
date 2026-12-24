import type {
  StatutCommande,
  StatutLivraison,
  StatutReservation,
  TypeCommande,
} from '../../types/api';

export type StatusBadgeKey =
  | StatutCommande
  | TypeCommande
  | StatutReservation
  | StatutLivraison
  | 'DISPONIBLE'
  | 'INDISPONIBLE'
  | 'STOCK_OK'
  | 'STOCK_BAS'
  | 'true'
  | 'false';

export interface StatusBadgeStyle {
  label: string;
  className: string;
  dotColor?: string;
}

export const STATUS_BADGE_MAP: Record<StatusBadgeKey, StatusBadgeStyle> = {
  EN_ATTENTE: {
    label: 'En attente',
    className: 'border-amber-200/80 bg-amber-50 text-amber-800',
    dotColor: 'bg-amber-500',
  },
  EN_PREPARATION: {
    label: 'En préparation',
    className: 'border-orange-200/80 bg-orange-50 text-orange-800',
    dotColor: 'bg-[#EA580C]',
  },
  PRETE: {
    label: 'Prête',
    className: 'border-teal-200/80 bg-teal-50 text-teal-800',
    dotColor: 'bg-teal-500',
  },
  CONFIRMEE: {
    label: 'Confirmée',
    className: 'border-[#16A34A]/25 bg-green-50 text-[#15803D]',
    dotColor: 'bg-[#16A34A]',
  },
  EN_COURS: {
    label: 'En cours',
    className: 'border-orange-200/80 bg-orange-50 text-[#C2410C]',
    dotColor: 'bg-[#EA580C]',
  },
  LIVREE: {
    label: 'Livrée',
    className: 'border-[#16A34A]/25 bg-green-50 text-[#15803D]',
    dotColor: 'bg-[#16A34A]',
  },
  ANNULEE: {
    label: 'Annulée',
    className: 'border-rose-200/80 bg-rose-50 text-rose-800',
    dotColor: 'bg-[#E11D48]',
  },
  SUR_PLACE: {
    label: 'Sur place',
    className: 'border-stone-200/90 bg-stone-100 text-stone-800',
  },
  A_EMPORTER: {
    label: 'À emporter',
    className: 'border-orange-200/80 bg-orange-50 text-orange-800',
  },
  LIVRAISON: {
    label: 'Livraison',
    className: 'border-rose-200/80 bg-rose-50 text-rose-800',
  },
  DISPONIBLE: {
    label: 'Disponible',
    className: 'border-[#16A34A]/30 bg-[#DCFCE7] text-[#15803D]',
    dotColor: 'bg-[#16A34A]',
  },
  INDISPONIBLE: {
    label: 'Indisponible',
    className: 'border-stone-200 bg-stone-100 text-stone-600',
    dotColor: 'bg-stone-400',
  },
  STOCK_OK: {
    label: 'Stock normal',
    className: 'border-[#16A34A]/30 bg-[#DCFCE7] text-[#15803D]',
    dotColor: 'bg-[#16A34A]',
  },
  STOCK_BAS: {
    label: 'Stock bas',
    className: 'border-rose-200 bg-rose-50 text-[#BE123C]',
    dotColor: 'bg-[#E11D48]',
  },
  true: {
    label: 'Disponible',
    className: 'border-[#16A34A]/30 bg-[#DCFCE7] text-[#15803D]',
    dotColor: 'bg-[#16A34A]',
  },
  false: {
    label: 'Indisponible',
    className: 'border-stone-200 bg-stone-100 text-stone-600',
    dotColor: 'bg-stone-400',
  },
};

const FALLBACK_BADGE_STYLE: StatusBadgeStyle = {
  label: 'Inconnu',
  className: 'border-stone-200 bg-stone-100 text-stone-700',
};

export interface StatusBadgeProps {
  status: StatusBadgeKey | boolean;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const key = (
    typeof status === 'boolean' ? String(status) : status
  ) as StatusBadgeKey;
  const entry: StatusBadgeStyle = STATUS_BADGE_MAP[key] ?? {
    ...FALLBACK_BADGE_STYLE,
    label: String(status),
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${entry.className}${
        className ? ` ${className}` : ''
      }`}
    >
      {entry.dotColor && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${entry.dotColor}`}
          aria-hidden="true"
        />
      )}
      {label ?? entry.label}
    </span>
  );
}
