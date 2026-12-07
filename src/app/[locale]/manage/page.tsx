import { Suspense } from 'react';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { ManageBookingClient } from '@/components/manage/ManageBookingClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: resolved, namespace: 'meta' });

  return {
    title: t('manageTitle'),
    alternates: {
      canonical: `/${resolved}/manage/`,
      languages: {
        ar: '/ar/manage/',
        en: '/en/manage/',
      },
    },
  };
}

export default async function ManagePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  setRequestLocale(resolved);

  return (
    <Suspense
      fallback={<div className="text-ink-muted mx-auto max-w-4xl px-4 py-12 text-sm">…</div>}
    >
      <ManageBookingClient />
    </Suspense>
  );
}
