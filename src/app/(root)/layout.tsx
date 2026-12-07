import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../globals.css';

export const metadata: Metadata = {
  title: 'عيادات المورد التخصصية | Al-Mawred Specialty Clinics',
  robots: { index: false, follow: true },
};

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-canvas text-ink antialiased">{children}</body>
    </html>
  );
}
