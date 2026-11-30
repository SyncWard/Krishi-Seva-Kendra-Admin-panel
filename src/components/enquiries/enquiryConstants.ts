import type { EnquiryStatus } from '@/types/admin';

export const ENQUIRY_STATUS_OPTIONS: {
  value: EnquiryStatus;
  label: string;
  badgeVariant: 'danger' | 'warning' | 'success';
}[] = [
  { value: 'new', label: 'New', badgeVariant: 'danger' },
  { value: 'contacted', label: 'Contacted', badgeVariant: 'warning' },
  { value: 'resolved', label: 'Resolved', badgeVariant: 'success' },
];

export function getEnquiryStatusMeta(status: EnquiryStatus) {
  return (
    ENQUIRY_STATUS_OPTIONS.find((item) => item.value === status) ||
    ENQUIRY_STATUS_OPTIONS[0]
  );
}

// Build a clean wa.me link with default Indian country code (91) for 10-digit numbers
export function buildWhatsAppLink(mobile: string, farmerName: string, subject: string): string {
  const digits = mobile.replace(/\D/g, '');
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const text = encodeURIComponent(
    `Namaskar ${farmerName}, regarding your enquiry "${subject}" at Kal Bhairav Krishi Seva Kendra:`
  );
  return `https://wa.me/${formatted}?text=${text}`;
}

// Format MongoDB ISO timestamp to a readable Indian date/time string
export function formatEnquiryDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}