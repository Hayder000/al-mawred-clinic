import {
  addDaysToDateString,
  diffMinutesBetweenAmmanDateTimes,
  getAmmanNowParts,
  getDayOfWeekFromDateString,
  minutesToTime,
  parseTimeToMinutes,
  type AmmanNowParts,
} from './amman-time';
import type {
  Appointment,
  AppointmentStatus,
  AvailableSlot,
  Doctor,
  DoctorSchedule,
  TimeOffBlock,
} from './types';

export const RESCHEDULE_CUTOFF_MINUTES = 120;
export const DEFAULT_MIN_LEAD_MINUTES = 15;

export function statusOccupiesSlot(status: AppointmentStatus): boolean {
  return status !== 'cancelled' && status !== 'no_show';
}

export function intervalsOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number,
): boolean {
  return startA < endB && endA > startB;
}

export interface GenerateDoctorSlotsParams {
  doctor: Doctor;
  schedule: DoctorSchedule;
  date: string;
  appointments: Appointment[];
  timeOff: TimeOffBlock[];
  nowAmman?: AmmanNowParts;
  ignoreAppointmentId?: string;
  minLeadMinutes?: number;
}

export function generateSlotsForDoctorDay({
  doctor,
  schedule,
  date,
  appointments,
  timeOff,
  nowAmman = getAmmanNowParts(),
  ignoreAppointmentId,
  minLeadMinutes = DEFAULT_MIN_LEAD_MINUTES,
}: GenerateDoctorSlotsParams): AvailableSlot[] {
  if (date < nowAmman.date) {
    return [];
  }

  const dow = getDayOfWeekFromDateString(date);
  const dayHours = schedule.weeklyHours[dow];
  if (!dayHours.enabled) {
    return [];
  }

  const dayStartMin = parseTimeToMinutes(dayHours.start);
  const dayEndMin = parseTimeToMinutes(dayHours.end);
  const breakStartMin = dayHours.breakStart ? parseTimeToMinutes(dayHours.breakStart) : null;
  const breakEndMin = dayHours.breakEnd ? parseTimeToMinutes(dayHours.breakEnd) : null;
  const duration = doctor.slotDurationMin;

  const dayTimeOff = timeOff.filter((block) => block.doctorId === doctor.id && block.date === date);
  if (dayTimeOff.some((block) => block.isFullDay)) {
    return [];
  }

  const occupiedRanges = appointments
    .filter(
      (apt) =>
        apt.doctorId === doctor.id &&
        apt.date === date &&
        apt.id !== ignoreAppointmentId &&
        statusOccupiesSlot(apt.status),
    )
    .map((apt) => ({
      start: parseTimeToMinutes(apt.startTime),
      end: parseTimeToMinutes(apt.endTime),
    }));

  const timeOffRanges = dayTimeOff.map((block) => ({
    start: parseTimeToMinutes(block.startTime),
    end: parseTimeToMinutes(block.endTime),
  }));

  const slots: AvailableSlot[] = [];

  for (let slotStart = dayStartMin; slotStart + duration <= dayEndMin; slotStart += duration) {
    const slotEnd = slotStart + duration;

    if (date === nowAmman.date && slotStart < nowAmman.minutesOfDay + minLeadMinutes) {
      continue;
    }

    if (
      breakStartMin !== null &&
      breakEndMin !== null &&
      intervalsOverlap(slotStart, slotEnd, breakStartMin, breakEndMin)
    ) {
      continue;
    }

    if (timeOffRanges.some((r) => intervalsOverlap(slotStart, slotEnd, r.start, r.end))) {
      continue;
    }

    if (occupiedRanges.some((r) => intervalsOverlap(slotStart, slotEnd, r.start, r.end))) {
      continue;
    }

    slots.push({
      date,
      startTime: minutesToTime(slotStart),
      endTime: minutesToTime(slotEnd),
      doctorId: doctor.id,
      period: slotStart < 12 * 60 ? 'morning' : 'afternoon',
    });
  }

  return slots;
}

export interface GenerateFirstAvailableSlotsParams {
  doctors: Doctor[];
  schedules: DoctorSchedule[];
  date: string;
  appointments: Appointment[];
  timeOff: TimeOffBlock[];
  nowAmman?: AmmanNowParts;
  ignoreAppointmentId?: string;
  minLeadMinutes?: number;
}

export function generateFirstAvailableSlotsForDay({
  doctors,
  schedules,
  date,
  appointments,
  timeOff,
  nowAmman = getAmmanNowParts(),
  ignoreAppointmentId,
  minLeadMinutes = DEFAULT_MIN_LEAD_MINUTES,
}: GenerateFirstAvailableSlotsParams): AvailableSlot[] {
  const scheduleMap = new Map(schedules.map((s) => [s.doctorId, s]));
  const doctorLoad = new Map<string, number>();

  for (const doc of doctors) {
    const count = appointments.filter(
      (a) => a.doctorId === doc.id && a.date === date && statusOccupiesSlot(a.status),
    ).length;
    doctorLoad.set(doc.id, count);
  }

  const slotByStart = new Map<string, AvailableSlot>();

  for (const doctor of doctors) {
    const schedule = scheduleMap.get(doctor.id);
    if (!schedule) continue;

    const docSlots = generateSlotsForDoctorDay({
      doctor,
      schedule,
      date,
      appointments,
      timeOff,
      nowAmman,
      ignoreAppointmentId,
      minLeadMinutes,
    });

    for (const slot of docSlots) {
      const existing = slotByStart.get(slot.startTime);
      if (!existing) {
        slotByStart.set(slot.startTime, slot);
      } else {
        const currentLoad = doctorLoad.get(existing.doctorId) ?? 0;
        const candidateLoad = doctorLoad.get(slot.doctorId) ?? 0;
        if (candidateLoad < currentLoad) {
          slotByStart.set(slot.startTime, slot);
        }
      }
    }
  }

  return [...slotByStart.values()].sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export interface FindNextAvailableParams {
  doctors: Doctor[];
  schedules: DoctorSchedule[];
  fromDate: string;
  appointments: Appointment[];
  timeOff: TimeOffBlock[];
  nowAmman?: AmmanNowParts;
  maxDays?: number;
  ignoreAppointmentId?: string;
}

export function findNextAvailableSlot({
  doctors,
  schedules,
  fromDate,
  appointments,
  timeOff,
  nowAmman = getAmmanNowParts(),
  maxDays = 30,
  ignoreAppointmentId,
}: FindNextAvailableParams): AvailableSlot | null {
  for (let offset = 0; offset <= maxDays; offset++) {
    const targetDate = addDaysToDateString(fromDate, offset);
    const daySlots = generateFirstAvailableSlotsForDay({
      doctors,
      schedules,
      date: targetDate,
      appointments,
      timeOff,
      nowAmman,
      ignoreAppointmentId,
    });

    if (daySlots.length > 0) {
      return daySlots[0] ?? null;
    }
  }

  return null;
}

export interface ConflictCheckParams {
  doctor: Doctor;
  schedule: DoctorSchedule;
  date: string;
  startTime: string;
  endTime: string;
  appointments: Appointment[];
  timeOff: TimeOffBlock[];
  ignoreAppointmentId?: string;
  allowOutsideHours?: boolean;
}

export type ConflictReason =
  'closed_day' | 'outside_working_hours' | 'during_break' | 'doctor_time_off' | 'double_booked';

export function checkSlotConflict({
  doctor,
  schedule,
  date,
  startTime,
  endTime,
  appointments,
  timeOff,
  ignoreAppointmentId,
  allowOutsideHours = false,
}: ConflictCheckParams): ConflictReason | null {
  const startMin = parseTimeToMinutes(startTime);
  const endMin = parseTimeToMinutes(endTime);

  if (endMin <= startMin) {
    return 'outside_working_hours';
  }

  if (!allowOutsideHours) {
    const dow = getDayOfWeekFromDateString(date);
    const dayHours = schedule.weeklyHours[dow];
    if (!dayHours.enabled) {
      return 'closed_day';
    }

    const dayStartMin = parseTimeToMinutes(dayHours.start);
    const dayEndMin = parseTimeToMinutes(dayHours.end);
    if (startMin < dayStartMin || endMin > dayEndMin) {
      return 'outside_working_hours';
    }

    if (dayHours.breakStart && dayHours.breakEnd) {
      const breakStart = parseTimeToMinutes(dayHours.breakStart);
      const breakEnd = parseTimeToMinutes(dayHours.breakEnd);
      if (intervalsOverlap(startMin, endMin, breakStart, breakEnd)) {
        return 'during_break';
      }
    }
  }

  const dayTimeOff = timeOff.filter((b) => b.doctorId === doctor.id && b.date === date);
  for (const block of dayTimeOff) {
    if (block.isFullDay) {
      return 'doctor_time_off';
    }
    if (
      intervalsOverlap(
        startMin,
        endMin,
        parseTimeToMinutes(block.startTime),
        parseTimeToMinutes(block.endTime),
      )
    ) {
      return 'doctor_time_off';
    }
  }

  const overlappingApt = appointments.find(
    (apt) =>
      apt.doctorId === doctor.id &&
      apt.date === date &&
      apt.id !== ignoreAppointmentId &&
      statusOccupiesSlot(apt.status) &&
      intervalsOverlap(
        startMin,
        endMin,
        parseTimeToMinutes(apt.startTime),
        parseTimeToMinutes(apt.endTime),
      ),
  );

  if (overlappingApt) {
    return 'double_booked';
  }

  return null;
}

export interface PolicyEvaluation {
  allowed: boolean;
  reason?: 'status_locked' | 'past_cutoff';
}

export function canPatientModifyAppointment(
  appointment: Appointment,
  nowAmman: AmmanNowParts = getAmmanNowParts(),
): PolicyEvaluation {
  if (appointment.status !== 'pending' && appointment.status !== 'confirmed') {
    return { allowed: false, reason: 'status_locked' };
  }

  const minutesUntilStart = diffMinutesBetweenAmmanDateTimes(
    appointment.date,
    appointment.startTime,
    nowAmman.date,
    nowAmman.time,
  );

  if (minutesUntilStart < RESCHEDULE_CUTOFF_MINUTES) {
    return { allowed: false, reason: 'past_cutoff' };
  }

  return { allowed: true };
}

export function generateReferenceCode(existingCodes: Set<string>): string {
  for (let attempt = 0; attempt < 200; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const candidate = `MW-${num}`;
    if (!existingCodes.has(candidate)) {
      return candidate;
    }
  }
  return `MW-${Date.now().toString().slice(-4)}`;
}
