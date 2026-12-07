'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarClock, ChevronLeft, ChevronRight, Plus, XCircle } from 'lucide-react';
import { useClinicStore } from '@/data/store';
import {
  addDaysToDateString,
  formatAmmanDate,
  formatTimeDisplay,
  getAmmanNowParts,
  getDayOfWeekFromDateString,
} from '@/domain/amman-time';
import type { Appointment } from '@/domain/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function StaffCalendar({
  onOpenWalkIn,
  onOpenReschedule,
  onRequestCancel,
}: {
  onOpenWalkIn: () => void;
  onOpenReschedule: (apt: Appointment) => void;
  onRequestCancel: (apt: Appointment) => void;
}) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff.calendar');
  const tToday = useTranslations('staff.today');
  const snapshot = useClinicStore((s) => s.snapshot);

  const nowAmman = useMemo(() => getAmmanNowParts(), []);
  const [viewMode, setViewMode] = useState<'day' | 'week'>('week');
  const [anchorDate, setAnchorDate] = useState(nowAmman.date);
  const [doctorFilter, setDoctorFilter] = useState<string>('all');

  const PrevIcon = locale === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = locale === 'ar' ? ChevronLeft : ChevronRight;

  const visibleDates = useMemo(() => {
    if (viewMode === 'day') {
      return [anchorDate];
    }
    const dow = getDayOfWeekFromDateString(anchorDate);
    const weekStart = addDaysToDateString(anchorDate, -dow);
    return Array.from({ length: 7 }, (_, i) => addDaysToDateString(weekStart, i));
  }, [viewMode, anchorDate]);

  const filteredAppointments = useMemo(() => {
    return snapshot.appointments.filter((apt) => {
      if (doctorFilter !== 'all' && apt.doctorId !== doctorFilter) return false;
      return visibleDates.includes(apt.date);
    });
  }, [snapshot.appointments, doctorFilter, visibleDates]);

  return (
    <div className="space-y-4">
      <div className="border-hairline bg-surface flex flex-col gap-3 rounded-[14px] border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="border-hairline bg-canvas inline-flex rounded-[10px] border p-1">
            {(['day', 'week'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                className={cn(
                  'min-h-11 cursor-pointer rounded-[8px] px-3 text-xs font-medium transition-colors',
                  viewMode === mode ? 'bg-pine text-white' : 'text-ink-muted hover:text-ink',
                )}
              >
                {mode === 'day' ? t('dayView') : t('weekView')}
              </button>
            ))}
          </div>

          <select
            aria-label={t('allDoctors')}
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            className="border-hairline bg-surface text-ink min-h-11 rounded-[10px] border px-3 text-sm"
          >
            <option value="all">{t('allDoctors')}</option>
            {snapshot.doctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {locale === 'ar' ? doc.nameAr : doc.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={locale === 'ar' ? 'الفترة السابقة' : 'Previous period'}
            onClick={() =>
              setAnchorDate(addDaysToDateString(anchorDate, viewMode === 'week' ? -7 : -1))
            }
          >
            <PrevIcon className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setAnchorDate(nowAmman.date)}
          >
            {formatAmmanDate(anchorDate, locale, 'medium')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={locale === 'ar' ? 'الفترة التالية' : 'Next period'}
            onClick={() =>
              setAnchorDate(addDaysToDateString(anchorDate, viewMode === 'week' ? 7 : 1))
            }
          >
            <NextIcon className="size-4" />
          </Button>
          <Button type="button" size="sm" onClick={onOpenWalkIn}>
            <Plus className="size-4" aria-hidden="true" />
            <span>{t('walkInTitle')}</span>
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'grid gap-4',
          viewMode === 'week' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1',
        )}
      >
        {visibleDates.map((dateStr) => {
          const dayItems = filteredAppointments
            .filter((a) => a.date === dateStr)
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
          const isFriday = getDayOfWeekFromDateString(dateStr) === 5;

          return (
            <div
              key={dateStr}
              className={cn(
                'min-w-0 overflow-hidden rounded-[14px] border p-4',
                isFriday
                  ? 'border-hairline bg-subtle/70'
                  : dateStr === nowAmman.date
                    ? 'border-pine/40 bg-surface'
                    : 'border-hairline bg-surface',
              )}
            >
              <p className="border-hairline text-ink mb-3 border-b pb-2 text-sm font-semibold">
                {formatAmmanDate(dateStr, locale, 'short')}
              </p>

              {dayItems.length === 0 ? (
                <p className="text-ink-muted py-2 text-xs">—</p>
              ) : (
                <ul className="space-y-2.5">
                  {dayItems.map((apt) => {
                    const doc = snapshot.doctors.find((d) => d.id === apt.doctorId);
                    return (
                      <li
                        key={apt.id}
                        className="border-hairline bg-canvas min-w-0 overflow-hidden rounded-[10px] border p-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-pine font-semibold tabular-nums">
                            {formatTimeDisplay(apt.startTime, locale)}
                          </span>
                          <StatusBadge status={apt.status} />
                        </div>
                        <p className="text-ink mt-1.5 truncate text-sm font-semibold">
                          {apt.patientName}
                        </p>
                        <p className="text-ink-muted truncate text-xs">
                          {doc ? (locale === 'ar' ? doc.nameAr : doc.nameEn) : ''}
                        </p>
                        {apt.status !== 'cancelled' &&
                          apt.status !== 'completed' &&
                          apt.status !== 'no_show' && (
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="min-w-0 flex-1"
                                onClick={() => onOpenReschedule(apt)}
                              >
                                <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                                <span>{tToday('actionReschedule')}</span>
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="min-w-0"
                                onClick={() => onRequestCancel(apt)}
                              >
                                <XCircle className="size-3.5 shrink-0" aria-hidden="true" />
                                <span>{tToday('actionCancel')}</span>
                              </Button>
                            </div>
                          )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
