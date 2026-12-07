import { AMMAN_UTC_OFFSET_MINUTES, parseTimeToMinutes } from './amman-time';

function toUtcIcsTimestamp(dateStr: string, timeStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const mins = parseTimeToMinutes(timeStr) - AMMAN_UTC_OFFSET_MINUTES;
  const utc = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1, 0, mins, 0));

  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${utc.getUTCFullYear()}${pad(utc.getUTCMonth() + 1)}${pad(utc.getUTCDate())}` +
    `T${pad(utc.getUTCHours())}${pad(utc.getUTCMinutes())}00Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export interface BuildIcsParams {
  referenceCode: string;
  date: string;
  startTime: string;
  endTime: string;
  summary: string;
  description: string;
  location: string;
}

export function buildAppointmentIcs(params: BuildIcsParams): string {
  const dtStart = toUtcIcsTimestamp(params.date, params.startTime);
  const dtEnd = toUtcIcsTimestamp(params.date, params.endTime);
  const dtStamp = toUtcIcsTimestamp(params.date, params.startTime);

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Al-Mawred Specialty Clinics//Booking Portal//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${params.referenceCode}@almawred-clinic.example`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(params.summary)}`,
    `DESCRIPTION:${escapeIcsText(params.description)}`,
    `LOCATION:${escapeIcsText(params.location)}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
