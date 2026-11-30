'use client';

import {
  CheckCircle2,
  MessageCircle,
  Pencil,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { AdminService } from '@/types/admin';
import EmptyState from '@/components/ui/EmptyState';
import { getServiceIconMeta } from './serviceConstants';

interface ServicesListProps {
  services: AdminService[];
  busyId: string | null;
  onToggleActive: (service: AdminService) => void;
  onEdit: (service: AdminService) => void;
  onDelete: (service: AdminService) => void;
}

export default function ServicesList({
  services,
  busyId,
  onToggleActive,
  onEdit,
  onDelete,
}: ServicesListProps) {
  if (services.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs">
        <EmptyState
          icon={Wrench}
          title="No services found"
          description="Clear your search/filter or click Add Service to create a new Krishi Seva Kendra service."
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {services.map((service) => {
        const iconMeta = getServiceIconMeta(service.icon);
        const Icon = iconMeta.icon;

        return (
          <article
            key={service._id}
            className={`bg-white rounded-2xl border shadow-2xs hover:shadow-md transition-all flex flex-col overflow-hidden ${
              service.isActive
                ? 'border-gray-200'
                : 'border-gray-200/80 opacity-80'
            }`}
          >
            {/* Top Row: Icon, Title & Active Toggle */}
            <div className="p-5 flex items-start justify-between gap-3 border-b border-gray-100">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-brand-mint text-brand-dark flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md">
                      Order #{service.order}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-400">
                      {iconMeta.label}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-gray-900 mt-1 truncate">
                    {service.title.en}
                  </h3>
                  <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                    {service.shortDesc.en}
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={busyId === service._id}
                onClick={() => onToggleActive(service)}
                className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 transition-colors cursor-pointer disabled:opacity-50 ${
                  service.isActive
                    ? 'bg-green-100 text-green-800 hover:bg-green-200'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {service.isActive ? 'Active' : 'Hidden'}
              </button>
            </div>

            {/* Body: Highlights & WhatsApp Prompt */}
            <div className="p-5 flex-1 space-y-3.5">
              {service.highlights?.length > 0 && (
                <ul className="space-y-1.5">
                  {service.highlights.slice(0, 3).map((point, index) => (
                    <li
                      key={`${service._id}-hl-${index}`}
                      className="flex items-start gap-2 text-xs text-gray-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-primary shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                  {service.highlights.length > 3 && (
                    <li className="text-[11px] font-semibold text-gray-400 pl-5">
                      +{service.highlights.length - 3} more highlights
                    </li>
                  )}
                </ul>
              )}

              <div className="rounded-xl bg-brand-surface border border-green-100 px-3.5 py-2.5 flex items-start gap-2">
                <MessageCircle className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                <p className="text-xs text-gray-700 line-clamp-2">
                  <span className="font-bold text-brand-dark">WhatsApp: </span>
                  {service.whatsappPrompt}
                </p>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="px-5 py-3 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[11px] font-mono text-gray-400 truncate max-w-[180px]">
                /{service.slug}
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEdit(service)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-brand-dark bg-brand-mint hover:bg-green-200 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === service._id}
                  onClick={() => onDelete(service)}
                  aria-label={`Delete ${service.title.en}`}
                  className="p-1.5 rounded-lg text-gray-600 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}