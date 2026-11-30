import Link from 'next/link';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import type { AdminEnquiry, EnquiryStatus } from '@/types/admin';
import StatusBadge from '@/components/ui/StatusBadge';
import EmptyState from '@/components/ui/EmptyState';

function getStatusVariant(status: EnquiryStatus) {
  if (status === 'new') return 'danger';
  if (status === 'contacted') return 'warning';
  return 'success';
}

export default function RecentEnquiriesTable({
  enquiries,
}: {
  enquiries: AdminEnquiry[];
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-base font-extrabold text-gray-900">
          Recent Farmer Enquiries
        </h3>
        <Link
          href="/enquiries"
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:text-brand-dark"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {enquiries.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No enquiries yet"
          description="Contact form submissions from the public website will appear here."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 font-bold">Farmer Name</th>
                <th className="px-5 py-3 font-bold">Mobile</th>
                <th className="px-5 py-3 font-bold">Subject</th>
                <th className="px-5 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {enquiries.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50/70">
                  <td className="px-5 py-3.5 font-bold text-gray-900">{item.name}</td>
                  <td className="px-5 py-3.5 text-gray-700">{item.mobile}</td>
                  <td className="px-5 py-3.5 text-gray-700 max-w-xs truncate">
                    {item.subject}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge
                      label={item.status.toUpperCase()}
                      variant={getStatusVariant(item.status)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}