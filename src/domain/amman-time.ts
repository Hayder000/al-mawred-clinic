import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import type { DayOfWeek } from './types';

export const AMMAN_TIMEZONE = 'Asia/Amman';
export const AMMAN_UTC_OFFSET_MINUTES = 180;

export interface AmmanNowParts {
  date: string;
  time: string;
  minutesOfDay: number;
  dayOfWeek: DayOfWeek;
}

export function getAmmanNowParts(now: Date = new Date()): AmmanNowParts {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: AMMAN_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '00';

  const year = get('year');
  const month = get('month');
  const day = get('day');
  const rawHour = get('hour');
  const hour = rawHour === '24' ? '00' : rawHour;
  const minute = get('minute');

  const date = `${year}-${month}-${day}`;
  const time = `${hour}:${minute}`;
  const minutesOfDay = Number(hour) * 60 + Number(minute);
  const dayOfWeek = getDayOfWeekFromDateString(date);

  return { date, time, minutesOfDay, dayOfWeek };
}

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) {
    throw new Error(`Invalid time string: ${hhmm}`);
  }
  return h * 60 + m;
}

export function minutesToTime(totalMinutes: number): string {
  const clamped = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function dateStringToUtcNoon(dateStr: string): Date {
  const [yStr, mStr, dStr] = dateStr.split('-');
  return new Date(Date.UTC(Number(yStr), Number(mStr) - 1, Number(dStr), 12, 0, 0));
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const d = dateStringToUtcNoon(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDayOfWeekFromDateString(dateStr: string): DayOfWeek {
  const d = dateStringToUtcNoon(dateStr);
  return d.getUTCDay() as DayOfWeek;
}

export function diffMinutesBetweenAmmanDateTimes(
  dateA: string,
  timeA: string,
  dateB: string,
  timeB: string,
): number {
  const [yA, mA, dA] = dateA.split('-').map(Number);
  const [yB, mB, dB] = dateB.split('-').map(Number);
  const minA = parseTimeToMinutes(timeA);
  const minB = parseTimeToMinutes(timeB);

  const utcA = Date.UTC(yA ?? 1970, (mA ?? 1) - 1, dA ?? 1, 0, minA);
  const utcB = Date.UTC(yB ?? 1970, (mB ?? 1) - 1, dB ?? 1, 0, minB);

  return Math.round((utcA - utcB) / 60000);
}

export function formatAmmanDate(
  dateStr: string,
  locale: 'ar' | 'en',
  style: 'full' | 'medium' | 'short' = 'medium',
): string {
  const utcDate = dateStringToUtcNoon(dateStr);
  const intlLocale = locale === 'ar' ? 'ar-JO' : 'en-GB';

  const options: Intl.DateTimeFormatOptions =
    style === 'full'
      ? {
          timeZone: AMMAN_TIMEZONE,
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          numberingSystem: 'latn',
        }
      : style === 'short'
        ? {
            timeZone: AMMAN_TIMEZONE,
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            numberingSystem: 'latn',
          }
        : {
            timeZone: AMMAN_TIMEZONE,
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            numberingSystem: 'latn',
          };

  return new Intl.DateTimeFormat(intlLocale, options).format(utcDate);
}

export function formatAmmanMonthYear(dateStr: string, locale: 'ar' | 'en'): string {
  const utcDate = dateStringToUtcNoon(dateStr);
  return format(utcDate, 'LLLL yyyy', { locale: locale === 'ar' ? ar : enUS });
}

export function formatTimeDisplay(hhmm: string, locale: 'ar' | 'en'): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const utcDate = new Date(Date.UTC(2026, 0, 1, h - 3, m, 0));

  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-JO' : 'en-US', {
    timeZone: AMMAN_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    numberingSystem: 'latn',
  }).format(utcDate);
}

export function formatJod(amount: number, locale: 'ar' | 'en'): string {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-JO', {
    style: 'currency',
    currency: 'JOD',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
    numberingSystem: 'latn',
  }).format(amount);
}
