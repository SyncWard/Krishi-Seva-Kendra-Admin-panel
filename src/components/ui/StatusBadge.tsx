type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'neutral';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  success: 'bg-green-100 text-green-800',
  danger: 'bg-red-100 text-red-700',
  warning: 'bg-amber-100 text-amber-800',
  info: 'bg-blue-100 text-blue-800',
  neutral: 'bg-gray-100 text-gray-700',
};

export default function StatusBadge({
  label,
  variant = 'neutral',
}: StatusBadgeProps) {
  return (
    <span
      className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${VARIANT_STYLES[variant]}`}
    >
      {label}
    </span>
  );
}