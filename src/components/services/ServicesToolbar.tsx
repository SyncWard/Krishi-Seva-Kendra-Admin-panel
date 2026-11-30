'use client';

import { Search } from 'lucide-react';

interface ServicesToolbarProps {
  search: string;
  statusFilter: 'all' | 'active' | 'inactive';
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (value: 'all' | 'active' | 'inactive') => void;
}

export default function ServicesToolbar({
  search,
  statusFilter,
  onSearchChange,
  onStatusFilterChange,
}: ServicesToolbarProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search service by title (EN/MR/HI) or description..."
          className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
        />
      </div>

      <select
        value={statusFilter}
        onChange={(e) =>
          onStatusFilterChange(e.target.value as 'all' | 'active' | 'inactive')
        }
        aria-label="Filter by visibility status"
        className="sm:w-44 px-3.5 py-2 text-sm font-semibold border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
      >
        <option value="all">All Status</option>
        <option value="active">Active Only</option>
        <option value="inactive">Hidden / Inactive</option>
      </select>
    </div>
  );
}