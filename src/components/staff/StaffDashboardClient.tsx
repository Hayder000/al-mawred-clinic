'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Calendar,
  Command,
  Inbox,
  Keyboard,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Users,
  Clock,
  XCircle,
} from 'lucide-react';
import { useClinicStore } from '@/data/store';
import { getAmmanNowParts } from '@/domain/amman-time';
import { isValidJordanPhone, normalizeJordanPhone } from '@/domain/phone';
import type { Appointment, AvailableSlot } from '@/domain/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SlotCalendar } from '@/components/booking/SlotCalendar';
import { CommandPalette, type StaffTab } from '@/components/staff/CommandPalette';
import { PatientsPanel } from '@/components/staff/PatientsPanel';
import { PinGate } from '@/components/staff/PinGate';
import { PrintDaySheet } from '@/components/staff/PrintDaySheet';
import { RequestsInbox } from '@/components/staff/RequestsInbox';
import { SchedulesPanel } from '@/components/staff/SchedulesPanel';
import { StaffCalendar } from '@/components/staff/StaffCalendar';
import { TodayTimeline } from '@/components/staff/TodayTimeline';
import { WhatsAppReminderDialog } from '@/components/staff/WhatsAppReminderDialog';

const SESSION_PIN_KEY = 'al-mawred-staff-unlocked:v1';

export function StaffDashboardClient() {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff');
  const tBook = useTranslations('book');
  const tCommon = useTranslations('common');

  const snapshot = useClinicStore((s) => s.snapshot);
  const lastAlertEvent = useClinicStore((s) => s.lastAlertEvent);
  const clearIncomingAlert = useClinicStore((s) => s.clearIncomingAlert);
  const simulateIncoming = useClinicStore((s) => s.simulateIncoming);
  const resetDemo = useClinicStore((s) => s.resetDemo);
  const submitBooking = useClinicStore((s) => s.submitBooking);
  const reschedule = useClinicStore((s) => s.reschedule);
  const changeStatus = useClinicStore((s) => s.changeStatus);

  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<StaffTab>('today');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [walkInOpen, setWalkInOpen] = useState(false);

  const [whatsAppTarget, setWhatsAppTarget] = useState<Appointment | null>(null);
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string | null>(null);
  const [rescheduleSlot, setRescheduleSlot] = useState<AvailableSlot | null>(null);

  const [walkInDoctorId, setWalkInDoctorId] = useState(snapshot.doctors[0]?.id ?? 'doc-tareq');
  const [walkInDate, setWalkInDate] = useState(() => getAmmanNowParts().date);
  const [walkInSlot, setWalkInSlot] = useState<AvailableSlot | null>(null);
  const [walkInSource, setWalkInSource] = useState<'walk_in' | 'phone'>('walk_in');

  const nowAmman = useMemo(() => getAmmanNowParts(), []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.sessionStorage.getItem(SESSION_PIN_KEY) === '1') {
      setUnlocked(true);
    }
  }, []);

  // Auto-dismiss live booking toast after 6 seconds
  useEffect(() => {
    if (!lastAlertEvent) return;
    const timer = setTimeout(() => clearIncomingAlert(), 6000);
    return () => clearTimeout(timer);
  }, [lastAlertEvent, clearIncomingAlert]);

  // Global keyboard shortcuts inside unlocked staff dashboard
  useEffect(() => {
    if (!unlocked) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setShortcutsOpen(true);
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setWalkInOpen(true);
      } else if (e.key === '1') {
        setActiveTab('today');
      } else if (e.key === '2') {
        setActiveTab('inbox');
      } else if (e.key === '3') {
        setActiveTab('calendar');
      } else if (e.key === '4') {
        setActiveTab('patients');
      } else if (e.key === '5') {
        setActiveTab('schedules');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [unlocked]);

  const walkInSchema = useMemo(
    () =>
      z.object({
        patientName: z.string().trim().min(3, tBook('validation.nameRequired')),
        patientPhone: z
          .string()
          .trim()
          .refine((val) => isValidJordanPhone(val), tBook('validation.phoneInvalid')),
        reason: z.string().trim().min(2, tBook('validation.reasonRequired')),
      }),
    [tBook],
  );

  const walkInForm = useForm<z.infer<typeof walkInSchema>>({
    resolver: zodResolver(walkInSchema),
    defaultValues: { patientName: '', patientPhone: '', reason: '' },
  });

  const handleUnlock = () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(SESSION_PIN_KEY, '1');
    }
    setUnlocked(true);
  };

  const handleLock = () => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(SESSION_PIN_KEY);
    }
    setUnlocked(false);
  };

  const pendingCount = useMemo(
    () => snapshot.appointments.filter((a) => a.status === 'pending').length,
    [snapshot.appointments],
  );

  const latestToastAppointment = useMemo(() => {
    if (lastAlertEvent?.kind !== 'booking_created' || !lastAlertEvent.appointmentId) return null;
    return snapshot.appointments.find((a) => a.id === lastAlertEvent.appointmentId) ?? null;
  }, [lastAlertEvent, snapshot.appointments]);

  if (!unlocked) {
    return <PinGate onUnlock={handleUnlock} />;
  }

  const walkInDoctor =
    snapshot.doctors.find((d) => d.id === walkInDoctorId) ?? snapshot.doctors[0]!;
  const rescheduleDoctor = rescheduleTarget
    ? (snapshot.doctors.find((d) => d.id === rescheduleTarget.doctorId) ?? null)
    : null;
  const whatsAppDoctor = whatsAppTarget
    ? (snapshot.doctors.find((d) => d.id === whatsAppTarget.doctorId) ?? null)
    : null;

  const handleWalkInSubmit = walkInForm.handleSubmit((values) => {
    if (!walkInSlot) return;
    submitBooking({
      specialtyId: walkInDoctor.specialtyId,
      doctorId: walkInDoctor.id,
      patientName: values.patientName,
      patientPhone: normalizeJordanPhone(values.patientPhone) ?? values.patientPhone,
      isNewPatient: false,
      visitType: 'initial',
      date: walkInSlot.date,
      startTime: walkInSlot.startTime,
      endTime: walkInSlot.endTime,
      source: walkInSource,
      status: walkInSource === 'walk_in' ? 'arrived' : 'confirmed',
      reason: values.reason,
      notes: '',
    });
    walkInForm.reset();
    setWalkInSlot(null);
    setWalkInOpen(false);
  });

  const tabs: { key: StaffTab; label: string; icon: typeof Clock; badge?: number }[] = [
    { key: 'today', label: t('tabs.today'), icon: Clock },
    { key: 'inbox', label: t('tabs.inbox'), icon: Inbox, badge: pendingCount },
    { key: 'calendar', label: t('tabs.calendar'), icon: Calendar },
    { key: 'patients', label: t('tabs.patients'), icon: Users },
    { key: 'schedules', label: t('tabs.schedules'), icon: Calendar },
  ];

  return (
    <>
      <div className="no-print mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Live Toast Alert */}
        <AnimatePresence>
          {latestToastAppointment && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="border-pine/30 bg-pine-soft text-ink mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border px-4 py-3 text-sm"
            >
              <div className="text-pine flex items-center gap-2 font-medium">
                <Bell className="size-4 shrink-0" aria-hidden="true" />
                <span>
                  {t('liveToastNewBooking', {
                    name: latestToastAppointment.patientName,
                    code: latestToastAppointment.referenceCode,
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setActiveTab('inbox');
                    clearIncomingAlert();
                  }}
                >
                  {t('tabs.inbox')}
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={clearIncomingAlert}>
                  {tCommon('close')}
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dashboard Header & Global Actions */}
        <div className="border-hairline mb-6 flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="shrink-0">
            <h1 className="text-ink text-2xl font-bold sm:text-3xl">{t('dashboardTitle')}</h1>
            <p className="text-pine mt-1 text-xs font-medium sm:text-sm">{t('liveSyncNote')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                simulateIncoming();
              }}
            >
              <Sparkles className="size-4" aria-hidden="true" />
              <span>{t('simulateBooking')}</span>
            </Button>

            <Button type="button" size="sm" variant="outline" onClick={() => setWalkInOpen(true)}>
              <Plus className="size-4" aria-hidden="true" />
              <span>{t('newWalkIn')}</span>
            </Button>

            <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden="true" />
              <span>{t('printDaySheet')}</span>
            </Button>

            <Button type="button" size="sm" variant="outline" onClick={() => setPaletteOpen(true)}>
              <Command className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t('commandPaletteButton')}</span>
            </Button>

            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label={t('shortcutsButton')}
              onClick={() => setShortcutsOpen(true)}
            >
              <Keyboard className="size-4" />
            </Button>

            <Button type="button" size="sm" variant="ghost" onClick={() => setResetOpen(true)}>
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>{t('resetDemoButton')}</span>
            </Button>

            <Button type="button" size="sm" variant="ghost" onClick={handleLock}>
              <Lock className="size-4" aria-hidden="true" />
              <span>{t('lockButton')}</span>
            </Button>
          </div>
        </div>

        {/* Workspace Navigation Tabs */}
        <div
          role="tablist"
          aria-label={t('dashboardTitle')}
          className="mb-6 flex gap-2 overflow-x-auto pb-1"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[10px] border px-4 text-sm font-medium transition-colors',
                  active
                    ? 'border-pine bg-pine text-white'
                    : 'border-hairline bg-surface text-ink hover:bg-subtle',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-bold tabular-nums',
                      active ? 'text-pine bg-white' : 'bg-amber-soft text-amber-ink',
                    )}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Workspace Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {activeTab === 'today' && (
              <TodayTimeline
                onOpenWhatsApp={(apt) => setWhatsAppTarget(apt)}
                onOpenReschedule={(apt) => {
                  setRescheduleTarget(apt);
                  setRescheduleDate(apt.date);
                  setRescheduleSlot(null);
                }}
                onRequestCancel={(apt) => setCancelTarget(apt)}
              />
            )}

            {activeTab === 'inbox' && (
              <RequestsInbox onOpenWhatsApp={(apt) => setWhatsAppTarget(apt)} />
            )}

            {activeTab === 'calendar' && (
              <StaffCalendar
                onOpenWalkIn={() => setWalkInOpen(true)}
                onOpenReschedule={(apt) => {
                  setRescheduleTarget(apt);
                  setRescheduleDate(apt.date);
                  setRescheduleSlot(null);
                }}
                onRequestCancel={(apt) => setCancelTarget(apt)}
              />
            )}

            {activeTab === 'patients' && (
              <PatientsPanel
                onOpenReschedule={(apt) => {
                  setRescheduleTarget(apt);
                  setRescheduleDate(apt.date);
                  setRescheduleSlot(null);
                }}
                onRequestCancel={(apt) => setCancelTarget(apt)}
              />
            )}

            {activeTab === 'schedules' && <SchedulesPanel />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Print-friendly day sheet */}
      <PrintDaySheet
        date={nowAmman.date}
        appointments={snapshot.appointments}
        doctors={snapshot.doctors}
      />

      {/* Walk-in / Phone Booking Dialog */}
      <Dialog open={walkInOpen} onOpenChange={setWalkInOpen}>
        <DialogContent className="max-w-2xl" closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('calendar.walkInTitle')}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleWalkInSubmit} className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="walkin-doctor">{t('schedules.selectDoctor')}</Label>
                <select
                  id="walkin-doctor"
                  value={walkInDoctorId}
                  onChange={(e) => {
                    setWalkInDoctorId(e.target.value);
                    setWalkInSlot(null);
                  }}
                  className="border-hairline bg-surface text-ink min-h-11 w-full rounded-[10px] border px-3 text-sm"
                >
                  {snapshot.doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {locale === 'ar' ? d.nameAr : d.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="walkin-source">{t('calendar.sourceLabel')}</Label>
                <select
                  id="walkin-source"
                  value={walkInSource}
                  onChange={(e) => setWalkInSource(e.target.value as 'walk_in' | 'phone')}
                  className="border-hairline bg-surface text-ink min-h-11 w-full rounded-[10px] border px-3 text-sm"
                >
                  <option value="walk_in">{t('today.sourceWalkIn')}</option>
                  <option value="phone">{t('today.sourcePhone')}</option>
                </select>
              </div>
            </div>

            <SlotCalendar
              doctors={[walkInDoctor]}
              schedules={snapshot.schedules}
              appointments={snapshot.appointments}
              timeOff={snapshot.timeOff}
              selectedDoctorIdOrFirst={walkInDoctor.id}
              selectedDate={walkInDate}
              selectedSlot={walkInSlot}
              onSelectDate={(d) => setWalkInDate(d)}
              onSelectSlot={(s) => setWalkInSlot(s)}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="walkin-name">{tBook('fullNameLabel')}</Label>
                <Input id="walkin-name" {...walkInForm.register('patientName')} />
                {walkInForm.formState.errors.patientName && (
                  <p className="text-danger-ink text-xs">
                    {walkInForm.formState.errors.patientName.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="walkin-phone">{tBook('phoneLabel')}</Label>
                <Input
                  id="walkin-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  {...walkInForm.register('patientPhone')}
                />
                {walkInForm.formState.errors.patientPhone && (
                  <p className="text-danger-ink text-xs">
                    {walkInForm.formState.errors.patientPhone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="walkin-reason">{tBook('reasonLabel')}</Label>
              <Input id="walkin-reason" {...walkInForm.register('reason')} />
              {walkInForm.formState.errors.reason && (
                <p className="text-danger-ink text-xs">
                  {walkInForm.formState.errors.reason.message}
                </p>
              )}
            </div>

            <div className="border-hairline flex justify-end gap-2 border-t pt-4">
              <Button type="button" variant="outline" onClick={() => setWalkInOpen(false)}>
                {tCommon('cancel')}
              </Button>
              <Button type="submit" disabled={!walkInSlot}>
                {t('calendar.createBooking')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Staff Reschedule Dialog */}
      <Dialog
        open={Boolean(rescheduleTarget)}
        onOpenChange={(o) => !o && setRescheduleTarget(null)}
      >
        <DialogContent className="max-w-2xl" closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('today.actionReschedule')}</DialogTitle>
            <DialogDescription>
              {rescheduleTarget?.patientName} —{' '}
              {rescheduleDoctor
                ? locale === 'ar'
                  ? rescheduleDoctor.nameAr
                  : rescheduleDoctor.nameEn
                : ''}
            </DialogDescription>
          </DialogHeader>
          {rescheduleTarget && rescheduleDoctor && (
            <div className="mt-4 space-y-4">
              <SlotCalendar
                doctors={[rescheduleDoctor]}
                schedules={snapshot.schedules}
                appointments={snapshot.appointments}
                timeOff={snapshot.timeOff}
                selectedDoctorIdOrFirst={rescheduleDoctor.id}
                selectedDate={rescheduleDate ?? rescheduleTarget.date}
                selectedSlot={rescheduleSlot}
                ignoreAppointmentId={rescheduleTarget.id}
                onSelectDate={(d) => setRescheduleDate(d)}
                onSelectSlot={(s) => setRescheduleSlot(s)}
              />
              <div className="border-hairline flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    const target = rescheduleTarget;
                    setRescheduleTarget(null);
                    setCancelTarget(target);
                  }}
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  <span>{t('today.cancelAppointment')}</span>
                </Button>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" onClick={() => setRescheduleTarget(null)}>
                    {tCommon('cancel')}
                  </Button>
                  <Button
                    type="button"
                    disabled={!rescheduleSlot}
                    onClick={() => {
                      if (rescheduleTarget && rescheduleSlot) {
                        reschedule({
                          appointmentId: rescheduleTarget.id,
                          doctorId: rescheduleSlot.doctorId,
                          date: rescheduleSlot.date,
                          startTime: rescheduleSlot.startTime,
                          endTime: rescheduleSlot.endTime,
                          byStaff: true,
                        });
                        setRescheduleTarget(null);
                      }
                    }}
                  >
                    {tCommon('confirm')}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Staff Cancel Appointment Confirmation Dialog */}
      <Dialog open={Boolean(cancelTarget)} onOpenChange={(o) => !o && setCancelTarget(null)}>
        <DialogContent className="max-w-md" closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('today.cancelAppointment')}</DialogTitle>
            <DialogDescription>
              {cancelTarget
                ? `${cancelTarget.patientName} (${cancelTarget.referenceCode}) — ${t('today.cancelConfirmPrompt')}`
                : t('today.cancelConfirmPrompt')}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setCancelTarget(null)}>
              {tCommon('back')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (cancelTarget) {
                  changeStatus(cancelTarget.id, 'cancelled');
                  setCancelTarget(null);
                }
              }}
            >
              {t('today.confirmCancel')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* WhatsApp Reminder Templates Dialog */}
      <WhatsAppReminderDialog
        appointment={whatsAppTarget}
        doctor={whatsAppDoctor}
        open={Boolean(whatsAppTarget)}
        onOpenChange={(o) => !o && setWhatsAppTarget(null)}
      />

      {/* Command Palette */}
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        appointments={snapshot.appointments}
        doctors={snapshot.doctors}
        onSelectTab={setActiveTab}
        onOpenWalkIn={() => setWalkInOpen(true)}
        onSimulateIncoming={() => simulateIncoming()}
        onPrint={() => window.print()}
        onOpenReset={() => setResetOpen(true)}
      />

      {/* Keyboard Shortcuts Help Dialog */}
      <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
        <DialogContent className="max-w-md" closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('shortcuts.title')}</DialogTitle>
          </DialogHeader>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-center justify-between">
              <span className="text-ink-muted">{t('shortcuts.openPalette')}</span>
              <kbd className="border-hairline bg-subtle rounded-[6px] border px-2 py-1 text-xs font-semibold">
                Ctrl / ⌘ + K
              </kbd>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink-muted">{t('shortcuts.switchTabs')}</span>
              <kbd className="border-hairline bg-subtle rounded-[6px] border px-2 py-1 text-xs font-semibold">
                1 – 5
              </kbd>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink-muted">{t('shortcuts.newWalkIn')}</span>
              <kbd className="border-hairline bg-subtle rounded-[6px] border px-2 py-1 text-xs font-semibold">
                N
              </kbd>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-ink-muted">{t('shortcuts.help')}</span>
              <kbd className="border-hairline bg-subtle rounded-[6px] border px-2 py-1 text-xs font-semibold">
                ?
              </kbd>
            </li>
          </ul>
        </DialogContent>
      </Dialog>

      {/* Reset Demo Data Confirmation Dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="max-w-md" closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('resetConfirmTitle')}</DialogTitle>
            <DialogDescription>{t('resetConfirmBody')}</DialogDescription>
          </DialogHeader>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setResetOpen(false)}>
              {tCommon('cancel')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                resetDemo();
                setResetOpen(false);
              }}
            >
              {t('resetConfirmAction')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
