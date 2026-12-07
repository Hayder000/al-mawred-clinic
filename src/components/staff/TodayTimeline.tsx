'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarClock, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { useClinicStore } from '@/data/store';
import {
  addDaysToDateString,
  formatAmmanDate,
  formatTimeDisplay,
  getAmmanNowParts,
} from '@/domain/amman-time';
import { formatJordanPhoneDisplay } from '@/domain/phone';
import type { Appointment, AppointmentStatus } from '@/domain/types';
import { Button } from '@/components/ui/button';
import { DoctorAvatar } from '@/components/shared/DoctorAvatar';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function TodayTimeline({
  onOpenWhatsApp,
  onOpenReschedule,
  onRequestCancel,
}: {
  onOpenWhatsApp: (apt: Appointment) => void;
  onOpenReschedule: (apt: Appointment) => void;
  onRequestCancel: (apt: Appointment) => void;
}) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff.today');
  const snapshot = useClinicStore((s) => s.snapshot);
  const changeStatus = useClinicStore((s) => s.changeStatus);

  const nowAmman = useMemo(() => getAmmanNowParts(), []);
  const [selectedDate, setSelectedDate] = useState(nowAmman.date);

  const PrevIcon = locale === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = locale === 'ar' ? ChevronLeft : ChevronRight;

  const groupedByDoctor = useMemo(() => {
    return snapshot.doctors.map((doctor) => {
      const items = snapshot.appointments
        .filter((a) => a.doctorId === doctor.id && a.date === selectedDate)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));
      return { doctor, items };
    });
  }, [snapshot.doctors, snapshot.appointments, selectedDate]);

  const sourceLabel = (source: Appointment['source']) => {
    if (source === 'walk_in') return t('sourceWalkIn');
    if (source === 'phone') return t('sourcePhone');
    return t('sourceOnline');
  };

  const renderPrimaryWorkflowButtons = (apt: Appointment) => {
    const actions: { label: string; next: AppointmentStatus }[] = [];

    if (apt.status === 'pending') {
      actions.push({ label: t('actionConfirm'), next: 'confirmed' });
    } else if (apt.status === 'confirmed') {
      actions.push({ label: t('actionArrive'), next: 'arrived' });
      actions.push({ label: t('actionNoShow'), next: 'no_show' });
    } else if (apt.status === 'arrived') {
      actions.push({ label: t('actionStartConsult'), next: 'in_consultation' });
    } else if (apt.status === 'in_consultation') {
      actions.push({ label: t('actionComplete'), next: 'completed' });
    }

    return actions.map((act) => (
      <Button
        key={act.next}
        type="button"
        size="sm"
        variant={act.next === 'no_show' ? 'outline' : 'default'}
        onClick={() => changeStatus(apt.id, act.next)}
      >
        {act.label}
      </Button>
    ));
  };

  return (
    <div className="space-y-6">
      <div className="border-hairline bg-surface flex flex-wrap items-center justify-between gap-3 rounded-[14px] border p-4">
        <div>
          <h2 className="text-ink text-lg font-semibold">{t('title')}</h2>
          <p className="text-pine text-sm">{formatAmmanDate(selectedDate, locale, 'full')}</p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={locale === 'ar' ? 'اليوم السابق' : 'Previous day'}
            onClick={() => setSelectedDate(addDaysToDateString(selectedDate, -1))}
          >
            <PrevIcon className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedDate(nowAmman.date)}
          >
            {formatAmmanDate(nowAmman.date, locale, 'short')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={locale === 'ar' ? 'اليوم التالي' : 'Next day'}
            onClick={() => setSelectedDate(addDaysToDateString(selectedDate, 1))}
          >
            <NextIcon className="size-4" />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {groupedByDoctor.map(({ doctor, items }) => (
          <section key={doctor.id} className="border-hairline bg-surface rounded-[14px] border p-5">
            <div className="border-hairline mb-4 flex items-center justify-between gap-3 border-b pb-3">
              <div className="flex items-center gap-3">
                <DoctorAvatar doctor={doctor} locale={locale} size="sm" variant="monogram" />
                <div>
                  <h3 className="text-ink text-sm font-semibold">
                    {locale === 'ar' ? doctor.nameAr : doctor.nameEn}
                  </h3>
                  <p className="text-ink-muted text-xs">
                    {locale === 'ar' ? doctor.titleAr : doctor.titleEn}
                  </p>
                </div>
              </div>
              <span className="bg-subtle text-ink rounded-[6px] px-2.5 py-1 text-xs font-medium tabular-nums">
                {items.length}
              </span>
            </div>

            {items.length === 0 ? (
              <p className="text-ink-muted py-4 text-sm">{t('noAppointments')}</p>
            ) : (
              <ul className="space-y-3">
                {items.map((apt) => (
                  <li
                    key={apt.id}
                    className="border-hairline bg-canvas rounded-[12px] border p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-pine text-xs font-semibold tabular-nums">
                          {formatTimeDisplay(apt.startTime, locale)} –{' '}
                          {formatTimeDisplay(apt.endTime, locale)} •{' '}
                          <span dir="ltr">{apt.referenceCode}</span>
                        </p>
                        <p className="text-ink mt-1 text-sm font-semibold">{apt.patientName}</p>
                        <p className="text-ink-muted text-xs">
                          <bdi dir="ltr" className="tabular-nums">
                            {formatJordanPhoneDisplay(apt.patientPhone)}
                          </bdi>{' '}
                          • {sourceLabel(apt.source)}
                        </p>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>

                    {apt.reason && <p className="text-ink-muted mt-2 text-xs">{apt.reason}</p>}

                    <div className="border-hairline mt-3 flex flex-wrap items-center gap-2 border-t pt-3">
                      {renderPrimaryWorkflowButtons(apt)}

                      {apt.status !== 'cancelled' &&
                        apt.status !== 'completed' &&
                        apt.status !== 'no_show' && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => onOpenReschedule(apt)}
                            >
                              <CalendarClock className="size-3.5" aria-hidden="true" />
                              <span>{t('actionReschedule')}</span>
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              onClick={() => onRequestCancel(apt)}
                            >
                              {t('actionCancel')}
                            </Button>
                          </>
                        )}

                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => onOpenWhatsApp(apt)}
                      >
                        <MessageCircle className="text-pine size-3.5" aria-hidden="true" />
                        <span>{t('actionWhatsapp')}</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
