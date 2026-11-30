'use client';

import { Menu, ShieldCheck } from 'lucide-react';
import type { AdminUser } from '@/types/admin';

interface AdminTopbarProps {
  admin: AdminUser;
  onOpenMobileMenu: () => void;
}

export default function AdminTopbar({ admin, onOpenMobileMenu }: AdminTopbarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm sm:text-base font-extrabold text-brand-dark truncate">
          Kal Bhairav Krishi Seva Kendra — Admin Panel
        </h1>
      </div>

      <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-brand-mint text-brand-dark px-3 py-1 rounded-full shrink-0">
        <ShieldCheck className="w-3.5 h-3.5 text-brand-primary" />
        <span className="capitalize">{admin.role}</span>
      </span>
    </header>
  );
}