'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import type { AdminCropGuide } from '@/types/admin';
import { useAdminAuth } from '@/components/layout/AdminGuard';
import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import AlertBanner from '@/components/ui/AlertBanner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import CropsToolbar from './CropsToolbar';
import CropsGrid from './CropsGrid';
import CropFormModal from './CropFormModal';

export default function CropsView() {
  const { isAuthenticated } = useAdminAuth();

  const [crops, setCrops] = useState<AdminCropGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [season, setSeason] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<AdminCropGuide | null>(null);
  const [deletingCrop, setDeletingCrop] = useState<AdminCropGuide | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchCrops = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (season !== 'all') params.set('season', season);
      if (search.trim()) params.set('search', search.trim());

      const query = params.toString();
      const res = await adminFetch<{ success: boolean; data: AdminCropGuide[] }>(
        `/api/crops${query ? `?${query}` : ''}`
      );
      setCrops(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load crop guides.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, season, search]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      fetchCrops();
    }, 250);
    return () => clearTimeout(timer);
  }, [isAuthenticated, fetchCrops]);

  const handleTogglePopular = async (crop: AdminCropGuide) => {
    setBusyId(crop._id);
    setError('');
    try {
      const res = await adminFetch<{ success: boolean; data: AdminCropGuide }>(
        `/api/crops/${crop._id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ isPopular: !crop.isPopular }),
        }
      );
      setCrops((prev) =>
        prev.map((item) => (item._id === crop._id ? res.data : item))
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update popular status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCrop) return;

    setBusyId(deletingCrop._id);
    setError('');
    try {
      await adminFetch(`/api/crops/${deletingCrop._id}`, {
        method: 'DELETE',
      });
      setCrops((prev) => prev.filter((item) => item._id !== deletingCrop._id));
      setDeletingCrop(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete crop guide.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crop Guides Manager"
        subtitle="Manage seasonal sowing schedules, soil/water advice, tips, and disease info."
        action={
          <button
            type="button"
            onClick={() => {
              setEditingCrop(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-dark text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Crop Guide</span>
          </button>
        }
      />

      <CropsToolbar
        search={search}
        season={season}
        onSearchChange={setSearch}
        onSeasonChange={setSeason}
      />

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading crop guides..." />
      ) : (
        <CropsGrid
          crops={crops}
          busyId={busyId}
          onTogglePopular={handleTogglePopular}
          onEdit={(item) => {
            setEditingCrop(item);
            setModalOpen(true);
          }}
          onDelete={setDeletingCrop}
        />
      )}

      {modalOpen && (
        <CropFormModal
          crop={editingCrop}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            fetchCrops();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingCrop)}
        title="Delete Crop Guide"
        description={`Are you sure you want to delete "${deletingCrop?.name.en}"? This action cannot be undone.`}
        loading={busyId === deletingCrop?._id}
        onCancel={() => setDeletingCrop(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}