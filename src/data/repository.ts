import type {
  Appointment,
  AppointmentStatus,
  BookingSource,
  ClinicSnapshot,
  DayOfWeek,
  SpecialtyId,
  TimeOffBlock,
  VisitType,
  WeekdayHours,
} from '@/domain/types';

export interface CreateAppointmentInput {
  specialtyId: SpecialtyId;
  doctorId: string;
  patientName: string;
  patientPhone: string;
  isNewPatient: boolean;
  visitType: VisitType;
  date: string;
  startTime: string;
  endTime: string;
  source: BookingSource;
  status?: AppointmentStatus;
  reason: string;
  notes: string;
}

export interface RescheduleInput {
  appointmentId: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  byStaff?: boolean;
}

export type SyncEventKind =
  | 'booking_created'
  | 'status_updated'
  | 'rescheduled'
  | 'schedule_updated'
  | 'patient_updated'
  | 'demo_reset';

export interface ClinicSyncMessage {
  type: 'SNAPSHOT_UPDATED';
  kind: SyncEventKind;
  appointmentId?: string;
  timestamp: number;
}

export interface ClinicRepository {
  getSnapshot(): ClinicSnapshot;
  resetDemoData(): ClinicSnapshot;
  createAppointment(input: CreateAppointmentInput): Appointment;
  updateAppointmentStatus(appointmentId: string, status: AppointmentStatus): Appointment;
  declineAppointment(appointmentId: string, declineReason: string): Appointment;
  proposeAlternativeSlot(
    appointmentId: string,
    date: string,
    startTime: string,
    endTime: string,
  ): Appointment;
  rescheduleAppointment(input: RescheduleInput): Appointment;
  updateDoctorSchedule(
    doctorId: string,
    weeklyHours: Record<DayOfWeek, WeekdayHours>,
    slotDurationMin: 20 | 30 | 45,
  ): ClinicSnapshot;
  addTimeOffBlock(block: Omit<TimeOffBlock, 'id'>): TimeOffBlock;
  removeTimeOffBlock(blockId: string): void;
  updatePatientNotes(patientId: string, notes: string): void;
  simulateIncomingBooking(): Appointment;
  subscribe(onChange: (snapshot: ClinicSnapshot, event?: ClinicSyncMessage) => void): () => void;
}
