'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Appointment,
  AppointmentStatus,
  ClinicSnapshot,
  DayOfWeek,
  SpecialtyId,
  TimeOffBlock,
  VisitType,
  WeekdayHours,
} from '@/domain/types';
import { clinicRepository } from './local-repository';
import { buildInitialSnapshot } from './seed';
import type { ClinicSyncMessage, CreateAppointmentInput, RescheduleInput } from './repository';

export interface BookingDraft {
  step: 1 | 2 | 3 | 4 | 5;
  specialtyId: SpecialtyId | null;
  doctorIdOrFirst: string | null; // doctor.id or 'first_available'
  visitType: VisitType;
  selectedDate: string | null;
  selectedSlot: { date: string; startTime: string; endTime: string; doctorId: string } | null;
  patientName: string;
  patientPhone: string;
  isNewPatient: boolean;
  reason: string;
  notes: string;
  completedReferenceCode: string | null;
}

const INITIAL_DRAFT: BookingDraft = {
  step: 1,
  specialtyId: null,
  doctorIdOrFirst: 'first_available',
  visitType: 'initial',
  selectedDate: null,
  selectedSlot: null,
  patientName: '',
  patientPhone: '',
  isNewPatient: true,
  reason: '',
  notes: '',
  completedReferenceCode: null,
};

interface ClinicStoreState {
  snapshot: ClinicSnapshot;
  hydrated: boolean;
  unreadIncomingIds: string[];
  lastAlertEvent: ClinicSyncMessage | null;
  hydrate: () => () => void;
  clearIncomingAlert: () => void;
  markRequestSeen: (appointmentId: string) => void;
  submitBooking: (input: CreateAppointmentInput) => Appointment;
  approveRequest: (appointmentId: string) => Appointment;
  declineRequest: (appointmentId: string, reason: string) => Appointment;
  proposeNewSlot: (
    appointmentId: string,
    date: string,
    startTime: string,
    endTime: string,
  ) => Appointment;
  changeStatus: (appointmentId: string, status: AppointmentStatus) => Appointment;
  reschedule: (input: RescheduleInput) => Appointment;
  saveSchedule: (
    doctorId: string,
    weeklyHours: Record<DayOfWeek, WeekdayHours>,
    slotDurationMin: 20 | 30 | 45,
  ) => void;
  addTimeOff: (block: Omit<TimeOffBlock, 'id'>) => TimeOffBlock;
  removeTimeOff: (blockId: string) => void;
  savePatientNotes: (patientId: string, notes: string) => void;
  simulateIncoming: () => Appointment;
  resetDemo: () => void;
}

export const useClinicStore = create<ClinicStoreState>((set) => ({
  snapshot: buildInitialSnapshot('2026-12-08'),
  hydrated: false,
  unreadIncomingIds: [],
  lastAlertEvent: null,

  hydrate: () => {
    const live = clinicRepository.getSnapshot();
    set({ snapshot: live, hydrated: true });

    return clinicRepository.subscribe((nextSnap, event) => {
      set((state) => {
        const nextUnread =
          event?.kind === 'booking_created' && event.appointmentId
            ? state.unreadIncomingIds.includes(event.appointmentId)
              ? state.unreadIncomingIds
              : [event.appointmentId, ...state.unreadIncomingIds]
            : event?.kind === 'demo_reset'
              ? []
              : state.unreadIncomingIds;

        return {
          snapshot: nextSnap,
          hydrated: true,
          unreadIncomingIds: nextUnread,
          lastAlertEvent: event ?? state.lastAlertEvent,
        };
      });
    });
  },

  clearIncomingAlert: () => set({ lastAlertEvent: null }),

  markRequestSeen: (appointmentId) =>
    set((state) => ({
      unreadIncomingIds: state.unreadIncomingIds.filter((id) => id !== appointmentId),
    })),

  submitBooking: (input) => {
    const apt = clinicRepository.createAppointment(input);
    set({ snapshot: clinicRepository.getSnapshot() });
    return apt;
  },

  approveRequest: (appointmentId) => {
    const apt = clinicRepository.updateAppointmentStatus(appointmentId, 'confirmed');
    set((state) => ({
      snapshot: clinicRepository.getSnapshot(),
      unreadIncomingIds: state.unreadIncomingIds.filter((id) => id !== appointmentId),
    }));
    return apt;
  },

  declineRequest: (appointmentId, reason) => {
    const apt = clinicRepository.declineAppointment(appointmentId, reason);
    set((state) => ({
      snapshot: clinicRepository.getSnapshot(),
      unreadIncomingIds: state.unreadIncomingIds.filter((id) => id !== appointmentId),
    }));
    return apt;
  },

  proposeNewSlot: (appointmentId, date, startTime, endTime) => {
    const apt = clinicRepository.proposeAlternativeSlot(appointmentId, date, startTime, endTime);
    set({ snapshot: clinicRepository.getSnapshot() });
    return apt;
  },

  changeStatus: (appointmentId, status) => {
    const apt = clinicRepository.updateAppointmentStatus(appointmentId, status);
    set({ snapshot: clinicRepository.getSnapshot() });
    return apt;
  },

  reschedule: (input) => {
    const apt = clinicRepository.rescheduleAppointment(input);
    set({ snapshot: clinicRepository.getSnapshot() });
    return apt;
  },

  saveSchedule: (doctorId, weeklyHours, slotDurationMin) => {
    const next = clinicRepository.updateDoctorSchedule(doctorId, weeklyHours, slotDurationMin);
    set({ snapshot: next });
  },

  addTimeOff: (block) => {
    const created = clinicRepository.addTimeOffBlock(block);
    set({ snapshot: clinicRepository.getSnapshot() });
    return created;
  },

  removeTimeOff: (blockId) => {
    clinicRepository.removeTimeOffBlock(blockId);
    set({ snapshot: clinicRepository.getSnapshot() });
  },

  savePatientNotes: (patientId, notes) => {
    clinicRepository.updatePatientNotes(patientId, notes);
    set({ snapshot: clinicRepository.getSnapshot() });
  },

  simulateIncoming: () => {
    const apt = clinicRepository.simulateIncomingBooking();
    set({ snapshot: clinicRepository.getSnapshot() });
    return apt;
  },

  resetDemo: () => {
    const fresh = clinicRepository.resetDemoData();
    set({ snapshot: fresh, unreadIncomingIds: [], lastAlertEvent: null });
  },
}));

interface BookingDraftStore {
  draft: BookingDraft;
  setDraft: (partial: Partial<BookingDraft>) => void;
  resetDraft: (preset?: Partial<BookingDraft>) => void;
}

export const useBookingDraftStore = create<BookingDraftStore>()(
  persist(
    (set) => ({
      draft: INITIAL_DRAFT,
      setDraft: (partial) =>
        set((state) => ({
          draft: { ...state.draft, ...partial },
        })),
      resetDraft: (preset) =>
        set({
          draft: { ...INITIAL_DRAFT, ...preset },
        }),
    }),
    {
      name: 'al-mawred-booking-draft:v1',
    },
  ),
);
