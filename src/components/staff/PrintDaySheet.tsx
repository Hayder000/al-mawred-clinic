'use client';

import { useLocale, useTranslations } from 'next-intl';
import { formatAmmanDate, formatTimeDisplay } from '@/domain/amman-time';
import { formatJordanPhoneDisplay } from '@/domain/phone';
import type { Appointment, Doctor } from '@/domain/types';

export function PrintDaySheet({
  date,
  appointments,
  doctors,
}: {
  date: string;
  appointments: Appointment[];
  doctors: Doctor[];
}) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff.print');
  const tStatus = useTranslations('statuses');

  const dayList = appointments
    .filter((a) => a.date === date && a.status !== 'cancelled')
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <section className="hidden p-6 text-black print:block">
      <div className="mb-4 border-b border-black/30 pb-3">
        <h1 className="text-lg font-bold">{t('sheetTitle')}</h1>
        <p className="text-sm">{formatAmmanDate(date, locale, 'full')}</p>
      </div>

      <table className="w-full border-collapse text-start text-xs">
        <thead>
          <tr className="border-b border-black/40">
            <th className="py-2 pe-3 text-start">{t('timeCol')}</th>
            <th className="py-2 pe-3 text-start">{t('patientCol')}</th>
            <th className="py-2 pe-3 text-start">{t('phoneCol')}</th>
            <th className="py-2 pe-3 text-start">{t('doctorCol')}</th>
            <th className="py-2 text-start">{t('statusCol')}</th>
          </tr>
        </thead>
        <tbody>
          {dayList.map((apt) => {
            const doc = doctors.find((d) => d.id === apt.doctorId);
            return (
              <tr key={apt.id} className="border-b border-black/15">
                <td className="py-2 pe-3 tabular-nums">
                  {formatTimeDisplay(apt.startTime, locale)}
                </td>
                <td className="py-2 pe-3 font-medium">
                  {apt.patientName} ({apt.referenceCode})
                </td>
                <td className="py-2 pe-3 tabular-nums" dir="ltr">
                  {formatJordanPhoneDisplay(apt.patientPhone)}
                </td>
                <td className="py-2 pe-3">
                  {doc ? (locale === 'ar' ? doc.nameAr : doc.nameEn) : ''}
                </td>
                <td className="py-2">{tStatus(apt.status)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
