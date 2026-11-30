'use client';

import {
  Calendar,
  Clock,
  Droplets,
  Layers,
  Pencil,
  Sprout,
  Star,
  Trash2,
} from 'lucide-react';
import type { AdminCropGuide } from '@/types/admin';
import EmptyState from '@/components/ui/EmptyState';
import StatusBadge from '@/components/ui/StatusBadge';
import { getSeasonMeta } from './cropConstants';

interface CropsGridProps {
  crops: AdminCropGuide[];
  busyId: string | null;
  onTogglePopular: (crop: AdminCropGuide) => void;
  onEdit: (crop: AdminCropGuide) => void;
  onDelete: (crop: AdminCropGuide) => void;
}

export default function CropsGrid({
  crops,
  busyId,
  onTogglePopular,
  onEdit,
  onDelete,
}: CropsGridProps) {
  if (crops.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs">
        <EmptyState
          icon={Sprout}
          title="No crop guides found"
          description="Clear your search/season filter or click Add Crop Guide to publish a new guide."
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {crops.map((crop) => {
        const seasonMeta = getSeasonMeta(crop.season);
        const coverImage = crop.gallerySlides?.[0]?.imageUrl || '';

        return (
          <article
            key={crop._id}
            className="bg-white rounded-2xl border border-gray-200 shadow-2xs hover:shadow-md transition-shadow flex flex-col overflow-hidden"
          >
            {/* Card Header / Cover Preview */}
            <div className="relative h-36 bg-brand-surface border-b border-gray-100 flex items-center justify-center overflow-hidden">
              {coverImage ? (
                <img
                  src={coverImage}
                  alt={crop.name.en}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-brand-primary/70">
                  <Sprout className="w-9 h-9" />
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    {crop.sowingShort}
                  </span>
                </div>
              )}

              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <StatusBadge
                  label={seasonMeta.label.toUpperCase()}
                  variant={seasonMeta.badgeVariant}
                />
              </div>

              <button
                type="button"
                disabled={busyId === crop._id}
                onClick={() => onTogglePopular(crop)}
                title={crop.isPopular ? 'Remove Popular Tag' : 'Mark as Popular'}
                className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50 ${
                  crop.isPopular
                    ? 'bg-brand-amber text-brand-dark'
                    : 'bg-white/90 text-gray-600 hover:bg-white'
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${crop.isPopular ? 'fill-current' : ''}`}
                />
                <span>{crop.isPopular ? 'Popular' : 'Standard'}</span>
              </button>
            </div>

            {/* Card Body */}
            <div className="p-5 flex-1 flex flex-col space-y-3">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900 leading-snug">
                  {crop.name.en}
                </h3>
                <p className="text-xs font-semibold text-brand-primary mt-0.5">
                  {crop.tagline.en}
                </p>
                <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                  {crop.summary.en}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-gray-700">
                <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                  <span className="truncate">{crop.sowingShort}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5">
                  <Clock className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                  <span className="truncate">{crop.harvestTime}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5">
                  <Layers className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                  <span className="truncate">{crop.soil}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-gray-50 rounded-lg px-2.5 py-1.5">
                  <Droplets className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                  <span className="truncate">{crop.water}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 pt-1">
                <span>{crop.keyTips?.length || 0} tips</span>
                <span>•</span>
                <span>{crop.commonDiseases?.length || 0} diseases tracked</span>
              </div>
            </div>

            {/* Card Footer Actions */}
            <div className="px-5 py-3 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between">
              <span className="text-[11px] font-mono text-gray-400 truncate max-w-[150px]">
                /{crop.slug}
              </span>
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEdit(crop)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-brand-dark bg-brand-mint hover:bg-green-200 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === crop._id}
                  onClick={() => onDelete(crop)}
                  aria-label={`Delete ${crop.name.en}`}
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