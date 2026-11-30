import type { CropSeason } from '@/types/admin';

export const CROP_SEASON_OPTIONS: {
  value: CropSeason;
  label: string;
  badgeVariant: 'success' | 'info' | 'warning' | 'neutral';
}[] = [
  { value: 'kharif', label: 'Kharif', badgeVariant: 'success' },
  { value: 'rabi', label: 'Rabi', badgeVariant: 'info' },
  { value: 'summer', label: 'Summer', badgeVariant: 'warning' },
  { value: 'annual', label: 'Annual', badgeVariant: 'neutral' },
];

export function getSeasonMeta(season: CropSeason) {
  return (
    CROP_SEASON_OPTIONS.find((item) => item.value === season) || {
      value: season,
      label: season,
      badgeVariant: 'neutral' as const,
    }
  );
}