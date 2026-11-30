'use client';

import { useState, type FormEvent } from 'react';
import {
  Calendar,
  Loader2,
  Mail,
  MessageCircle,
  Package,
  Phone,
  X,
} from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import type { AdminEnquiry, EnquiryStatus } from '@/types/admin';
import AlertBanner from '@/components/ui/AlertBanner';
import StatusBadge from '@/components/ui/StatusBadge';
import {
  buildWhatsAppLink,
  ENQUIRY_STATUS_OPTIONS,
  formatEnquiryDate,
  getEnquiryStatusMeta,
} from './enquiryConstants';

interface EnquiryDetailModalProps {
  enquiry: AdminEnquiry;
  onClose: () => void;
  onUpdated: (updated: AdminEnquiry) => void;
}

export default function EnquiryDetailModal({
  enquiry,
  onClose,
  onUpdated,
}: EnquiryDetailModalProps) {
  const [status, setStatus] = useState<EnquiryStatus>(enquiry.status);
  const [adminNotes, setAdminNotes] = useState(enquiry.adminNotes || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const statusMeta = getEnquiryStatusMeta(enquiry.status);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const res = await adminFetch<{ success: boolean; data: AdminEnquiry }>(
        `/api/enquiries/${enquiry._id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status,
            adminNotes: adminNotes.trim(),
          }),
        }
      );
      onUpdated(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update enquiry.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-brand-dark text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-extrabold">{enquiry.name}</h2>
              <StatusBadge
                label={statusMeta.label.toUpperCase()}
                variant={statusMeta.badgeVariant}
              />
            </div>
            <p className="text-xs text-green-100 mt-0.5 inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Received {formatEnquiryDate(enquiry.createdAt)}</span>
              <span>•</span>
              <span className="uppercase">Locale: {enquiry.locale}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          {/* Quick Farmer Contact Strip */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`tel:${enquiry.mobile}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Call {enquiry.mobile}</span>
            </a>

            <a
              href={buildWhatsAppLink(enquiry.mobile, enquiry.name, enquiry.subject)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-100 hover:bg-green-200 text-green-900 text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Reply on WhatsApp</span>
            </a>

            {enquiry.email && (
              <a
                href={`mailto:${enquiry.email}`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{enquiry.email}</span>
              </a>
            )}
          </div>

          {/* Enquiry Message Card */}
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 space-y-2.5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">
                Subject
              </p>
              <p className="text-sm font-extrabold text-gray-900 mt-0.5">
                {enquiry.subject}
              </p>
            </div>

            {enquiry.productSlug && (
              <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-brand-mint text-brand-dark px-2.5 py-1 rounded-lg">
                <Package className="w-3.5 h-3.5" />
                <span>Product: {enquiry.productSlug}</span>
              </div>
            )}

            <div className="pt-1">
              <p className="text-[11px] font-bold uppercase tracking-wide text-gray-500">
                Message
              </p>
              <p className="text-sm text-gray-800 mt-1 whitespace-pre-wrap leading-relaxed">
                {enquiry.message}
              </p>
            </div>
          </div>

          {/* Admin Follow-Up Form */}
          <form onSubmit={handleSave} className="space-y-4">
            <AlertBanner type="error" message={error} />

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Follow-Up Status
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      status === opt.value
                        ? 'border-brand-primary bg-brand-mint text-brand-dark'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="enquiry-admin-notes"
                className="block text-xs font-bold text-gray-700 mb-1"
              >
                Internal Admin Notes
              </label>
              <textarea
                id="enquiry-admin-notes"
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="e.g., Called farmer at 11 AM, shared rate for 5 packs of Pioneer P3412..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{saving ? 'Saving...' : 'Save Updates'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}