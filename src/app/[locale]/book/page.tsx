import { Suspense } from 'react';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { BookingWizardClient } from '@/components/booking/BookingWizardClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: 'meta' });

  return {
    title: t('bookTitle'),
    alternates: {
      canonical: `/${resolved}/book/`,
      languages: {
        ar: '/ar/book/',
        en: '/en/book/',
      },
    },
  };
}

export default async function BookPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  setRequestLocale(resolved);

  return (
    <Suspense
      fallback={<div className="text-ink-muted mx-auto max-w-6xl px-4 py-12 text-sm">…</div>}
    >
      <BookingWizardClient />
    </Suspense>
  );
}
