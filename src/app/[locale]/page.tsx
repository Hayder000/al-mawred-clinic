import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { HomeClientSections } from '@/components/home/HomeClientSections';
import { ClinicJsonLd } from '@/components/shared/ClinicJsonLd';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  setRequestLocale(resolvedLocale);

  return (
    <>
      <ClinicJsonLd locale={resolvedLocale} />
      <HomeClientSections />
    </>
  );
}
