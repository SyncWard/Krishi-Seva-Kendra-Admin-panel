import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="py-16 px-4 text-center space-y-2.5">
      <Icon className="w-10 h-10 text-gray-300 mx-auto" />
      <h3 className="text-sm font-extrabold text-gray-800">{title}</h3>
      <p className="text-xs text-gray-500 max-w-sm mx-auto">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}