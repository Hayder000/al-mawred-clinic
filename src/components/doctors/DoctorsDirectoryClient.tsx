'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { motion } from 'motion/react';
import { SPECIALTIES } from '@/data/seed';
import { useClinicStore } from '@/data/store';
import {
  formatAmmanDate,
  formatJod,
  formatTimeDisplay,
  getAmmanNowParts,
} from '@/domain/amman-time';
import { findNextAvailableSlot } from '@/domain/scheduling';
import type { SpecialtyId } from '@/domain/types';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { DoctorAvatar } from '@/components/shared/DoctorAvatar';

export function DoctorsDirectoryClient() {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('doctors');
  const tHome = useTranslations('home');
  const tLang = useTranslations('languages');
  const snapshot = useClinicStore((s) => s.snapshot);
  const [selectedSpecialty, setSelectedSpecialty] = useState<'all' | SpecialtyId>('all');

  const nowAmman = useMemo(() => getAmmanNowParts(), []);

  const filteredDoctors = useMemo(() => {
    const list =
      selectedSpecialty === 'all'
        ? snapshot.doctors
        : snapshot.doctors.filter((d) => d.specialtyId === selectedSpecialty);

    return list.map((doctor) => {
      const specialty = SPECIALTIES.find((s) => s.id === doctor.specialtyId);
      const nextSlot = findNextAvailableSlot({
        doctors: [doctor],
        schedules: snapshot.schedules,
        fromDate: nowAmman.date,
        appointments: snapshot.appointments,
        timeOff: snapshot.timeOff,
        nowAmman,
        maxDays: 14,
      });
      return { doctor, specialty, nextSlot };
    });
  }, [snapshot, selectedSpecialty, nowAmman]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-ink text-3xl font-bold sm:text-4xl">{t('pageTitle')}</h1>
        <p className="text-ink-muted text-sm sm:text-base">{t('pageSubtitle')}</p>
      </div>

      <div
        role="group"
        aria-label={t('pageTitle')}
        className="mt-8 flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setSelectedSpecialty('all')}
          className={cn(
            'min-h-[45px] cursor-pointer rounded-[10px] border px-4 text-sm font-medium transition-colors',
            selectedSpecialty === 'all'
              ? 'border-pine bg-pine text-white'
              : 'border-hairline bg-surface text-ink hover:bg-subtle',
          )}
        >
          {t('allSpecialties')}
        </button>
        {SPECIALTIES.map((spec) => (
          <button
            key={spec.id}
            type="button"
            onClick={() => setSelectedSpecialty(spec.id)}
            className={cn(
              'min-h-[45px] cursor-pointer rounded-[10px] border px-4 text-sm font-medium transition-colors',
              selectedSpecialty === spec.id
                ? 'border-pine bg-pine text-white'
                : 'border-hairline bg-surface text-ink hover:bg-subtle',
            )}
          >
            {locale === 'ar' ? spec.nameAr : spec.nameEn}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {filteredDoctors.map(({ doctor, specialty, nextSlot }, idx) => (
          <motion.article
            key={`${selectedSpecialty}-${doctor.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="border-hairline bg-surface hover:border-pine/35 flex flex-col justify-between rounded-[14px] border p-6 transition-[border-color,box-shadow] duration-200 hover:shadow-[0_6px_20px_-8px_rgba(20,35,30,0.1)]"
          >
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <DoctorAvatar doctor={doctor} locale={locale} size="md" />
                <div className="min-w-0">
                  <h2 className="text-ink text-lg font-semibold">
                    {locale === 'ar' ? doctor.nameAr : doctor.nameEn}
                  </h2>
                  <p className="text-pine text-sm font-medium">
                    {specialty ? (locale === 'ar' ? specialty.nameAr : specialty.nameEn) : ''}
                  </p>
                  <p className="text-ink-muted mt-0.5 text-xs">
                    {locale === 'ar' ? doctor.titleAr : doctor.titleEn}
                  </p>
                </div>
              </div>

              <p className="text-ink-muted text-sm leading-relaxed">
                {locale === 'ar' ? doctor.bioAr : doctor.bioEn}
              </p>

              <dl className="bg-subtle grid grid-cols-3 gap-2 rounded-[10px] p-3 text-xs">
                <div>
                  <dt className="text-ink-muted">{t('consultationFee')}</dt>
                  <dd className="text-ink mt-0.5 font-semibold tabular-nums">
                    {formatJod(doctor.feeJod, locale)}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">{t('slotDuration')}</dt>
                  <dd className="text-ink mt-0.5 font-semibold tabular-nums">
                    {doctor.slotDurationMin} {t('minutes')}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">{t('languagesSpoken')}</dt>
                  <dd className="text-ink mt-0.5 font-semibold">
                    {doctor.languages.map((l) => tLang(l)).join(' · ')}
                  </dd>
                </div>
              </dl>

              <div className="text-xs">
                <span className="text-ink-muted">{tHome('nextSlotLabel')}: </span>
                {nextSlot ? (
                  <span className="text-pine font-semibold tabular-nums">
                    {formatAmmanDate(nextSlot.date, locale, 'medium')} •{' '}
                    {formatTimeDisplay(nextSlot.startTime, locale)}
                  </span>
                ) : (
                  <span className="text-ink-muted">{tHome('noNearSlots')}</span>
                )}
              </div>
            </div>

            <div className="border-hairline mt-5 flex flex-wrap gap-2 border-t pt-4">
              <Button asChild variant="outline" className="flex-1">
                <Link href={`/doctors/${doctor.slug}`}>{tHome('viewProfile')}</Link>
              </Button>
              <Button asChild className="flex-1">
                <Link href={`/book?doctor=${doctor.id}`}>{tHome('bookWithDoctor')}</Link>
              </Button>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  );
}
