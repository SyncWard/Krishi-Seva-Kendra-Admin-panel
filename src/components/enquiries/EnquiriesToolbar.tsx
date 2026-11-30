'use client';

import { Search } from 'lucide-react';
import type { EnquiryStatus } from '@/types/admin';

export type EnquiryFilterStatus = 'all' | EnquiryStatus;

interface EnquiriesToolbarProps {
  search: string;
  statusFilter: EnquiryFilterStatus;
  newCount: number;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (status: EnquiryFilterStatus) => void;
}

const FILTER_TABS: { value: EnquiryFilterStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'resolved', label: 'Resolved' },
];

export default function EnquiriesToolbar({
  search,
  statusFilter,
  newCount,
  onSearchChange,
  onStatusFilterChange,
}: EnquiriesToolbarProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {FILTER_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onStatusFilterChange(tab.value)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-brand-dark text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>{tab.label}</span>
              {tab.value === 'new' && newCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    active ? 'bg-brand-amber text-brand-dark' : 'bg-red-600 text-white'
                  }`}
                >
                  {newCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Local Search Input */}
      <div className="relative lg:w-80">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search farmer, mobile, or subject..."
          className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
        />
      </div>
    </div>
  );
}