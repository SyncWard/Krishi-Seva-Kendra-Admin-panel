'use client';

import { Search } from 'lucide-react';
import { CROP_SEASON_OPTIONS } from './cropConstants';

interface CropsToolbarProps {
  search: string;
  season: string;
  onSearchChange: (value: string) => void;
  onSeasonChange: (value: string) => void;
}

export default function CropsToolbar({
  search,
  season,
  onSearchChange,
  onSeasonChange,
}: CropsToolbarProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search crop guide by name (EN/MR/HI) or sowing month..."
          className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
        />
      </div>

      <select
        value={season}
        onChange={(e) => onSeasonChange(e.target.value)}
        aria-label="Filter by season"
        className="sm:w-48 px-3.5 py-2 text-sm font-semibold border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
      >
        <option value="all">All Seasons</option>
        {CROP_SEASON_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}