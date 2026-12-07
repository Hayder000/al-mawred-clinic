'use client';

import { useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowLeft, ArrowRight, CalendarPlus, Clock, Languages, MapPin } from 'lucide-react';
import { SPECIALTIES } from '@/data/seed';
import { useClinicStore } from '@/data/store';
import {
  addDaysToDateString,
  formatAmmanDate,
  formatJod,
  formatTimeDisplay,
  getAmmanNowParts,
} from '@/domain/amman-time';
import { generateSlotsForDoctorDay } from '@/domain/scheduling';
import type { DayOfWeek } from '@/domain/types';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { DoctorAvatar } from '@/components/shared/DoctorAvatar';

const WEEKDAY_ORDER: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6];

export function DoctorProfileClient({ doctorId }: { doctorId: string }) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('doctors');
  const tLang = useTranslations('languages');
  const snapshot = useClinicStore((s) => s.snapshot);

  const doctor = snapshot.doctors.find((d) => d.id === doctorId) ?? snapshot.doctors[0]!;
  const schedule =
    snapshot.schedules.find((s) => s.doctorId === doctor.id) ?? snapshot.schedules[0]!;
  const specialty = SPECIALTIES.find((s) => s.id === doctor.specialtyId);

  const nowAmman = useMemo(() => getAmmanNowParts(), []);
  const BackArrow = locale === 'ar' ? ArrowRight : ArrowLeft;

  const upcomingDays = useMemo(() => {
    return Array.from({ length: 5 }, (_, idx) => {
      const date = addDaysToDateString(nowAmman.date, idx);
      const slots = generateSlotsForDoctorDay({
        doctor,
        schedule,
        date,
        appointments: snapshot.appointments,
        timeOff: snapshot.timeOff,
        nowAmman,
      });
      return { date, slots };
    });
  }, [doctor, schedule, snapshot, nowAmman]);

  const docName = locale === 'ar' ? doctor.nameAr : doctor.nameEn;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-6">
        <Link
          href="/doctors"
          className="text-ink-muted hover:text-ink inline-flex min-h-11 items-center gap-2 rounded-[10px] px-2 text-sm font-medium"
        >
          <BackArrow className="size-4" aria-hidden="true" />
          <span>{t('backToDoctors')}</span>
        </Link>
      </div>

      <div className="border-hairline bg-surface rounded-[14px] border p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4 sm:items-center">
            <DoctorAvatar doctor={doctor} locale={locale} size="lg" />
            <div className="space-y-1">
              <p className="text-pine text-xs font-semibold">
                {specialty ? (locale === 'ar' ? specialty.nameAr : specialty.nameEn) : ''}
              </p>
              <h1 className="text-ink text-2xl font-bold sm:text-3xl">{docName}</h1>
              <p className="text-ink-muted text-sm">
                {locale === 'ar' ? doctor.titleAr : doctor.titleEn}
              </p>
            </div>
          </div>

          <Button asChild size="lg" className="shrink-0">
            <Link href={`/book?doctor=${doctor.id}`}>
              <CalendarPlus className="size-4" aria-hidden="true" />
              <span>{t('bookWithDoctor', { name: docName })}</span>
            </Link>
          </Button>
        </div>

        <p className="border-hairline text-ink-muted mt-6 border-t pt-6 text-sm leading-relaxed sm:text-base">
          {locale === 'ar' ? doctor.bioAr : doctor.bioEn}
        </p>

        <dl className="bg-subtle mt-6 grid gap-3 rounded-[10px] p-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-ink-muted text-xs">{t('consultationFee')}</dt>
            <dd className="text-ink mt-0.5 font-semibold tabular-nums">
              {formatJod(doctor.feeJod, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted flex items-center gap-1.5 text-xs">
              <Clock className="text-pine size-3.5" aria-hidden="true" />
              <span>{t('slotDuration')}</span>
            </dt>
            <dd className="text-ink mt-0.5 font-semibold tabular-nums">
              {doctor.slotDurationMin} {t('minutes')}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted flex items-center gap-1.5 text-xs">
              <Languages className="text-pine size-3.5" aria-hidden="true" />
              <span>{t('languagesSpoken')}</span>
            </dt>
            <dd className="text-ink mt-0.5 font-semibold">
              {doctor.languages.map((l) => tLang(l)).join(' · ')}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted flex items-center gap-1.5 text-xs">
              <MapPin className="text-pine size-3.5" aria-hidden="true" />
              <span>{t('roomLabel')}</span>
            </dt>
            <dd className="text-ink mt-0.5 font-semibold tabular-nums">
              {t('roomLabel')} {doctor.roomNumber}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="border-hairline bg-surface rounded-[14px] border p-6 lg:col-span-5">
          <h2 className="text-ink text-base font-semibold">{t('weeklyScheduleTitle')}</h2>
          <ul className="divide-hairline mt-4 divide-y text-sm">
            {WEEKDAY_ORDER.map((dow) => {
              const hours = schedule.weeklyHours[dow];
              return (
                <li key={dow} className="flex items-center justify-between py-2.5">
                  <span className="text-ink font-medium">{t(`weekdays.${dow}`)}</span>
                  {hours.enabled ? (
                    <span className="text-ink-muted text-xs tabular-nums">
                      {formatTimeDisplay(hours.start, locale)} –{' '}
                      {formatTimeDisplay(hours.end, locale)}
                    </span>
                  ) : (
                    <span className="bg-subtle text-ink-muted rounded-[6px] px-2 py-0.5 text-xs">
                      {t('dayClosed')}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="border-hairline bg-surface rounded-[14px] border p-6 lg:col-span-7">
          <h2 className="text-ink text-base font-semibold">{t('nextSevenDaysTitle')}</h2>
          <div className="mt-4 space-y-4">
            {upcomingDays.map(({ date, slots }) => (
              <div key={date} className="border-hairline border-b pb-4 last:border-b-0 last:pb-0">
                <p className="text-ink mb-2 text-sm font-medium">
                  {formatAmmanDate(date, locale, 'full')}
                </p>
                {slots.length === 0 ? (
                  <p className="text-ink-muted text-xs">{t('noSlotsThisDay')}</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {slots.slice(0, 6).map((slot) => (
                      <Link
                        key={slot.startTime}
                        href={`/book?doctor=${doctor.id}&date=${date}&time=${slot.startTime}`}
                        className="border-hairline bg-canvas text-ink hover:border-pine hover:bg-pine-soft hover:text-pine inline-flex min-h-11 items-center rounded-[10px] border px-3 text-xs font-medium tabular-nums transition-colors"
                      >
                        {formatTimeDisplay(slot.startTime, locale)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
