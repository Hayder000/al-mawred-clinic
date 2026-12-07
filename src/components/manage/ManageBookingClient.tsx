'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { SPECIALTIES } from '@/data/seed';
import { useClinicStore } from '@/data/store';
import {
  formatAmmanDate,
  formatJod,
  formatTimeDisplay,
  getAmmanNowParts,
} from '@/domain/amman-time';
import { formatJordanPhoneDisplay, normalizeJordanPhone } from '@/domain/phone';
import { canPatientModifyAppointment } from '@/domain/scheduling';
import type { AvailableSlot } from '@/domain/types';
import { CLINIC_WHATSAPP_NUMBER, buildWhatsAppUrl } from '@/domain/whatsapp';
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
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SlotCalendar } from '@/components/booking/SlotCalendar';

export function ManageBookingClient() {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('manage');
  const tBook = useTranslations('book');
  const tCommon = useTranslations('common');
  const tHome = useTranslations('home');

  const searchParams = useSearchParams();
  const snapshot = useClinicStore((s) => s.snapshot);
  const reschedule = useClinicStore((s) => s.reschedule);
  const changeStatus = useClinicStore((s) => s.changeStatus);

  const [codeInput, setCodeInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [activeLookup, setActiveLookup] = useState<{ code: string; phone: string } | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rescheduleDate, setRescheduleDate] = useState<string | null>(null);
  const [rescheduleSlot, setRescheduleSlot] = useState<AvailableSlot | null>(null);

  const nowAmman = useMemo(() => getAmmanNowParts(), []);

  useEffect(() => {
    const qCode = searchParams.get('code');
    const qPhone = searchParams.get('phone');
    if (qCode && qPhone) {
      const cleanCode = qCode.trim().toUpperCase();
      const normPhone = normalizeJordanPhone(qPhone) ?? qPhone.trim();
      setCodeInput(cleanCode);
      setPhoneInput(qPhone);
      setActiveLookup({ code: cleanCode, phone: normPhone });
    }
  }, [searchParams]);

  const foundAppointment = useMemo(() => {
    if (!activeLookup) return null;
    return (
      snapshot.appointments.find(
        (a) =>
          a.referenceCode.toUpperCase() === activeLookup.code &&
          a.patientPhone === activeLookup.phone,
      ) ?? null
    );
  }, [snapshot.appointments, activeLookup]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setFeedbackMessage(null);

    const cleanCode = codeInput.trim().toUpperCase();
    const normPhone = normalizeJordanPhone(phoneInput);

    if (!cleanCode || !normPhone) {
      setActiveLookup(null);
      setLookupError(t('notFoundError'));
      return;
    }

    const match = snapshot.appointments.find(
      (a) => a.referenceCode.toUpperCase() === cleanCode && a.patientPhone === normPhone,
    );

    if (!match) {
      setActiveLookup(null);
      setLookupError(t('notFoundError'));
      return;
    }

    setActiveLookup({ code: cleanCode, phone: normPhone });
  };

  const applySample = (code: string, phone: string) => {
    setCodeInput(code);
    setPhoneInput(phone);
    setLookupError(null);
    setFeedbackMessage(null);
    setActiveLookup({ code, phone: normalizeJordanPhone(phone) ?? phone });
  };

  const doctor = foundAppointment
    ? snapshot.doctors.find((d) => d.id === foundAppointment.doctorId)
    : null;
  const specialty = foundAppointment
    ? SPECIALTIES.find((s) => s.id === foundAppointment.specialtyId)
    : null;

  const policy = foundAppointment ? canPatientModifyAppointment(foundAppointment, nowAmman) : null;

  const handleConfirmReschedule = () => {
    if (!foundAppointment || !rescheduleSlot) return;
    reschedule({
      appointmentId: foundAppointment.id,
      doctorId: rescheduleSlot.doctorId,
      date: rescheduleSlot.date,
      startTime: rescheduleSlot.startTime,
      endTime: rescheduleSlot.endTime,
    });
    setRescheduleOpen(false);
    setRescheduleSlot(null);
    setFeedbackMessage(t('rescheduleSuccess'));
  };

  const handleAcceptProposed = () => {
    if (!foundAppointment?.proposedSlot) return;
    reschedule({
      appointmentId: foundAppointment.id,
      doctorId: foundAppointment.doctorId,
      date: foundAppointment.proposedSlot.date,
      startTime: foundAppointment.proposedSlot.startTime,
      endTime: foundAppointment.proposedSlot.endTime,
    });
    changeStatus(foundAppointment.id, 'confirmed');
    setFeedbackMessage(t('rescheduleSuccess'));
  };

  const handleConfirmCancel = () => {
    if (!foundAppointment) return;
    changeStatus(foundAppointment.id, 'cancelled');
    setCancelOpen(false);
    setFeedbackMessage(t('cancelSuccess'));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl space-y-2">
        <h1 className="text-ink text-3xl font-bold sm:text-4xl">{t('pageTitle')}</h1>
        <p className="text-ink-muted text-sm sm:text-base">{t('pageSubtitle')}</p>
      </div>

      <form
        onSubmit={handleLookup}
        className="border-hairline bg-surface mt-8 rounded-[14px] border p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="lookup-code">{t('codeLabel')}</Label>
            <Input
              id="lookup-code"
              dir="ltr"
              spellCheck={false}
              autoComplete="off"
              placeholder={t('codePlaceholder')}
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lookup-phone">{t('phoneLabel')}</Label>
            <Input
              id="lookup-phone"
              type="tel"
              inputMode="tel"
              dir="ltr"
              spellCheck={false}
              autoComplete="tel"
              placeholder={t('phonePlaceholder')}
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-ink-muted flex flex-wrap items-center gap-2 text-xs">
            <span>{t('quickDemoLabel')}</span>
            <button
              type="button"
              onClick={() => applySample('MW-1042', '+962790000101')}
              className="border-hairline bg-subtle text-ink hover:border-pine min-h-[45px] cursor-pointer rounded-[8px] border px-3 font-medium"
            >
              {t('quickDemoConfirmed')}
            </button>
            <button
              type="button"
              onClick={() => applySample('MW-1043', '+962780000202')}
              className="border-hairline bg-subtle text-ink hover:border-pine min-h-[45px] cursor-pointer rounded-[8px] border px-3 font-medium"
            >
              {t('quickDemoPending')}
            </button>
          </div>

          <Button type="submit" size="lg">
            <Search className="size-4" aria-hidden="true" />
            <span>{t('lookupButton')}</span>
          </Button>
        </div>

        {lookupError && (
          <p
            role="alert"
            className="bg-danger-soft text-danger-ink mt-4 flex items-center gap-2 rounded-[10px] px-3.5 py-2.5 text-sm"
          >
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{lookupError}</span>
          </p>
        )}
      </form>

      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="border-pine/30 bg-pine-soft text-pine mt-6 flex items-center gap-2 rounded-[12px] border px-4 py-3 text-sm font-medium"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>{feedbackMessage}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {foundAppointment && doctor && (
          <motion.section
            key={foundAppointment.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="border-hairline bg-surface mt-6 space-y-5 rounded-[14px] border p-6"
          >
            <div className="border-hairline flex flex-wrap items-center justify-between gap-3 border-b pb-4">
              <div>
                <p className="text-ink-muted text-xs">{t('codeLabel')}</p>
                <p className="text-pine text-xl font-bold tabular-nums" dir="ltr">
                  {foundAppointment.referenceCode}
                </p>
              </div>
              <StatusBadge status={foundAppointment.status} />
            </div>

            {foundAppointment.proposedSlot && foundAppointment.status === 'pending' && (
              <div className="border-pine/30 bg-pine-soft rounded-[12px] border p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-pine flex items-center gap-1.5 text-sm font-semibold">
                      <Sparkles className="size-4" aria-hidden="true" />
                      <span>{t('proposedBannerTitle')}</span>
                    </p>
                    <p className="text-ink text-sm tabular-nums">
                      {t('proposedBannerDesc', {
                        date: formatAmmanDate(foundAppointment.proposedSlot.date, locale, 'full'),
                        time: formatTimeDisplay(foundAppointment.proposedSlot.startTime, locale),
                      })}
                    </p>
                  </div>
                  <Button type="button" size="sm" onClick={handleAcceptProposed}>
                    {t('acceptProposed')}
                  </Button>
                </div>
              </div>
            )}

            {foundAppointment.declineReason && (
              <div className="border-danger-ink/20 bg-danger-soft text-danger-ink rounded-[10px] border px-4 py-3 text-sm">
                <span className="font-semibold">{t('declineReasonLabel')}: </span>
                <span>{foundAppointment.declineReason}</span>
              </div>
            )}

            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink-muted text-xs">{tBook('patientLabel')}</dt>
                <dd className="text-ink mt-0.5 font-semibold">{foundAppointment.patientName}</dd>
              </div>
              <div>
                <dt className="text-ink-muted text-xs">{tBook('phoneLabel')}</dt>
                <dd className="text-ink mt-0.5 font-medium tabular-nums" dir="ltr">
                  {formatJordanPhoneDisplay(foundAppointment.patientPhone)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted text-xs">{tBook('doctorLabel')}</dt>
                <dd className="text-ink mt-0.5 font-semibold">
                  {locale === 'ar' ? doctor.nameAr : doctor.nameEn}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted text-xs">{tBook('specialtyLabel')}</dt>
                <dd className="text-ink mt-0.5">
                  {specialty ? (locale === 'ar' ? specialty.nameAr : specialty.nameEn) : ''}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted text-xs">{tBook('dateTimeLabel')}</dt>
                <dd className="text-pine mt-0.5 font-semibold tabular-nums">
                  {formatAmmanDate(foundAppointment.date, locale, 'full')} •{' '}
                  {formatTimeDisplay(foundAppointment.startTime, locale)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted text-xs">{tBook('feeLabel')}</dt>
                <dd className="text-ink mt-0.5 font-semibold tabular-nums">
                  {formatJod(doctor.feeJod, locale)}
                </dd>
              </div>
            </dl>

            <div className="bg-subtle text-ink-muted rounded-[10px] p-4 text-xs">
              <p className="text-ink font-semibold">{t('policyTitle')}</p>
              <p className="mt-1">{t('policyBody')}</p>
              {policy && !policy.allowed && (
                <p className="text-amber-ink mt-2 font-medium">
                  {policy.reason === 'past_cutoff'
                    ? t('policyPastCutoff')
                    : t('policyLockedStatus')}
                </p>
              )}
            </div>

            <div className="border-hairline flex flex-wrap items-center gap-3 border-t pt-4">
              <Button
                type="button"
                disabled={!policy?.allowed}
                onClick={() => {
                  setRescheduleDate(foundAppointment.date);
                  setRescheduleSlot(null);
                  setRescheduleOpen(true);
                }}
              >
                <CalendarClock className="size-4" aria-hidden="true" />
                <span>{t('rescheduleButton')}</span>
              </Button>

              <Button
                type="button"
                variant="destructive"
                disabled={!policy?.allowed}
                onClick={() => setCancelOpen(true)}
              >
                <XCircle className="size-4" aria-hidden="true" />
                <span>{t('cancelButton')}</span>
              </Button>

              <Button asChild variant="outline">
                <a
                  href={buildWhatsAppUrl(
                    CLINIC_WHATSAPP_NUMBER,
                    `${foundAppointment.referenceCode} - ${foundAppointment.patientName}`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>{tHome('whatsappCta')}</span>
                </a>
              </Button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Reschedule Dialog */}
      <Dialog open={rescheduleOpen} onOpenChange={setRescheduleOpen}>
        <DialogContent className="max-w-2xl" closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('rescheduleDialogTitle')}</DialogTitle>
            <DialogDescription>
              {doctor ? (locale === 'ar' ? doctor.nameAr : doctor.nameEn) : ''}
            </DialogDescription>
          </DialogHeader>
          {foundAppointment && doctor && (
            <div className="mt-4 space-y-5">
              <SlotCalendar
                doctors={[doctor]}
                schedules={snapshot.schedules}
                appointments={snapshot.appointments}
                timeOff={snapshot.timeOff}
                selectedDoctorIdOrFirst={doctor.id}
                selectedDate={rescheduleDate ?? foundAppointment.date}
                selectedSlot={rescheduleSlot}
                ignoreAppointmentId={foundAppointment.id}
                onSelectDate={(d) => setRescheduleDate(d)}
                onSelectSlot={(s) => setRescheduleSlot(s)}
              />
              <div className="border-hairline flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    setRescheduleOpen(false);
                    setCancelOpen(true);
                  }}
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  <span>{t('cancelButton')}</span>
                </Button>
                <div className="flex items-center gap-2">
                  <Button type="button" variant="outline" onClick={() => setRescheduleOpen(false)}>
                    {tCommon('cancel')}
                  </Button>
                  <Button
                    type="button"
                    disabled={!rescheduleSlot}
                    onClick={handleConfirmReschedule}
                  >
                    {t('rescheduleConfirm')}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('cancelDialogTitle')}</DialogTitle>
            <DialogDescription>{t('cancelDialogBody')}</DialogDescription>
          </DialogHeader>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setCancelOpen(false)}>
              {tCommon('back')}
            </Button>
            <Button type="button" variant="destructive" onClick={handleConfirmCancel}>
              {t('cancelConfirm')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
