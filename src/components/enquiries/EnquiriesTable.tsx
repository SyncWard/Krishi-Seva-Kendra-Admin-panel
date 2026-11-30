'use client';

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
  MessageSquareText,
  Phone,
  Trash2,
} from 'lucide-react';
import type { AdminEnquiry, EnquiryStatus } from '@/types/admin';
import EmptyState from '@/components/ui/EmptyState';
import {
  buildWhatsAppLink,
  ENQUIRY_STATUS_OPTIONS,
  formatEnquiryDate,
} from './enquiryConstants';

interface EnquiriesTableProps {
  enquiries: AdminEnquiry[];
  busyId: string | null;
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (nextPage: number) => void;
  onQuickStatusChange: (enquiry: AdminEnquiry, nextStatus: EnquiryStatus) => void;
  onView: (enquiry: AdminEnquiry) => void;
  onDelete: (enquiry: AdminEnquiry) => void;
}

const STATUS_SELECT_STYLE: Record<EnquiryStatus, string> = {
  new: 'bg-red-50 text-red-700 border-red-200',
  contacted: 'bg-amber-50 text-amber-800 border-amber-200',
  resolved: 'bg-green-50 text-green-800 border-green-200',
};

export default function EnquiriesTable({
  enquiries,
  busyId,
  page,
  totalPages,
  total,
  onPageChange,
  onQuickStatusChange,
  onView,
  onDelete,
}: EnquiriesTableProps) {
  if (enquiries.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs">
        <EmptyState
          icon={MessageSquareText}
          title="No enquiries found"
          description="Farmer enquiries submitted from the public Contact Us page will appear here."
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
            <tr>
              <th className="px-5 py-3.5 font-bold">Farmer &amp; Contact</th>
              <th className="px-4 py-3.5 font-bold">Enquiry Details</th>
              <th className="px-4 py-3.5 font-bold">Received</th>
              <th className="px-4 py-3.5 font-bold">Status</th>
              <th className="px-5 py-3.5 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {enquiries.map((item) => (
              <tr key={item._id} className="hover:bg-gray-50/70">
                {/* Farmer Info + Direct Call/WhatsApp */}
                <td className="px-5 py-3.5 align-top">
                  <p className="font-bold text-gray-900">{item.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-semibold text-gray-600">
                      {item.mobile}
                    </span>
                    <a
                      href={`tel:${item.mobile}`}
                      title={`Call ${item.name}`}
                      className="p-1 rounded-md bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                    >
                      <Phone className="w-3 h-3" />
                    </a>
                    <a
                      href={buildWhatsAppLink(item.mobile, item.name, item.subject)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`WhatsApp ${item.name}`}
                      className="p-1 rounded-md bg-green-50 text-green-700 hover:bg-green-100 transition-colors"
                    >
                      <MessageCircle className="w-3 h-3" />
                    </a>
                  </div>
                </td>

                {/* Subject & Message Snippet */}
                <td className="px-4 py-3.5 align-top max-w-sm">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-gray-900 truncate">{item.subject}</p>
                    <span className="text-[10px] font-bold uppercase bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded shrink-0">
                      {item.locale}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">
                    {item.message}
                  </p>
                  {item.adminNotes && (
                    <p className="text-[11px] font-semibold text-brand-primary mt-1 truncate">
                      Note: {item.adminNotes}
                    </p>
                  )}
                </td>

                {/* Timestamp */}
                <td className="px-4 py-3.5 align-top text-xs text-gray-600 whitespace-nowrap">
                  {formatEnquiryDate(item.createdAt)}
                </td>

                {/* Quick Status Dropdown */}
                <td className="px-4 py-3.5 align-top">
                  <select
                    value={item.status}
                    disabled={busyId === item._id}
                    aria-label={`Change status for ${item.name}`}
                    onChange={(e) =>
                      onQuickStatusChange(item, e.target.value as EnquiryStatus)
                    }
                    className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border cursor-pointer focus:outline-none disabled:opacity-50 ${STATUS_SELECT_STYLE[item.status]}`}
                  >
                    {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </td>

                {/* View & Delete Actions */}
                <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-brand-dark bg-brand-mint hover:bg-green-200 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => onDelete(item)}
                      aria-label={`Delete enquiry from ${item.name}`}
                      className="p-2 rounded-lg text-gray-600 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-4 text-xs font-semibold text-gray-600">
          <span>
            Showing page {page} of {totalPages} ({total} total enquiries)
          </span>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(page - 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(page + 1)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}