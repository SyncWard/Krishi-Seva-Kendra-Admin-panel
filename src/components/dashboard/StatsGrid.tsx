import Link from 'next/link';
import { MessageSquareText, Package, Sprout, Wrench } from 'lucide-react';

export interface DashboardMetrics {
  totalProducts: number;
  outOfStockProducts: number;
  totalCrops: number;
  activeServices: number;
  totalServices: number;
  totalEnquiries: number;
  newEnquiries: number;
}

export default function StatsGrid({ metrics }: { metrics: DashboardMetrics }) {
  const cards = [
    {
      label: 'Total Products',
      value: metrics.totalProducts,
      sub: `${metrics.outOfStockProducts} out of stock`,
      href: '/products',
      icon: Package,
      accent: 'bg-green-100 text-brand-dark',
    },
    {
      label: 'Crop Guides',
      value: metrics.totalCrops,
      sub: 'Seasonal guides published',
      href: '/crops',
      icon: Sprout,
      accent: 'bg-emerald-100 text-emerald-800',
    },
    {
      label: 'Active Services',
      value: `${metrics.activeServices} / ${metrics.totalServices}`,
      sub: 'Live on Services page',
      href: '/services',
      icon: Wrench,
      accent: 'bg-amber-100 text-amber-900',
    },
    {
      label: 'Farmer Enquiries',
      value: metrics.totalEnquiries,
      sub: `${metrics.newEnquiries} new unread`,
      href: '/enquiries',
      icon: MessageSquareText,
      accent: 'bg-blue-100 text-blue-900',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-2xl border border-gray-200 hover:border-brand-primary p-5 shadow-2xs hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-gray-500">
                  {card.label}
                </p>
                <p className="text-3xl font-extrabold text-gray-900 mt-1.5">
                  {card.value}
                </p>
                <p className="text-xs text-gray-600 mt-1">{card.sub}</p>
              </div>
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}