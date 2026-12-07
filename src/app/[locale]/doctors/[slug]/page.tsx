import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { DOCTORS } from '@/data/seed';
import { routing } from '@/i18n/routing';
import { DoctorProfileClient } from '@/components/doctors/DoctorProfileClient';

export function generateStaticParams() {
  return DOCTORS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const doctor = DOCTORS.find((d) => d.slug === slug);
  if (!doctor) {
    return {};
  }

  return {
    title: resolved === 'ar' ? doctor.nameAr : doctor.nameEn,
    description: resolved === 'ar' ? doctor.bioAr : doctor.bioEn,
    alternates: {
      canonical: `/${resolved}/doctors/${slug}/`,
      languages: {
        ar: `/ar/doctors/${slug}/`,
        en: `/en/doctors/${slug}/`,
      },
    },
  };
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  setRequestLocale(resolved);

  const doctor = DOCTORS.find((d) => d.slug === slug);
  if (!doctor) {
    notFound();
  }

  return <DoctorProfileClient doctorId={doctor.id} />;
}
