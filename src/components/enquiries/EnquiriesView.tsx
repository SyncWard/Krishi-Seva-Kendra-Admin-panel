'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import type { AdminEnquiry, EnquiryStatus } from '@/types/admin';
import { useAdminAuth } from '@/components/layout/AdminGuard';
import PageHeader from '@/components/ui/PageHeader';
import LoadingState from '@/components/ui/LoadingState';
import AlertBanner from '@/components/ui/AlertBanner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import EnquiriesToolbar, { type EnquiryFilterStatus } from './EnquiriesToolbar';
import EnquiriesTable from './EnquiriesTable';
import EnquiryDetailModal from './EnquiryDetailModal';

interface EnquiriesApiResponse {
  success: boolean;
  total: number;
  newCount: number;
  page: number;
  totalPages: number;
  data: AdminEnquiry[];
}

export default function EnquiriesView() {
  const { isAuthenticated } = useAdminAuth();

  const [enquiries, setEnquiries] = useState<AdminEnquiry[]>([]);
  const [total, setTotal] = useState(0);
  const [newCount, setNewCount] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [statusFilter, setStatusFilter] = useState<EnquiryFilterStatus>('all');
  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const [selectedEnquiry, setSelectedEnquiry] = useState<AdminEnquiry | null>(
    null
  );
  const [deletingEnquiry, setDeletingEnquiry] = useState<AdminEnquiry | null>(
    null
  );

  const fetchEnquiries = useCallback(async () => {
    if (!isAuthenticated) return;

    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '20',
      });
      if (statusFilter !== 'all') {
        params.set('status', statusFilter);
      }

      const res = await adminFetch<EnquiriesApiResponse>(
        `/api/enquiries?${params.toString()}`
      );
      setEnquiries(res.data);
      setTotal(res.total);
      setNewCount(res.newCount);
      setTotalPages(Math.max(1, res.totalPages));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load enquiries.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, page, statusFilter]);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchEnquiries();
  }, [isAuthenticated, fetchEnquiries]);

  // Reset pagination when changing status filter
  const handleStatusFilterChange = (nextStatus: EnquiryFilterStatus) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  // Client-side search across current page rows
  const filteredEnquiries = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return enquiries;

    return enquiries.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.mobile.toLowerCase().includes(query) ||
        item.subject.toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query)
    );
  }, [enquiries, search]);

  const handleQuickStatusChange = async (
    enquiry: AdminEnquiry,
    nextStatus: EnquiryStatus
  ) => {
    if (enquiry.status === nextStatus) return;

    setBusyId(enquiry._id);
    setError('');
    try {
      await adminFetch<{ success: boolean; data: AdminEnquiry }>(
        `/api/enquiries/${enquiry._id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      await fetchEnquiries();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update enquiry status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEnquiry) return;

    setBusyId(deletingEnquiry._id);
    setError('');
    try {
      await adminFetch(`/api/enquiries/${deletingEnquiry._id}`, {
        method: 'DELETE',
      });
      setDeletingEnquiry(null);
      await fetchEnquiries();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete enquiry.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Farmer Enquiries"
        subtitle="Track incoming leads from the website, reply via Call/WhatsApp, and log follow-up notes."
        action={
          <button
            type="button"
            onClick={fetchEnquiries}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 text-sm font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        }
      />

      <EnquiriesToolbar
        search={search}
        statusFilter={statusFilter}
        newCount={newCount}
        onSearchChange={setSearch}
        onStatusFilterChange={handleStatusFilterChange}
      />

      <AlertBanner type="error" message={error} />

      {loading ? (
        <LoadingState message="Loading farmer enquiries..." />
      ) : (
        <EnquiriesTable
          enquiries={filteredEnquiries}
          busyId={busyId}
          page={page}
          totalPages={totalPages}
          total={total}
          onPageChange={setPage}
          onQuickStatusChange={handleQuickStatusChange}
          onView={setSelectedEnquiry}
          onDelete={setDeletingEnquiry}
        />
      )}

      {selectedEnquiry && (
        <EnquiryDetailModal
          enquiry={selectedEnquiry}
          onClose={() => setSelectedEnquiry(null)}
          onUpdated={() => {
            setSelectedEnquiry(null);
            fetchEnquiries();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deletingEnquiry)}
        title="Delete Enquiry"
        description={`Are you sure you want to permanently delete the enquiry from "${deletingEnquiry?.name}"?`}
        loading={busyId === deletingEnquiry?._id}
        onCancel={() => setDeletingEnquiry(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}