export type SpecialtyId = 'internal' | 'pediatrics' | 'dermatology' | 'ent';

export type AppointmentStatus =
  'pending' | 'confirmed' | 'arrived' | 'in_consultation' | 'completed' | 'no_show' | 'cancelled';

export type VisitType = 'initial' | 'follow_up';

export type BookingSource = 'online' | 'walk_in' | 'phone';

/** 0 = Sunday, 1 = Monday, ..., 5 = Friday, 6 = Saturday */
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface WeekdayHours {
  enabled: boolean;
  start: string;
  end: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface DoctorSchedule {
  doctorId: string;
  weeklyHours: Record<DayOfWeek, WeekdayHours>;
}

export interface TimeOffBlock {
  id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  isFullDay: boolean;
  reasonAr: string;
  reasonEn: string;
}

export type DoctorAccentTone = 'pine' | 'olive' | 'slate' | 'ochre' | 'plum';

export interface Doctor {
  id: string;
  slug: string;
  specialtyId: SpecialtyId;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  languages: ('ar' | 'en' | 'fr')[];
  bioAr: string;
  bioEn: string;
  feeJod: number;
  slotDurationMin: 20 | 30 | 45;
  accentTone: DoctorAccentTone;
  initialsAr: string;
  initialsEn: string;
  roomNumber: string;
}

export interface Specialty {
  id: SpecialtyId;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  defaultFeeJod: number;
  defaultDurationMin: 20 | 30 | 45;
  iconKey: 'stethoscope' | 'baby' | 'sparkles' | 'ear';
}

export interface Patient {
  id: string;
  fullName: string;
  phone: string;
  isReturning: boolean;
  notes: string;
  createdAt: string;
}

export interface ProposedSlot {
  date: string;
  startTime: string;
  endTime: string;
}

export interface Appointment {
  id: string;
  referenceCode: string;
  specialtyId: SpecialtyId;
  doctorId: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  isNewPatient: boolean;
  visitType: VisitType;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  source: BookingSource;
  reason: string;
  notes: string;
  proposedSlot?: ProposedSlot;
  declineReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClinicSnapshot {
  version: number;
  doctors: Doctor[];
  schedules: DoctorSchedule[];
  timeOff: TimeOffBlock[];
  patients: Patient[];
  appointments: Appointment[];
}

export interface AvailableSlot {
  date: string;
  startTime: string;
  endTime: string;
  doctorId: string;
  period: 'morning' | 'afternoon';
}
