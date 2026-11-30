import type { Metadata } from 'next';
import './globals.css';
import AdminGuard from '@/components/layout/AdminGuard';

export const metadata: Metadata = {
  title: 'Admin Panel | Kal Bhairav Krishi Seva Kendra',
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <AdminGuard>{children}</AdminGuard>
      </body>
    </html>
  );
}