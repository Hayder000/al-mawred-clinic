import { describe, expect, it } from 'vitest';
import { buildDefaultSchedules, buildInitialSnapshot, DOCTORS } from '@/data/seed';
import { diffMinutesBetweenAmmanDateTimes, getDayOfWeekFromDateString } from '@/domain/amman-time';
import { buildAppointmentIcs } from '@/domain/ics';
import { formatJordanPhoneDisplay, isValidJordanPhone, normalizeJordanPhone } from '@/domain/phone';
import {
  canPatientModifyAppointment,
  checkSlotConflict,
  findNextAvailableSlot,
  generateFirstAvailableSlotsForDay,
  generateSlotsForDoctorDay,
} from '@/domain/scheduling';
import type { Appointment, TimeOffBlock } from '@/domain/types';
import { buildWhatsAppUrl } from '@/domain/whatsapp';

// Fixed anchor: Sunday 2026-12-13 08:00 Asia/Amman
const NOW_SUNDAY_MORNING = {
  date: '2026-12-13',
  time: '08:00',
  minutesOfDay: 480,
  dayOfWeek: 0 as const,
};

describe('Amman scheduling & slot generation', () => {
  const schedules = buildDefaultSchedules();
  const tareq = DOCTORS.find((d) => d.id === 'doc-tareq')!;
  const tareqSchedule = schedules.find((s) => s.doctorId === 'doc-tareq')!;
  const rana = DOCTORS.find((d) => d.id === 'doc-rana')!;
  const ranaSchedule = schedules.find((s) => s.doctorId === 'doc-rana')!;

  it('generates Sunday working slots excluding lunch break 13:00-13:30', () => {
    const slots = generateSlotsForDoctorDay({
      doctor: tareq,
      schedule: tareqSchedule,
      date: '2026-12-13', // Sunday
      appointments: [],
      timeOff: [],
      nowAmman: NOW_SUNDAY_MORNING,
    });

    const starts = slots.map((s) => s.startTime);
    expect(starts[0]).toBe('09:00');
    expect(starts).toContain('12:30');
    expect(starts).not.toContain('13:00'); // lunch break
    expect(starts).toContain('13:30');
    expect(starts[starts.length - 1]).toBe('16:30');
    expect(slots).toHaveLength(15); // 8 hours - 30 min break = 7.5h = 15 x 30m slots
  });

  it('returns zero slots on Friday (closed)', () => {
    const friday = '2026-12-18';
    expect(getDayOfWeekFromDateString(friday)).toBe(5);

    const slots = generateSlotsForDoctorDay({
      doctor: tareq,
      schedule: tareqSchedule,
      date: friday,
      appointments: [],
      timeOff: [],
      nowAmman: NOW_SUNDAY_MORNING,
    });
    expect(slots).toEqual([]);
  });

  it('generates short Saturday hours for open doctors and empty for closed doctors', () => {
    const saturday = '2026-12-19';
    expect(getDayOfWeekFromDateString(saturday)).toBe(6);

    const tareqSat = generateSlotsForDoctorDay({
      doctor: tareq,
      schedule: tareqSchedule,
      date: saturday,
      appointments: [],
      timeOff: [],
      nowAmman: NOW_SUNDAY_MORNING,
    });
    expect(tareqSat.map((s) => s.startTime)).toEqual([
      '09:30',
      '10:00',
      '10:30',
      '11:00',
      '11:30',
      '12:00',
      '12:30',
      '13:00',
    ]);

    const ranaSat = generateSlotsForDoctorDay({
      doctor: rana,
      schedule: ranaSchedule,
      date: saturday,
      appointments: [],
      timeOff: [],
      nowAmman: NOW_SUNDAY_MORNING,
    });
    expect(ranaSat).toEqual([]);
  });

  it('excludes slots overlapping time-off blocks and past same-day slots', () => {
    const partialBlock: TimeOffBlock = {
      id: 'off-test',
      doctorId: 'doc-tareq',
      date: '2026-12-13',
      startTime: '10:00',
      endTime: '11:00',
      isFullDay: false,
      reasonAr: 'اجتماع',
      reasonEn: 'Meeting',
    };

    const slots = generateSlotsForDoctorDay({
      doctor: tareq,
      schedule: tareqSchedule,
      date: '2026-12-13',
      appointments: [],
      timeOff: [partialBlock],
      nowAmman: {
        date: '2026-12-13',
        time: '09:20',
        minutesOfDay: 9 * 60 + 20,
        dayOfWeek: 0,
      },
      minLeadMinutes: 15,
    });

    const starts = slots.map((s) => s.startTime);
    expect(starts).not.toContain('09:00');
    expect(starts).not.toContain('09:30'); // 09:30 < 09:20 + 15
    expect(starts).not.toContain('10:00');
    expect(starts).not.toContain('10:30');
    expect(starts[0]).toBe('11:00');
  });

  it('prevents double-booking while freeing cancelled or no-show slots', () => {
    const baseApt: Appointment = {
      id: 'apt-1',
      referenceCode: 'MW-2001',
      specialtyId: 'internal',
      doctorId: 'doc-tareq',
      patientId: 'pat-1',
      patientName: 'Test Patient',
      patientPhone: '+962790000101',
      isNewPatient: false,
      visitType: 'initial',
      date: '2026-12-14',
      startTime: '10:00',
      endTime: '10:30',
      status: 'confirmed',
      source: 'online',
      reason: 'Checkup',
      notes: '',
      createdAt: '2026-12-13T08:00:00+03:00',
      updatedAt: '2026-12-13T08:00:00+03:00',
    };

    expect(
      checkSlotConflict({
        doctor: tareq,
        schedule: tareqSchedule,
        date: '2026-12-14',
        startTime: '10:00',
        endTime: '10:30',
        appointments: [baseApt],
        timeOff: [],
      }),
    ).toBe('double_booked');

    // Rescheduling own appointment should ignore self
    expect(
      checkSlotConflict({
        doctor: tareq,
        schedule: tareqSchedule,
        date: '2026-12-14',
        startTime: '10:00',
        endTime: '10:30',
        appointments: [baseApt],
        timeOff: [],
        ignoreAppointmentId: 'apt-1',
      }),
    ).toBeNull();

    // Cancelled appointment frees the slot
    expect(
      checkSlotConflict({
        doctor: tareq,
        schedule: tareqSchedule,
        date: '2026-12-14',
        startTime: '10:00',
        endTime: '10:30',
        appointments: [{ ...baseApt, status: 'cancelled' }],
        timeOff: [],
      }),
    ).toBeNull();
  });

  it('merges "first available" across specialty doctors and jumps over closed/blocked days', () => {
    const internalDocs = DOCTORS.filter((d) => d.specialtyId === 'internal');
    const tareqBusy: Appointment = {
      id: 'apt-busy',
      referenceCode: 'MW-3001',
      specialtyId: 'internal',
      doctorId: 'doc-tareq',
      patientId: 'pat-1',
      patientName: 'Patient',
      patientPhone: '+962790000101',
      isNewPatient: false,
      visitType: 'initial',
      date: '2026-12-14',
      startTime: '09:00',
      endTime: '09:30',
      status: 'confirmed',
      source: 'online',
      reason: 'Checkup',
      notes: '',
      createdAt: '2026-12-13T08:00:00+03:00',
      updatedAt: '2026-12-13T08:00:00+03:00',
    };

    const merged = generateFirstAvailableSlotsForDay({
      doctors: internalDocs,
      schedules,
      date: '2026-12-14',
      appointments: [tareqBusy],
      timeOff: [],
      nowAmman: NOW_SUNDAY_MORNING,
    });

    const nineAm = merged.find((s) => s.startTime === '09:00');
    expect(nineAm?.doctorId).toBe('doc-layla');

    // Starting on Friday 2026-12-18 should jump to Saturday 2026-12-19 for Tareq
    const nextFromFriday = findNextAvailableSlot({
      doctors: [tareq],
      schedules,
      fromDate: '2026-12-18',
      appointments: [],
      timeOff: [],
      nowAmman: NOW_SUNDAY_MORNING,
    });
    expect(nextFromFriday?.date).toBe('2026-12-19');
    expect(nextFromFriday?.startTime).toBe('09:30');
  });
});

describe('Reschedule & cancellation rules', () => {
  const sampleApt: Appointment = {
    id: 'apt-r1',
    referenceCode: 'MW-4001',
    specialtyId: 'internal',
    doctorId: 'doc-tareq',
    patientId: 'pat-1',
    patientName: 'Test',
    patientPhone: '+962790000101',
    isNewPatient: true,
    visitType: 'initial',
    date: '2026-12-14',
    startTime: '11:00',
    endTime: '11:30',
    status: 'confirmed',
    source: 'online',
    reason: 'Follow-up',
    notes: '',
    createdAt: '2026-12-13T08:00:00+03:00',
    updatedAt: '2026-12-13T08:00:00+03:00',
  };

  it('allows modification >= 120 minutes before start, blocks within 2 hours or locked status', () => {
    const moreThanTwoHours = {
      date: '2026-12-14',
      time: '08:59',
      minutesOfDay: 8 * 60 + 59,
      dayOfWeek: 1 as const,
    };
    expect(canPatientModifyAppointment(sampleApt, moreThanTwoHours)).toEqual({ allowed: true });

    const underTwoHours = {
      date: '2026-12-14',
      time: '09:05',
      minutesOfDay: 9 * 60 + 5,
      dayOfWeek: 1 as const,
    };
    expect(canPatientModifyAppointment(sampleApt, underTwoHours)).toEqual({
      allowed: false,
      reason: 'past_cutoff',
    });

    expect(
      canPatientModifyAppointment({ ...sampleApt, status: 'arrived' }, moreThanTwoHours),
    ).toEqual({
      allowed: false,
      reason: 'status_locked',
    });
  });

  it('computes accurate Amman datetime diffs', () => {
    expect(diffMinutesBetweenAmmanDateTimes('2026-12-14', '11:00', '2026-12-14', '09:00')).toBe(
      120,
    );
  });
});

describe('Jordanian +962 phone validation & utilities', () => {
  it('validates and normalizes Jordan mobile formats', () => {
    expect(normalizeJordanPhone('+962 79 000 0123')).toBe('+962790000123');
    expect(normalizeJordanPhone('0790000123')).toBe('+962790000123');
    expect(normalizeJordanPhone('00962780000456')).toBe('+962780000456');
    expect(normalizeJordanPhone('77-000-0789')).toBe('+962770000789');
    expect(formatJordanPhoneDisplay('0790000123')).toBe('+962 7 9000 0123');

    expect(isValidJordanPhone('0750000123')).toBe(false);
    expect(isValidJordanPhone('079123')).toBe(false);
    expect(isValidJordanPhone('+12025550199')).toBe(false);
  });

  it('builds valid UTC .ics events from Asia/Amman times and WhatsApp deep links', () => {
    const ics = buildAppointmentIcs({
      referenceCode: 'MW-1042',
      date: '2026-12-14',
      startTime: '09:30',
      endTime: '10:00',
      summary: 'Al-Mawred Clinic Visit',
      description: 'Ref MW-1042',
      location: 'Shmeisani, Amman',
    });
    expect(ics).toContain('DTSTART:20261214T063000Z');
    expect(ics).toContain('DTEND:20261214T070000Z');
    expect(ics).toContain('UID:MW-1042@almawred-clinic.example');

    const wa = buildWhatsAppUrl('+962 79 000 0100', 'مرحباً');
    expect(wa).toContain('https://wa.me/962790000100?text=');
  });

  it('builds deterministic initial seed with 5 doctors and open reference codes', () => {
    const snap = buildInitialSnapshot('2026-12-13');
    expect(snap.doctors).toHaveLength(5);
    expect(snap.schedules).toHaveLength(5);
    expect(snap.appointments.some((a) => a.referenceCode === 'MW-1042')).toBe(true);
    expect(snap.appointments.some((a) => a.status === 'pending')).toBe(true);
  });
});
