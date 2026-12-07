'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  startOfMonth,
  subMonths,
} from 'date-fns';
import { CalendarX2, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import {
  addDaysToDateString,
  dateStringToUtcNoon,
  formatAmmanDate,
  formatAmmanMonthYear,
  formatTimeDisplay,
  getAmmanNowParts,
  getDayOfWeekFromDateString,
} from '@/domain/amman-time';
import {
  findNextAvailableSlot,
  generateFirstAvailableSlotsForDay,
  generateSlotsForDoctorDay,
} from '@/domain/scheduling';
import type {
  Appointment,
  AvailableSlot,
  DayOfWeek,
  Doctor,
  DoctorSchedule,
  TimeOffBlock,
} from '@/domain/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface SlotCalendarProps {
  doctors: Doctor[];
  schedules: DoctorSchedule[];
  appointments: Appointment[];
  timeOff: TimeOffBlock[];
  selectedDoctorIdOrFirst: string;
  selectedDate: string | null;
  selectedSlot: AvailableSlot | null;
  ignoreAppointmentId?: string;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: AvailableSlot) => void;
}

const WEEKDAYS_ORDER: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6];

export function SlotCalendar({
  doctors,
  schedules,
  appointments,
  timeOff,
  selectedDoctorIdOrFirst,
  selectedDate,
  selectedSlot,
  ignoreAppointmentId,
  onSelectDate,
  onSelectSlot,
}: SlotCalendarProps) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('book');
  const tDoctors = useTranslations('doctors');
  const nowAmman = useMemo(() => getAmmanNowParts(), []);
  const activeDate = selectedDate ?? nowAmman.date;

  const [monthCursor, setMonthCursor] = useState<string>(() => activeDate);

  const qualifyingDoctors = useMemo(() => {
    if (selectedDoctorIdOrFirst === 'first_available') {
      return doctors;
    }
    const found = doctors.find((d) => d.id === selectedDoctorIdOrFirst);
    return found ? [found] : doctors;
  }, [doctors, selectedDoctorIdOrFirst]);

  const slotsForDate = (dateStr: string): AvailableSlot[] => {
    if (selectedDoctorIdOrFirst !== 'first_available' && qualifyingDoctors.length === 1) {
      const doc = qualifyingDoctors[0]!;
      const schedule = schedules.find((s) => s.doctorId === doc.id);
      if (!schedule) return [];
      return generateSlotsForDoctorDay({
        doctor: doc,
        schedule,
        date: dateStr,
        appointments,
        timeOff,
        nowAmman,
        ignoreAppointmentId,
      });
    }
    return generateFirstAvailableSlotsForDay({
      doctors: qualifyingDoctors,
      schedules,
      date: dateStr,
      appointments,
      timeOff,
      nowAmman,
      ignoreAppointmentId,
    });
  };

  const monthDays = useMemo(() => {
    const cursorDate = dateStringToUtcNoon(monthCursor);
    const start = startOfMonth(cursorDate);
    const end = endOfMonth(cursorDate);
    const days = eachDayOfInterval({ start, end });
    const leadingBlanks = getDayOfWeekFromDateString(format(start, 'yyyy-MM-dd'));
    return {
      leadingBlanks,
      days: days.map((d) => format(d, 'yyyy-MM-dd')),
    };
  }, [monthCursor]);

  // Mobile 21-day horizontal date strip starting from today in Asia/Amman
  const mobileStripDays = useMemo(() => {
    return Array.from({ length: 21 }, (_, idx) => {
      const dateStr = addDaysToDateString(nowAmman.date, idx);
      const count = slotsForDate(dateStr).length;
      return { dateStr, count };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowAmman.date, qualifyingDoctors, schedules, appointments, timeOff, ignoreAppointmentId]);

  const activeDaySlots = useMemo(
    () => slotsForDate(activeDate),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeDate, qualifyingDoctors, schedules, appointments, timeOff, ignoreAppointmentId],
  );

  const morningSlots = activeDaySlots.filter((s) => s.period === 'morning');
  const afternoonSlots = activeDaySlots.filter((s) => s.period === 'afternoon');

  const nextAvailable = useMemo(() => {
    if (activeDaySlots.length > 0) return null;
    const scanStart =
      activeDate < nowAmman.date ? nowAmman.date : addDaysToDateString(activeDate, 1);
    return findNextAvailableSlot({
      doctors: qualifyingDoctors,
      schedules,
      fromDate: scanStart,
      appointments,
      timeOff,
      nowAmman,
      maxDays: 30,
      ignoreAppointmentId,
    });
  }, [
    activeDaySlots.length,
    activeDate,
    nowAmman,
    qualifyingDoctors,
    schedules,
    appointments,
    timeOff,
    ignoreAppointmentId,
  ]);

  const PrevIcon = locale === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = locale === 'ar' ? ChevronLeft : ChevronRight;

  const isSelectedDayFriday = getDayOfWeekFromDateString(activeDate) === 5;

  const assignedDoctor =
    selectedSlot && selectedDoctorIdOrFirst === 'first_available'
      ? doctors.find((d) => d.id === selectedSlot.doctorId)
      : null;

  return (
    <div className="space-y-6">
      {/* Mobile Date Strip (<640px) — generous >=56px touch targets */}
      <div className="sm:hidden">
        <div
          className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-2"
          role="listbox"
          aria-label={t('step3Heading')}
        >
          {mobileStripDays.map(({ dateStr, count }) => {
            const isSelected = dateStr === activeDate;
            const dow = getDayOfWeekFromDateString(dateStr);
            const dayNum = dateStr.split('-')[2];
            return (
              <button
                key={dateStr}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelectDate(dateStr)}
                className={cn(
                  'flex min-h-16 min-w-16 shrink-0 cursor-pointer snap-start flex-col items-center justify-center gap-0.5 rounded-[12px] border px-2.5 py-2 text-center transition-colors',
                  isSelected
                    ? 'border-pine bg-pine text-white'
                    : count > 0
                      ? 'border-hairline bg-surface text-ink hover:border-pine/50'
                      : 'border-hairline bg-subtle text-ink-muted',
                )}
              >
                <span className="text-[11px] font-medium">{tDoctors(`weekdays.${dow}`)}</span>
                <span className="text-base font-bold tabular-nums">{dayNum}</span>
                <span
                  className={cn(
                    'size-1.5 rounded-full',
                    isSelected ? 'bg-white' : count > 0 ? 'bg-pine' : 'bg-transparent',
                  )}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop/Tablet Month Grid (>=640px) */}
      <div className="border-hairline bg-surface hidden rounded-[14px] border p-4 sm:block">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-ink text-base font-semibold">
            {formatAmmanMonthYear(monthCursor, locale)}
          </h3>
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t('prevMonth')}
              onClick={() =>
                setMonthCursor(format(subMonths(dateStringToUtcNoon(monthCursor), 1), 'yyyy-MM-dd'))
              }
            >
              <PrevIcon className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t('nextMonth')}
              onClick={() =>
                setMonthCursor(format(addMonths(dateStringToUtcNoon(monthCursor), 1), 'yyyy-MM-dd'))
              }
            >
              <NextIcon className="size-4" />
            </Button>
          </div>
        </div>

        <div className="text-ink-muted grid grid-cols-7 gap-1.5 text-center text-xs font-medium">
          {WEEKDAYS_ORDER.map((dow) => (
            <div key={dow} className="py-1.5">
              {tDoctors(`weekdays.${dow}`)}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1.5">
          {Array.from({ length: monthDays.leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} aria-hidden="true" className="h-11" />
          ))}
          {monthDays.days.map((dateStr) => {
            const isPast = dateStr < nowAmman.date;
            const isSelected = dateStr === activeDate;
            const daySlotsCount = isPast ? 0 : slotsForDate(dateStr).length;
            const dayNumber = Number(dateStr.split('-')[2]);

            return (
              <button
                key={dateStr}
                type="button"
                disabled={isPast}
                onClick={() => onSelectDate(dateStr)}
                aria-pressed={isSelected}
                aria-label={formatAmmanDate(dateStr, locale, 'full')}
                className={cn(
                  'relative flex min-h-11 w-full cursor-pointer flex-col items-center justify-center rounded-[10px] border text-sm font-medium tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                  isSelected
                    ? 'border-pine bg-pine text-white'
                    : daySlotsCount > 0
                      ? 'border-hairline bg-canvas text-ink hover:border-pine hover:bg-pine-soft/40'
                      : 'bg-subtle/70 text-ink-muted hover:border-hairline border-transparent',
                )}
              >
                <span>{dayNumber}</span>
                {daySlotsCount > 0 && (
                  <span
                    className={cn(
                      'mt-0.5 size-1.5 rounded-full',
                      isSelected ? 'bg-white' : 'bg-pine',
                    )}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date & Slot Picker */}
      <div className="border-hairline bg-surface rounded-[14px] border p-4 sm:p-5">
        <p className="text-ink mb-4 text-sm font-semibold">
          {formatAmmanDate(activeDate, locale, 'full')}
        </p>

        {activeDaySlots.length === 0 ? (
          <div className="border-hairline bg-subtle rounded-[12px] border p-5 text-center">
            <CalendarX2 className="text-ink-muted mx-auto size-7" aria-hidden="true" />
            <p className="text-ink mt-2 text-sm font-semibold">
              {isSelectedDayFriday ? t('fridayClosedNote') : t('noSlotsOnDay')}
            </p>
            {nextAvailable ? (
              <div className="mt-3 space-y-3">
                <p className="text-ink-muted text-xs sm:text-sm">
                  {t('nextAvailableIs', {
                    date: formatAmmanDate(nextAvailable.date, locale, 'medium'),
                    time: formatTimeDisplay(nextAvailable.startTime, locale),
                  })}
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setMonthCursor(nextAvailable.date);
                    onSelectDate(nextAvailable.date);
                    onSelectSlot(nextAvailable);
                  }}
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  <span>{t('jumpToNextAvailable')}</span>
                </Button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-5">
            {morningSlots.length > 0 && (
              <div>
                <h4 className="text-ink-muted mb-2.5 text-xs font-semibold">{t('morningSlots')}</h4>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {morningSlots.map((slot) => {
                    const active =
                      selectedSlot?.date === slot.date &&
                      selectedSlot?.startTime === slot.startTime &&
                      selectedSlot?.doctorId === slot.doctorId;
                    return (
                      <button
                        key={`${slot.doctorId}-${slot.startTime}`}
                        type="button"
                        onClick={() => onSelectSlot(slot)}
                        aria-pressed={active}
                        className={cn(
                          'min-h-11 cursor-pointer rounded-[10px] border px-3 text-sm font-medium tabular-nums transition-colors',
                          active
                            ? 'border-pine bg-pine text-white'
                            : 'border-hairline bg-canvas text-ink hover:border-pine hover:bg-pine-soft/40',
                        )}
                      >
                        {formatTimeDisplay(slot.startTime, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {afternoonSlots.length > 0 && (
              <div>
                <h4 className="text-ink-muted mb-2.5 text-xs font-semibold">
                  {t('afternoonSlots')}
                </h4>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {afternoonSlots.map((slot) => {
                    const active =
                      selectedSlot?.date === slot.date &&
                      selectedSlot?.startTime === slot.startTime &&
                      selectedSlot?.doctorId === slot.doctorId;
                    return (
                      <button
                        key={`${slot.doctorId}-${slot.startTime}`}
                        type="button"
                        onClick={() => onSelectSlot(slot)}
                        aria-pressed={active}
                        className={cn(
                          'min-h-11 cursor-pointer rounded-[10px] border px-3 text-sm font-medium tabular-nums transition-colors',
                          active
                            ? 'border-pine bg-pine text-white'
                            : 'border-hairline bg-canvas text-ink hover:border-pine hover:bg-pine-soft/40',
                        )}
                      >
                        {formatTimeDisplay(slot.startTime, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {assignedDoctor && (
              <p className="bg-pine-soft text-pine rounded-[10px] px-3.5 py-2.5 text-xs font-medium">
                {t('assignedDoctorNote', {
                  name: locale === 'ar' ? assignedDoctor.nameAr : assignedDoctor.nameEn,
                })}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
