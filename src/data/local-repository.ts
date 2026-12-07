import {
  addDaysToDateString,
  getAmmanNowParts,
  getDayOfWeekFromDateString,
} from '@/domain/amman-time';
import { normalizeJordanPhone } from '@/domain/phone';
import {
  checkSlotConflict,
  findNextAvailableSlot,
  generateReferenceCode,
} from '@/domain/scheduling';
import type {
  Appointment,
  AppointmentStatus,
  ClinicSnapshot,
  DayOfWeek,
  TimeOffBlock,
  WeekdayHours,
} from '@/domain/types';
import { buildInitialSnapshot } from './seed';
import type {
  ClinicRepository,
  ClinicSyncMessage,
  CreateAppointmentInput,
  RescheduleInput,
  SyncEventKind,
} from './repository';

const STORAGE_KEY = 'al-mawred-clinic:snapshot:v1';
const CHANNEL_NAME = 'al-mawred-clinic-sync';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export class LocalStorageClinicRepository implements ClinicRepository {
  private channel: BroadcastChannel | null = null;
  private memorySnapshot: ClinicSnapshot | null = null;

  private getChannel(): BroadcastChannel | null {
    if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
      return null;
    }
    if (!this.channel) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
    }
    return this.channel;
  }

  getSnapshot(): ClinicSnapshot {
    if (!isBrowser()) {
      if (!this.memorySnapshot) {
        this.memorySnapshot = buildInitialSnapshot();
      }
      return this.memorySnapshot;
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as ClinicSnapshot;
        if (parsed && parsed.version === 1 && Array.isArray(parsed.doctors)) {
          return parsed;
        }
      } catch {
        // Corrupted localStorage falls back to clean seed below.
      }
    }

    const seeded = buildInitialSnapshot();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  private commitSnapshot(
    snapshot: ClinicSnapshot,
    kind: SyncEventKind,
    appointmentId?: string,
  ): void {
    this.memorySnapshot = snapshot;
    if (isBrowser()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      const msg: ClinicSyncMessage = {
        type: 'SNAPSHOT_UPDATED',
        kind,
        appointmentId,
        timestamp: Date.now(),
      };
      this.getChannel()?.postMessage(msg);
      window.dispatchEvent(new CustomEvent('al-mawred-local-sync', { detail: msg }));
    }
  }

  resetDemoData(): ClinicSnapshot {
    const fresh = buildInitialSnapshot();
    this.commitSnapshot(fresh, 'demo_reset');
    return fresh;
  }

  createAppointment(input: CreateAppointmentInput): Appointment {
    const snap = this.getSnapshot();
    const doctor = snap.doctors.find((d) => d.id === input.doctorId);
    const schedule = snap.schedules.find((s) => s.doctorId === input.doctorId);

    if (!doctor || !schedule) {
      throw new Error('DOCTOR_NOT_FOUND');
    }

    const conflict = checkSlotConflict({
      doctor,
      schedule,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      appointments: snap.appointments,
      timeOff: snap.timeOff,
      allowOutsideHours: input.source !== 'online',
    });

    if (conflict) {
      throw new Error(`SLOT_CONFLICT:${conflict}`);
    }

    const normalizedPhone = normalizeJordanPhone(input.patientPhone) ?? input.patientPhone;
    const nowIso = new Date().toISOString();

    let patient = snap.patients.find((p) => p.phone === normalizedPhone);
    const nextPatients = [...snap.patients];
    if (!patient) {
      patient = {
        id: `pat-${Date.now()}`,
        fullName: input.patientName.trim(),
        phone: normalizedPhone,
        isReturning: !input.isNewPatient,
        notes: '',
        createdAt: nowIso,
      };
      nextPatients.push(patient);
    }

    const existingCodes = new Set(snap.appointments.map((a) => a.referenceCode));
    const referenceCode = generateReferenceCode(existingCodes);

    const newAppointment: Appointment = {
      id: `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      referenceCode,
      specialtyId: input.specialtyId,
      doctorId: input.doctorId,
      patientId: patient.id,
      patientName: input.patientName.trim(),
      patientPhone: normalizedPhone,
      isNewPatient: input.isNewPatient,
      visitType: input.visitType,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      status: input.status ?? (input.source === 'online' ? 'pending' : 'confirmed'),
      source: input.source,
      reason: input.reason.trim(),
      notes: input.notes.trim(),
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const updated: ClinicSnapshot = {
      ...snap,
      patients: nextPatients,
      appointments: [newAppointment, ...snap.appointments],
    };

    this.commitSnapshot(updated, 'booking_created', newAppointment.id);
    return newAppointment;
  }

  updateAppointmentStatus(appointmentId: string, status: AppointmentStatus): Appointment {
    const snap = this.getSnapshot();
    const target = snap.appointments.find((a) => a.id === appointmentId);
    if (!target) {
      throw new Error('APPOINTMENT_NOT_FOUND');
    }

    const updatedApt: Appointment = {
      ...target,
      status,
      updatedAt: new Date().toISOString(),
    };

    const updated: ClinicSnapshot = {
      ...snap,
      appointments: snap.appointments.map((a) => (a.id === appointmentId ? updatedApt : a)),
    };

    this.commitSnapshot(updated, 'status_updated', appointmentId);
    return updatedApt;
  }

  declineAppointment(appointmentId: string, declineReason: string): Appointment {
    const snap = this.getSnapshot();
    const target = snap.appointments.find((a) => a.id === appointmentId);
    if (!target) {
      throw new Error('APPOINTMENT_NOT_FOUND');
    }

    const updatedApt: Appointment = {
      ...target,
      status: 'cancelled',
      declineReason: declineReason.trim(),
      updatedAt: new Date().toISOString(),
    };

    const updated: ClinicSnapshot = {
      ...snap,
      appointments: snap.appointments.map((a) => (a.id === appointmentId ? updatedApt : a)),
    };

    this.commitSnapshot(updated, 'status_updated', appointmentId);
    return updatedApt;
  }

  proposeAlternativeSlot(
    appointmentId: string,
    date: string,
    startTime: string,
    endTime: string,
  ): Appointment {
    const snap = this.getSnapshot();
    const target = snap.appointments.find((a) => a.id === appointmentId);
    if (!target) {
      throw new Error('APPOINTMENT_NOT_FOUND');
    }

    const updatedApt: Appointment = {
      ...target,
      proposedSlot: { date, startTime, endTime },
      updatedAt: new Date().toISOString(),
    };

    const updated: ClinicSnapshot = {
      ...snap,
      appointments: snap.appointments.map((a) => (a.id === appointmentId ? updatedApt : a)),
    };

    this.commitSnapshot(updated, 'status_updated', appointmentId);
    return updatedApt;
  }

  rescheduleAppointment(input: RescheduleInput): Appointment {
    const snap = this.getSnapshot();
    const target = snap.appointments.find((a) => a.id === input.appointmentId);
    if (!target) {
      throw new Error('APPOINTMENT_NOT_FOUND');
    }

    const doctor = snap.doctors.find((d) => d.id === input.doctorId);
    const schedule = snap.schedules.find((s) => s.doctorId === input.doctorId);
    if (!doctor || !schedule) {
      throw new Error('DOCTOR_NOT_FOUND');
    }

    const conflict = checkSlotConflict({
      doctor,
      schedule,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      appointments: snap.appointments,
      timeOff: snap.timeOff,
      ignoreAppointmentId: input.appointmentId,
      allowOutsideHours: Boolean(input.byStaff),
    });

    if (conflict) {
      throw new Error(`SLOT_CONFLICT:${conflict}`);
    }

    const updatedApt: Appointment = {
      ...target,
      doctorId: input.doctorId,
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      proposedSlot: undefined,
      updatedAt: new Date().toISOString(),
    };

    const updated: ClinicSnapshot = {
      ...snap,
      appointments: snap.appointments.map((a) => (a.id === input.appointmentId ? updatedApt : a)),
    };

    this.commitSnapshot(updated, 'rescheduled', input.appointmentId);
    return updatedApt;
  }

  updateDoctorSchedule(
    doctorId: string,
    weeklyHours: Record<DayOfWeek, WeekdayHours>,
    slotDurationMin: 20 | 30 | 45,
  ): ClinicSnapshot {
    const snap = this.getSnapshot();
    const updated: ClinicSnapshot = {
      ...snap,
      doctors: snap.doctors.map((d) => (d.id === doctorId ? { ...d, slotDurationMin } : d)),
      schedules: snap.schedules.map((s) => (s.doctorId === doctorId ? { ...s, weeklyHours } : s)),
    };

    this.commitSnapshot(updated, 'schedule_updated');
    return updated;
  }

  addTimeOffBlock(block: Omit<TimeOffBlock, 'id'>): TimeOffBlock {
    const snap = this.getSnapshot();
    const created: TimeOffBlock = {
      ...block,
      id: `off-${Date.now()}`,
    };
    const updated: ClinicSnapshot = {
      ...snap,
      timeOff: [...snap.timeOff, created],
    };
    this.commitSnapshot(updated, 'schedule_updated');
    return created;
  }

  removeTimeOffBlock(blockId: string): void {
    const snap = this.getSnapshot();
    const updated: ClinicSnapshot = {
      ...snap,
      timeOff: snap.timeOff.filter((b) => b.id !== blockId),
    };
    this.commitSnapshot(updated, 'schedule_updated');
  }

  updatePatientNotes(patientId: string, notes: string): void {
    const snap = this.getSnapshot();
    const updated: ClinicSnapshot = {
      ...snap,
      patients: snap.patients.map((p) => (p.id === patientId ? { ...p, notes } : p)),
    };
    this.commitSnapshot(updated, 'patient_updated');
  }

  simulateIncomingBooking(): Appointment {
    const snap = this.getSnapshot();
    const nowAmman = getAmmanNowParts();
    const candidates = [
      {
        name: 'كرم العبادي',
        phone: '+962790000188',
        specialtyId: 'internal' as const,
        reason: 'استشارة ارتفاع ضغط الدم وصداع صباحي',
      },
      {
        name: 'Salma Al-Khatib',
        phone: '+962780000277',
        specialtyId: 'dermatology' as const,
        reason: 'Skin sensitivity follow-up check',
      },
      {
        name: 'مازن الدباس',
        phone: '+962770000366',
        specialtyId: 'ent' as const,
        reason: 'انسداد في الجيوب الأنفية منذ أسبوع',
      },
    ];

    const pickIndex = snap.appointments.length % candidates.length;
    const sample = candidates[pickIndex] ?? candidates[0]!;
    const matchingDoctors = snap.doctors.filter((d) => d.specialtyId === sample.specialtyId);

    const startScanDate =
      getDayOfWeekFromDateString(nowAmman.date) === 5
        ? addDaysToDateString(nowAmman.date, 1)
        : nowAmman.date;

    const nextSlot = findNextAvailableSlot({
      doctors: matchingDoctors,
      schedules: snap.schedules,
      fromDate: startScanDate,
      appointments: snap.appointments,
      timeOff: snap.timeOff,
      nowAmman,
      maxDays: 21,
    });

    if (!nextSlot) {
      throw new Error('NO_SLOTS_FOR_SIMULATION');
    }

    return this.createAppointment({
      specialtyId: sample.specialtyId,
      doctorId: nextSlot.doctorId,
      patientName: sample.name,
      patientPhone: sample.phone,
      isNewPatient: true,
      visitType: 'initial',
      date: nextSlot.date,
      startTime: nextSlot.startTime,
      endTime: nextSlot.endTime,
      source: 'online',
      status: 'pending',
      reason: sample.reason,
      notes: 'Simulated live online booking',
    });
  }

  subscribe(onChange: (snapshot: ClinicSnapshot, event?: ClinicSyncMessage) => void): () => void {
    if (!isBrowser()) {
      return () => undefined;
    }

    const channel = this.getChannel();

    const handleChannel = (ev: MessageEvent<ClinicSyncMessage>) => {
      const fresh = this.getSnapshot();
      onChange(fresh, ev.data);
    };

    const handleStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) {
        const fresh = this.getSnapshot();
        onChange(fresh, {
          type: 'SNAPSHOT_UPDATED',
          kind: 'booking_created',
          timestamp: Date.now(),
        });
      }
    };

    const handleLocal = (ev: Event) => {
      const custom = ev as CustomEvent<ClinicSyncMessage>;
      const fresh = this.getSnapshot();
      onChange(fresh, custom.detail);
    };

    channel?.addEventListener('message', handleChannel);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('al-mawred-local-sync', handleLocal);

    return () => {
      channel?.removeEventListener('message', handleChannel);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('al-mawred-local-sync', handleLocal);
    };
  }
}

export const clinicRepository = new LocalStorageClinicRepository();
