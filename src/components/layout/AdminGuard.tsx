'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { adminFetch, clearAdminToken, getAdminToken } from '@/lib/adminApi';
import type { AdminUser } from '@/types/admin';
import LoadingState from '@/components/ui/LoadingState';
import AdminSidebar from './AdminSidebar';
import AdminTopbar from './AdminTopbar';

interface AdminAuthContextValue {
  admin: AdminUser | null;
  isAuthenticated: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextValue>({
  admin: null,
  isAuthenticated: false,
});

// Hook for child admin pages to read current admin and avoid firing API calls before auth finishes
export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

export default function AdminGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginPage = pathname === '/login';

  useEffect(() => {
    if (isLoginPage) {
      setChecking(false);
      return;
    }

    const token = getAdminToken();
    if (!token) {
      router.replace('/login');
      return;
    }

    let cancelled = false;

    async function verifySession() {
      try {
        const res = await adminFetch<{ success: boolean; admin: AdminUser }>(
          '/api/auth/me'
        );
        if (!cancelled) {
          setAdmin(res.admin);
          setChecking(false);
        }
      } catch {
        clearAdminToken();
        if (!cancelled) router.replace('/login');
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, [isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = () => {
    clearAdminToken();
    setAdmin(null);
    router.replace('/login');
  };

  const isAuthenticated = Boolean(!checking && admin);

  return (
    <AdminAuthContext.Provider value={{ admin, isAuthenticated }}>
      {!isAuthenticated || !admin ? (
        <>
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <LoadingState message="Verifying admin session..." />
          </div>
          {/* Keep segment mounted during auth check so Next.js 16 does not drop the route */}
          <div className="hidden" aria-hidden="true">
            {children}
          </div>
        </>
      ) : (
        <div className="min-h-screen flex bg-gray-50 text-gray-900">
          <AdminSidebar
            admin={admin}
            mobileOpen={mobileOpen}
            onCloseMobile={() => setMobileOpen(false)}
            onLogout={handleLogout}
          />

          <div className="flex-1 flex flex-col min-w-0">
            <AdminTopbar
              admin={admin}
              onOpenMobileMenu={() => setMobileOpen(true)}
            />
            <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
              {children}
            </main>
          </div>
        </div>
      )}
    </AdminAuthContext.Provider>
  );
}