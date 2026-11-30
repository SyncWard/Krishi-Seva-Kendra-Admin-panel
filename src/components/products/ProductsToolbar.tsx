'use client';

import { Search } from 'lucide-react';
import { PRODUCT_CATEGORY_OPTIONS } from './productConstants';

interface ProductsToolbarProps {
  search: string;
  category: string;
  stockFilter: 'all' | 'in' | 'out';
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStockFilterChange: (value: 'all' | 'in' | 'out') => void;
}

export default function ProductsToolbar({
  search,
  category,
  stockFilter,
  onSearchChange,
  onCategoryChange,
  onStockFilterChange,
}: ProductsToolbarProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by product name (EN/MR/HI) or brand..."
          className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
        />
      </div>

      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Filter by category"
        className="md:w-48 px-3.5 py-2 text-sm font-semibold border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
      >
        <option value="all">All Categories</option>
        {PRODUCT_CATEGORY_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        value={stockFilter}
        onChange={(e) =>
          onStockFilterChange(e.target.value as 'all' | 'in' | 'out')
        }
        aria-label="Filter by stock status"
        className="md:w-40 px-3.5 py-2 text-sm font-semibold border border-gray-300 rounded-xl bg-white focus:outline-none focus:border-brand-primary"
      >
        <option value="all">All Stock</option>
        <option value="in">In Stock</option>
        <option value="out">Out of Stock</option>
      </select>
    </div>
  );
}