'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Package,
  Sprout,
  Wrench,
  X,
} from 'lucide-react';
import { WEBSITE_URL } from '@/lib/adminApi';
import type { AdminUser } from '@/types/admin';
import BrandLogo from '@/components/ui/BrandLogo';

interface AdminSidebarProps {
  admin: AdminUser;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/crops', label: 'Crop Guides', icon: Sprout },
  { href: '/services', label: 'Services', icon: Wrench },
  { href: '/enquiries', label: 'Enquiries', icon: MessageSquareText },
];

export default function AdminSidebar({
  admin,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const content = (
    <div className="flex flex-col h-full bg-brand-dark text-white">
     {/* Brand Logo Block */}
      <div className="px-4 py-4 border-b border-white/10 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <BrandLogo variant="sidebar" />
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-green-100 hover:bg-white/10 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[11px] font-bold uppercase tracking-wider text-green-200 text-center">
          Admin Console
        </p>
      </div>
      
      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-green-100 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Admin Profile & Quick Actions */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="rounded-xl bg-white/10 px-3.5 py-2.5">
          <p className="text-xs font-bold text-white truncate">{admin.name}</p>
          <p className="text-[11px] text-green-200 truncate">{admin.email}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 text-xs font-semibold py-2 px-2.5 rounded-lg transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Website</span>
          </a>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-1.5 bg-red-500/85 hover:bg-red-600 text-xs font-semibold py-2 px-2.5 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            {content}
          </div>
        </div>
      )}
    </>
  );
}