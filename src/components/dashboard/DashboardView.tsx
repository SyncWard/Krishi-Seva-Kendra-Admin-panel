'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import type { AdminEnquiry, AdminService } from '@/types/admin';
import { useAdminAuth } from '@/components/layout/AdminGuard';
import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import AlertBanner from '@/components/ui/AlertBanner';
import StatsGrid, { type DashboardMetrics } from './StatsGrid';
import RecentEnquiriesTable from './RecentEnquiriesTable';

export default function DashboardView() {
  const { isAuthenticated } = useAdminAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentEnquiries, setRecentEnquiries] = useState<AdminEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) return;

    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [productsRes, outOfStockRes, cropsRes, servicesRes, enquiriesRes] =
          await Promise.all([
            adminFetch<{ total: number }>('/api/products?limit=1'),
            adminFetch<{ total: number }>('/api/products?inStock=false&limit=1'),
            adminFetch<{ total: number }>('/api/crops'),
            adminFetch<{ total: number; data: AdminService[] }>(
              '/api/services?includeInactive=true'
            ),
            adminFetch<{ total: number; newCount: number; data: AdminEnquiry[] }>(
              '/api/enquiries?limit=5'
            ),
          ]);

        if (!cancelled) {
          setMetrics({
            totalProducts: productsRes.total,
            outOfStockProducts: outOfStockRes.total,
            totalCrops: cropsRes.total,
            activeServices: servicesRes.data.filter((s) => s.isActive).length,
            totalServices: servicesRes.total,
            totalEnquiries: enquiriesRes.total,
            newEnquiries: enquiriesRes.newCount,
          });
          setRecentEnquiries(enquiriesRes.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load dashboard metrics.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Live snapshot of products, crop guides, services, and farmer enquiries."
        action={
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-dark text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Manage Products</span>
          </Link>
        }
      />

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading live store metrics..." />
      ) : (
        metrics && (
          <>
            <StatsGrid metrics={metrics} />
            <RecentEnquiriesTable enquiries={recentEnquiries} />
          </>
        )
      )}
    </div>
  );
}