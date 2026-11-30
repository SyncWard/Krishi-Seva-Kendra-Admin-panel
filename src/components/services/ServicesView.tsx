'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import type { AdminService } from '@/types/admin';
import { useAdminAuth } from '@/components/layout/AdminGuard';
import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import AlertBanner from '@/components/ui/AlertBanner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import ServicesToolbar from './ServicesToolbar';
import ServicesList from './ServicesList';
import ServiceFormModal from './ServiceFormModal';

export default function ServicesView() {
  const { isAuthenticated } = useAdminAuth();

  const [services, setServices] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'active' | 'inactive'
  >('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<AdminService | null>(
    null
  );
  const [deletingService, setDeletingService] = useState<AdminService | null>(
    null
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchServices = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    setError('');
    try {
      const res = await adminFetch<{ success: boolean; data: AdminService[] }>(
        '/api/services?includeInactive=true'
      );
      setServices(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load services.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchServices();
  }, [isAuthenticated, fetchServices]);

  // Filter services locally for instant feedback
  const filteredServices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return services.filter((item) => {
      if (statusFilter === 'active' && !item.isActive) return false;
      if (statusFilter === 'inactive' && item.isActive) return false;

      if (!query) return true;

      return (
        item.title.en.toLowerCase().includes(query) ||
        item.title.mr.toLowerCase().includes(query) ||
        item.title.hi.toLowerCase().includes(query) ||
        item.shortDesc.en.toLowerCase().includes(query)
      );
    });
  }, [services, search, statusFilter]);

  const handleToggleActive = async (service: AdminService) => {
    setBusyId(service._id);
    setError('');
    try {
      const res = await adminFetch<{ success: boolean; data: AdminService }>(
        `/api/services/${service._id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ isActive: !service.isActive }),
        }
      );
      setServices((prev) =>
        prev.map((item) => (item._id === service._id ? res.data : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update service status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingService) return;

    setBusyId(deletingService._id);
    setError('');
    try {
      await adminFetch(`/api/services/${deletingService._id}`, {
        method: 'DELETE',
      });
      setServices((prev) =>
        prev.filter((item) => item._id !== deletingService._id)
      );
      setDeletingService(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete service.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const nextOrder =
    services.length > 0
      ? Math.max(...services.map((s) => s.order || 0)) + 1
      : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services Manager"
        subtitle="Manage Krishi Seva Kendra advisory services, display order, and WhatsApp prompts."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingService(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-dark text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </button>
        }
      />

      <ServicesToolbar
        search={search}
        statusFilter={statusFilter}
        onSearchChange={setSearch}
        onStatusFilterChange={setStatusFilter}
      />

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading services..." />
      ) : (
        <ServicesList
          services={filteredServices}
          busyId={busyId}
          onToggleActive={handleToggleActive}
          onEdit={(item) => {
            setEditingService(item);
            setModalOpen(true);
          }}
          onDelete={setDeletingService}
        />
      )}

      {modalOpen && (
        <ServiceFormModal
          service={editingService}
          defaultOrder={nextOrder}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            fetchServices();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingService)}
        title="Delete Service"
        description={`Are you sure you want to delete "${deletingService?.title.en}"? This action cannot be undone.`}
        loading={busyId === deletingService?._id}
        onCancel={() => setDeletingService(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}