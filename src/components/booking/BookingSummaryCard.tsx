'use client';

import { useLocale, useTranslations } from 'next-intl';
import { SPECIALTIES } from '@/data/seed';
import type { BookingDraft } from '@/data/store';
import { formatAmmanDate, formatJod, formatTimeDisplay } from '@/domain/amman-time';
import type { Doctor } from '@/domain/types';

export function BookingSummaryCard({ draft, doctors }: { draft: BookingDraft; doctors: Doctor[] }) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('book');

  const specialty = SPECIALTIES.find((s) => s.id === draft.specialtyId);
  const resolvedDoctorId =
    draft.selectedSlot?.doctorId ??
    (draft.doctorIdOrFirst !== 'first_available' ? draft.doctorIdOrFirst : null);
  const doctor = resolvedDoctorId ? doctors.find((d) => d.id === resolvedDoctorId) : null;

  const hasAnySelection = Boolean(specialty || doctor || draft.selectedSlot || draft.patientName);

  return (
    <div className="space-y-4">
      <h2 className="text-ink text-base font-semibold">{t('summaryTitle')}</h2>

      {!hasAnySelection ? (
        <p className="text-ink-muted text-sm">{t('summaryEmpty')}</p>
      ) : (
        <dl className="space-y-3 text-sm">
          {specialty && (
            <div className="border-hairline flex items-start justify-between gap-3 border-b pb-2.5">
              <dt className="text-ink-muted">{t('specialtyLabel')}</dt>
              <dd className="text-ink text-end font-medium">
                {locale === 'ar' ? specialty.nameAr : specialty.nameEn}
              </dd>
            </div>
          )}

          {(doctor || draft.doctorIdOrFirst === 'first_available') && (
            <div className="border-hairline flex items-start justify-between gap-3 border-b pb-2.5">
              <dt className="text-ink-muted">{t('doctorLabel')}</dt>
              <dd className="text-ink text-end font-medium">
                {doctor
                  ? locale === 'ar'
                    ? doctor.nameAr
                    : doctor.nameEn
                  : t('firstAvailableTitle')}
              </dd>
            </div>
          )}

          {draft.selectedSlot && (
            <div className="border-hairline flex items-start justify-between gap-3 border-b pb-2.5">
              <dt className="text-ink-muted">{t('dateTimeLabel')}</dt>
              <dd className="text-pine text-end font-medium tabular-nums">
                {formatAmmanDate(draft.selectedSlot.date, locale, 'medium')}
                <br />
                {formatTimeDisplay(draft.selectedSlot.startTime, locale)}
              </dd>
            </div>
          )}

          {(doctor || specialty) && (
            <div className="border-hairline flex items-start justify-between gap-3 border-b pb-2.5">
              <dt className="text-ink-muted">{t('feeLabel')}</dt>
              <dd className="text-ink text-end font-semibold tabular-nums">
                {formatJod(doctor ? doctor.feeJod : specialty!.defaultFeeJod, locale)}
              </dd>
            </div>
          )}

          {draft.patientName && (
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-muted">{t('patientLabel')}</dt>
              <dd className="text-ink text-end font-medium">{draft.patientName}</dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
