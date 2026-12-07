'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CalendarCheck2,
  Check,
  ChevronDown,
  Copy,
  Download,
  MessageCircle,
  Share2,
  Sparkles,
} from 'lucide-react';
import { SPECIALTIES } from '@/data/seed';
import { useBookingDraftStore, useClinicStore } from '@/data/store';
import {
  formatAmmanDate,
  formatJod,
  formatTimeDisplay,
  getAmmanNowParts,
} from '@/domain/amman-time';
import { buildAppointmentIcs } from '@/domain/ics';
import { formatJordanPhoneDisplay, isValidJordanPhone, normalizeJordanPhone } from '@/domain/phone';
import { findNextAvailableSlot, generateSlotsForDoctorDay } from '@/domain/scheduling';
import type { SpecialtyId } from '@/domain/types';
import {
  CLINIC_WHATSAPP_NUMBER,
  buildPatientConfirmationWhatsAppMessage,
  buildWhatsAppUrl,
} from '@/domain/whatsapp';
import { Link } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DoctorAvatar } from '@/components/shared/DoctorAvatar';
import { SpecialtyIcon } from '@/components/shared/SpecialtyIcon';
import { BookingSummaryCard } from '@/components/booking/BookingSummaryCard';
import { SlotCalendar } from '@/components/booking/SlotCalendar';

const STEP_NUMBERS = [1, 2, 3, 4, 5] as const;

export function BookingWizardClient() {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('book');
  const tCommon = useTranslations('common');
  const tHome = useTranslations('home');
  const tDoctors = useTranslations('doctors');
  const tManage = useTranslations('manage');
  const tLang = useTranslations('languages');

  const searchParams = useSearchParams();
  const snapshot = useClinicStore((s) => s.snapshot);
  const submitBooking = useClinicStore((s) => s.submitBooking);

  const draft = useBookingDraftStore((s) => s.draft);
  const setDraft = useBookingDraftStore((s) => s.setDraft);
  const resetDraft = useBookingDraftStore((s) => s.resetDraft);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [sharedOk, setSharedOk] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const nowAmman = useMemo(() => getAmmanNowParts(), []);

  // Apply URL query presets (?specialty=..., ?doctor=..., ?date=..., ?time=...)
  useEffect(() => {
    const qSpecialty = searchParams.get('specialty') as SpecialtyId | null;
    const qDoctor = searchParams.get('doctor');
    const qDate = searchParams.get('date');
    const qTime = searchParams.get('time');

    if (!qSpecialty && !qDoctor) return;

    if (qDoctor) {
      const doc = snapshot.doctors.find((d) => d.id === qDoctor);
      const schedule = snapshot.schedules.find((s) => s.doctorId === qDoctor);
      if (doc && schedule) {
        let matchedSlot = null;
        if (qDate && qTime) {
          const daySlots = generateSlotsForDoctorDay({
            doctor: doc,
            schedule,
            date: qDate,
            appointments: snapshot.appointments,
            timeOff: snapshot.timeOff,
            nowAmman,
          });
          matchedSlot = daySlots.find((s) => s.startTime === qTime) ?? null;
        }
        resetDraft({
          specialtyId: doc.specialtyId,
          doctorIdOrFirst: doc.id,
          selectedDate: qDate ?? nowAmman.date,
          selectedSlot: matchedSlot,
          step: matchedSlot ? 4 : 3,
        });
      }
      return;
    }

    if (qSpecialty && SPECIALTIES.some((s) => s.id === qSpecialty)) {
      resetDraft({
        specialtyId: qSpecialty,
        doctorIdOrFirst: 'first_available',
        step: 2,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const patientSchema = useMemo(
    () =>
      z.object({
        patientName: z.string().trim().min(3, t('validation.nameRequired')),
        patientPhone: z
          .string()
          .trim()
          .refine((val) => isValidJordanPhone(val), t('validation.phoneInvalid')),
        isNewPatient: z.boolean(),
        reason: z.string().trim().min(2, t('validation.reasonRequired')),
        notes: z.string().optional(),
      }),
    [t],
  );

  type PatientFormValues = z.infer<typeof patientSchema>;

  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientSchema),
    mode: 'onBlur',
    defaultValues: {
      patientName: draft.patientName,
      patientPhone: draft.patientPhone,
      isNewPatient: draft.isNewPatient,
      reason: draft.reason,
      notes: draft.notes,
    },
  });

  // Sync RHF when draft resets
  useEffect(() => {
    form.reset({
      patientName: draft.patientName,
      patientPhone: draft.patientPhone,
      isNewPatient: draft.isNewPatient,
      reason: draft.reason,
      notes: draft.notes,
    });
  }, [draft.patientName, draft.patientPhone, draft.isNewPatient, draft.reason, draft.notes, form]);

  const doctorsInSpecialty = useMemo(() => {
    if (!draft.specialtyId) return snapshot.doctors;
    return snapshot.doctors.filter((d) => d.specialtyId === draft.specialtyId);
  }, [snapshot.doctors, draft.specialtyId]);

  const completedAppointment = useMemo(() => {
    if (!draft.completedReferenceCode) return null;
    return (
      snapshot.appointments.find((a) => a.referenceCode === draft.completedReferenceCode) ?? null
    );
  }, [snapshot.appointments, draft.completedReferenceCode]);

  const canProceed = useMemo(() => {
    if (draft.step === 1) return Boolean(draft.specialtyId);
    if (draft.step === 2) return Boolean(draft.doctorIdOrFirst);
    if (draft.step === 3) return Boolean(draft.selectedSlot);
    if (draft.step === 4) return true;
    return true;
  }, [draft]);

  const handleNext = async () => {
    setSubmitError(null);
    if (draft.step === 1 && draft.specialtyId) {
      setDraft({ step: 2 });
      return;
    }
    if (draft.step === 2 && draft.doctorIdOrFirst) {
      setDraft({
        step: 3,
        selectedDate: draft.selectedDate ?? nowAmman.date,
      });
      return;
    }
    if (draft.step === 3 && draft.selectedSlot) {
      setDraft({ step: 4 });
      return;
    }
    if (draft.step === 4) {
      const valid = await form.trigger();
      if (!valid) return;
      const values = form.getValues();
      setDraft({
        patientName: values.patientName.trim(),
        patientPhone: normalizeJordanPhone(values.patientPhone) ?? values.patientPhone.trim(),
        isNewPatient: values.isNewPatient,
        reason: values.reason.trim(),
        notes: (values.notes ?? '').trim(),
        step: 5,
      });
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    if (draft.step === 4) {
      const values = form.getValues();
      setDraft({
        patientName: values.patientName,
        patientPhone: values.patientPhone,
        isNewPatient: values.isNewPatient,
        reason: values.reason,
        notes: values.notes ?? '',
        step: 3,
      });
      return;
    }
    if (draft.step > 1) {
      setDraft({ step: (draft.step - 1) as 1 | 2 | 3 | 4 | 5 });
    }
  };

  const handleConfirmBooking = () => {
    setSubmitError(null);
    if (!draft.specialtyId || !draft.selectedSlot) return;

    try {
      const created = submitBooking({
        specialtyId: draft.specialtyId,
        doctorId: draft.selectedSlot.doctorId,
        patientName: draft.patientName,
        patientPhone: draft.patientPhone,
        isNewPatient: draft.isNewPatient,
        visitType: draft.visitType,
        date: draft.selectedSlot.date,
        startTime: draft.selectedSlot.startTime,
        endTime: draft.selectedSlot.endTime,
        source: 'online',
        status: 'pending',
        reason: draft.reason,
        notes: draft.notes,
      });

      setDraft({ completedReferenceCode: created.referenceCode });
    } catch {
      setSubmitError(t('conflictError'));
      setDraft({ step: 3, selectedSlot: null });
    }
  };

  // Confirmation View
  if (completedAppointment) {
    const doc =
      snapshot.doctors.find((d) => d.id === completedAppointment.doctorId) ?? snapshot.doctors[0]!;
    const spec = SPECIALTIES.find((s) => s.id === completedAppointment.specialtyId);
    const docName = locale === 'ar' ? doc.nameAr : doc.nameEn;
    const specName = spec ? (locale === 'ar' ? spec.nameAr : spec.nameEn) : '';

    const handleDownloadIcs = () => {
      const ics = buildAppointmentIcs({
        referenceCode: completedAppointment.referenceCode,
        date: completedAppointment.date,
        startTime: completedAppointment.startTime,
        endTime: completedAppointment.endTime,
        summary: `${docName} — ${specName}`,
        description: `${t('confirmed.referenceLabel')}: ${completedAppointment.referenceCode}`,
        location: tHome('addressDetail'),
      });
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${completedAppointment.referenceCode}.ics`;
      a.click();
      URL.revokeObjectURL(url);
    };

    const whatsappConfirmUrl = buildWhatsAppUrl(
      CLINIC_WHATSAPP_NUMBER,
      buildPatientConfirmationWhatsAppMessage(completedAppointment, doc, locale),
    );

    const handleCopyCode = async () => {
      await navigator.clipboard?.writeText(completedAppointment.referenceCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    };

    const handleShare = async () => {
      const summaryText = buildPatientConfirmationWhatsAppMessage(
        completedAppointment,
        doc,
        locale,
      );
      if (navigator.share) {
        try {
          await navigator.share({
            title: completedAppointment.referenceCode,
            text: summaryText,
          });
          setSharedOk(true);
          return;
        } catch {
          // User cancelled share; fall through to clipboard
        }
      }
      await navigator.clipboard?.writeText(summaryText);
      setSharedOk(true);
      setTimeout(() => setSharedOk(false), 2000);
    };

    return (
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="border-pine/30 bg-surface rounded-[14px] border p-6 sm:p-8">
          <span className="bg-pine-soft text-pine inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1 text-xs font-semibold">
            <CalendarCheck2 className="size-4" aria-hidden="true" />
            <span>{t('confirmed.badge')}</span>
          </span>

          <h1 className="text-ink mt-4 text-2xl font-bold sm:text-3xl">{t('confirmed.title')}</h1>
          <p className="text-ink-muted mt-2 text-sm">{t('confirmed.subtitle')}</p>

          <div className="border-hairline bg-subtle mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border p-4">
            <div>
              <p className="text-ink-muted text-xs">{t('confirmed.referenceLabel')}</p>
              <p className="text-pine mt-0.5 text-2xl font-bold tabular-nums" dir="ltr">
                {completedAppointment.referenceCode}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleCopyCode}>
              {copiedCode ? <Check className="text-pine size-4" /> : <Copy className="size-4" />}
              <span>{copiedCode ? t('confirmed.copied') : t('confirmed.copyCode')}</span>
            </Button>
          </div>

          <dl className="border-hairline mt-6 space-y-3 border-t pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">{t('doctorLabel')}</dt>
              <dd className="text-ink font-semibold">{docName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">{t('specialtyLabel')}</dt>
              <dd className="text-ink">{specName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">{t('dateTimeLabel')}</dt>
              <dd className="text-ink text-end font-semibold tabular-nums">
                {formatAmmanDate(completedAppointment.date, locale, 'full')} •{' '}
                {formatTimeDisplay(completedAppointment.startTime, locale)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">{t('feeLabel')}</dt>
              <dd className="text-ink font-semibold tabular-nums">
                {formatJod(doc.feeJod, locale)}
              </dd>
            </div>
          </dl>

          <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
            <Button type="button" onClick={handleDownloadIcs} variant="outline" size="lg">
              <Download className="size-4" aria-hidden="true" />
              <span>{t('confirmed.downloadIcs')}</span>
            </Button>
            <Button asChild size="lg">
              <a href={whatsappConfirmUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" aria-hidden="true" />
                <span>{t('confirmed.whatsappConfirm')}</span>
              </a>
            </Button>
            <Button type="button" variant="secondary" onClick={handleShare}>
              <Share2 className="size-4" aria-hidden="true" />
              <span>{sharedOk ? t('confirmed.copied') : t('confirmed.shareDetails')}</span>
            </Button>
            <Button asChild variant="outline">
              <Link
                href={`/manage?code=${completedAppointment.referenceCode}&phone=${encodeURIComponent(completedAppointment.patientPhone)}`}
              >
                {t('confirmed.manageThisBooking')}
              </Link>
            </Button>
          </div>

          <div className="border-hairline mt-6 border-t pt-4 text-center">
            <Button type="button" variant="ghost" onClick={() => resetDraft()}>
              {t('confirmed.bookAnother')}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-32 sm:px-6 sm:py-12 lg:pb-16">
      <div className="mb-8 space-y-2">
        <h1 className="text-ink text-2xl font-bold sm:text-4xl">{t('pageTitle')}</h1>
        <p className="text-ink-muted text-sm sm:text-base">{t('pageSubtitle')}</p>
      </div>

      {/* Stepper */}
      <nav aria-label={t('pageTitle')} className="mb-8 overflow-x-auto pb-1">
        <ol className="flex min-w-max items-center gap-2 sm:gap-3">
          {STEP_NUMBERS.map((stepNum) => {
            const isCurrent = draft.step === stepNum;
            const isCompleted = draft.step > stepNum;
            const clickable = isCompleted;
            return (
              <li key={stepNum} className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && setDraft({ step: stepNum })}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={cn(
                    'flex min-h-[45px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm',
                    isCurrent
                      ? 'border-pine bg-pine text-white'
                      : isCompleted
                        ? 'border-pine/30 bg-pine-soft text-pine hover:bg-pine-soft/70 cursor-pointer'
                        : 'border-hairline bg-surface text-ink-muted cursor-default',
                  )}
                >
                  <span className="font-bold tabular-nums">{stepNum}</span>
                  <span>{t(`steps.${stepNum}`)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {submitError && (
        <div
          role="alert"
          className="border-danger-ink/30 bg-danger-soft text-danger-ink mb-6 flex items-center gap-2.5 rounded-[12px] border px-4 py-3 text-sm"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Main Wizard Column */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={draft.step}
              initial={{ opacity: 0, x: locale === 'ar' ? -10 : 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: locale === 'ar' ? 10 : -10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="border-hairline bg-surface rounded-[14px] border p-5 sm:p-7"
            >
              {/* STEP 1: Specialty & Visit Type */}
              {draft.step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-ink text-xl font-semibold">{t('step1Heading')}</h2>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {SPECIALTIES.map((spec) => {
                      const active = draft.specialtyId === spec.id;
                      return (
                        <button
                          key={spec.id}
                          type="button"
                          onClick={() =>
                            setDraft({
                              specialtyId: spec.id,
                              doctorIdOrFirst: 'first_available',
                              selectedSlot: null,
                            })
                          }
                          aria-pressed={active}
                          className={cn(
                            'flex min-h-24 cursor-pointer flex-col justify-between rounded-[12px] border p-4 text-start transition-colors',
                            active
                              ? 'border-pine bg-pine-soft/60 ring-pine ring-1'
                              : 'border-hairline bg-canvas hover:border-pine/40',
                          )}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="bg-pine-soft text-pine flex size-9 items-center justify-center rounded-[8px]">
                              <SpecialtyIcon iconKey={spec.iconKey} className="size-4" />
                            </span>
                            <span className="text-ink text-xs font-semibold tabular-nums">
                              {formatJod(spec.defaultFeeJod, locale)}
                            </span>
                          </div>
                          <div className="mt-3">
                            <p className="text-ink text-base font-semibold">
                              {locale === 'ar' ? spec.nameAr : spec.nameEn}
                            </p>
                            <p className="text-ink-muted mt-0.5 text-xs">
                              {locale === 'ar' ? spec.descriptionAr : spec.descriptionEn}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="border-hairline space-y-2 border-t pt-5">
                    <p className="text-ink text-sm font-medium">{t('visitTypeLabel')}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {(['initial', 'follow_up'] as const).map((vt) => {
                        const active = draft.visitType === vt;
                        return (
                          <button
                            key={vt}
                            type="button"
                            onClick={() => setDraft({ visitType: vt })}
                            aria-pressed={active}
                            className={cn(
                              'min-h-11 cursor-pointer rounded-[10px] border px-4 text-sm font-medium transition-colors',
                              active
                                ? 'border-pine bg-pine text-white'
                                : 'border-hairline bg-canvas text-ink hover:bg-subtle',
                            )}
                          >
                            {vt === 'initial' ? t('visitInitial') : t('visitFollowUp')}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Doctor Selection */}
              {draft.step === 2 && (
                <div className="space-y-4">
                  <h2 className="text-ink text-xl font-semibold">{t('step2Heading')}</h2>

                  <button
                    type="button"
                    onClick={() =>
                      setDraft({ doctorIdOrFirst: 'first_available', selectedSlot: null })
                    }
                    aria-pressed={draft.doctorIdOrFirst === 'first_available'}
                    className={cn(
                      'flex w-full cursor-pointer items-start gap-3.5 rounded-[12px] border p-4 text-start transition-colors',
                      draft.doctorIdOrFirst === 'first_available'
                        ? 'border-pine bg-pine-soft/60 ring-pine ring-1'
                        : 'border-hairline bg-canvas hover:border-pine/40',
                    )}
                  >
                    <span className="bg-pine-soft text-pine flex size-12 shrink-0 items-center justify-center rounded-full">
                      <Sparkles className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-ink text-base font-semibold">{t('firstAvailableTitle')}</p>
                      <p className="text-ink-muted mt-0.5 text-xs">{t('firstAvailableDesc')}</p>
                    </div>
                  </button>

                  <div className="grid gap-3">
                    {doctorsInSpecialty.map((doc) => {
                      const active = draft.doctorIdOrFirst === doc.id;
                      const nextSlot = findNextAvailableSlot({
                        doctors: [doc],
                        schedules: snapshot.schedules,
                        fromDate: nowAmman.date,
                        appointments: snapshot.appointments,
                        timeOff: snapshot.timeOff,
                        nowAmman,
                        maxDays: 14,
                      });
                      return (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => setDraft({ doctorIdOrFirst: doc.id, selectedSlot: null })}
                          aria-pressed={active}
                          className={cn(
                            'flex w-full cursor-pointer items-center justify-between gap-4 rounded-[12px] border p-4 text-start transition-colors',
                            active
                              ? 'border-pine bg-pine-soft/60 ring-pine ring-1'
                              : 'border-hairline bg-canvas hover:border-pine/40',
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <DoctorAvatar doctor={doc} locale={locale} size="md" />
                            <div className="min-w-0">
                              <p className="text-ink text-base font-semibold">
                                {locale === 'ar' ? doc.nameAr : doc.nameEn}
                              </p>
                              <p className="text-ink-muted text-xs">
                                {locale === 'ar' ? doc.titleAr : doc.titleEn}
                              </p>
                              <p className="text-ink-muted mt-1 text-xs">
                                {doc.languages.map((l) => tLang(l)).join(' · ')} •{' '}
                                <span className="tabular-nums">
                                  {doc.slotDurationMin} {tDoctors('minutes')}
                                </span>
                              </p>
                            </div>
                          </div>
                          <div className="shrink-0 text-end">
                            <p className="text-ink text-sm font-semibold tabular-nums">
                              {formatJod(doc.feeJod, locale)}
                            </p>
                            {nextSlot && (
                              <p className="text-pine mt-0.5 text-xs tabular-nums">
                                {formatAmmanDate(nextSlot.date, locale, 'short')}
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: Date & Slot Picker */}
              {draft.step === 3 && (
                <div className="space-y-4">
                  <h2 className="text-ink text-xl font-semibold">{t('step3Heading')}</h2>
                  <SlotCalendar
                    doctors={doctorsInSpecialty}
                    schedules={snapshot.schedules}
                    appointments={snapshot.appointments}
                    timeOff={snapshot.timeOff}
                    selectedDoctorIdOrFirst={draft.doctorIdOrFirst ?? 'first_available'}
                    selectedDate={draft.selectedDate}
                    selectedSlot={
                      draft.selectedSlot ? { ...draft.selectedSlot, period: 'morning' } : null
                    }
                    onSelectDate={(date) => setDraft({ selectedDate: date })}
                    onSelectSlot={(slot) =>
                      setDraft({
                        selectedDate: slot.date,
                        selectedSlot: {
                          date: slot.date,
                          startTime: slot.startTime,
                          endTime: slot.endTime,
                          doctorId: slot.doctorId,
                        },
                      })
                    }
                  />
                </div>
              )}

              {/* STEP 4: Patient Details */}
              {draft.step === 4 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleNext();
                  }}
                  className="space-y-5"
                  noValidate
                >
                  <h2 className="text-ink text-xl font-semibold">{t('step4Heading')}</h2>

                  <div className="space-y-1.5">
                    <Label htmlFor="patient-name">{t('fullNameLabel')}</Label>
                    <Input
                      id="patient-name"
                      autoComplete="name"
                      placeholder={t('fullNamePlaceholder')}
                      {...form.register('patientName', {
                        onChange: (e) => setDraft({ patientName: e.target.value }),
                      })}
                    />
                    {form.formState.errors.patientName && (
                      <p role="alert" className="text-danger-ink text-xs font-medium">
                        {form.formState.errors.patientName.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="patient-phone">{t('phoneLabel')}</Label>
                    <Input
                      id="patient-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                      spellCheck={false}
                      placeholder={t('phonePlaceholder')}
                      className="text-start"
                      {...form.register('patientPhone', {
                        onChange: (e) => setDraft({ patientPhone: e.target.value }),
                      })}
                    />
                    <p className="text-ink-muted text-xs">{t('phoneHint')}</p>
                    {form.formState.errors.patientPhone && (
                      <p role="alert" className="text-danger-ink text-xs font-medium">
                        {form.formState.errors.patientPhone.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-ink text-sm font-medium">{t('patientTypeLabel')}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { val: true, label: t('newPatient') },
                        { val: false, label: t('returningPatient') },
                      ].map((opt) => {
                        const active = form.watch('isNewPatient') === opt.val;
                        return (
                          <button
                            key={String(opt.val)}
                            type="button"
                            onClick={() => {
                              form.setValue('isNewPatient', opt.val);
                              setDraft({ isNewPatient: opt.val });
                            }}
                            aria-pressed={active}
                            className={cn(
                              'min-h-11 cursor-pointer rounded-[10px] border px-4 text-sm font-medium transition-colors',
                              active
                                ? 'border-pine bg-pine text-white'
                                : 'border-hairline bg-canvas text-ink hover:bg-subtle',
                            )}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="visit-reason">{t('reasonLabel')}</Label>
                    <Input
                      id="visit-reason"
                      placeholder={t('reasonPlaceholder')}
                      {...form.register('reason', {
                        onChange: (e) => setDraft({ reason: e.target.value }),
                      })}
                    />
                    {form.formState.errors.reason && (
                      <p role="alert" className="text-danger-ink text-xs font-medium">
                        {form.formState.errors.reason.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="visit-notes">{t('notesLabel')}</Label>
                    <Textarea
                      id="visit-notes"
                      placeholder={t('notesPlaceholder')}
                      {...form.register('notes', {
                        onChange: (e) => setDraft({ notes: e.target.value }),
                      })}
                    />
                  </div>
                </form>
              )}

              {/* STEP 5: Review & Confirm */}
              {draft.step === 5 && (
                <div className="space-y-5">
                  <h2 className="text-ink text-xl font-semibold">{t('step5Heading')}</h2>

                  <div className="border-amber-ink/20 bg-amber-soft text-amber-ink rounded-[10px] border px-4 py-3 text-xs font-medium sm:text-sm">
                    {t('demoWarning')}
                  </div>

                  <BookingSummaryCard draft={draft} doctors={snapshot.doctors} />

                  <dl className="border-hairline space-y-2.5 border-t pt-4 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted">{t('phoneLabel')}</dt>
                      <dd className="text-ink font-medium tabular-nums" dir="ltr">
                        {formatJordanPhoneDisplay(draft.patientPhone)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-ink-muted">{t('reasonLabel')}</dt>
                      <dd className="text-ink text-end">{draft.reason}</dd>
                    </div>
                    {draft.notes && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-ink-muted">{t('notesLabel')}</dt>
                        <dd className="text-ink-muted text-end">{draft.notes}</dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {/* Desktop Wizard Footer Actions */}
              <div className="border-hairline mt-8 hidden items-center justify-between border-t pt-5 lg:flex">
                <Button
                  type="button"
                  variant="outline"
                  disabled={draft.step === 1}
                  onClick={handleBack}
                >
                  {tCommon('back')}
                </Button>
                {draft.step < 5 ? (
                  <Button type="button" disabled={!canProceed} onClick={() => void handleNext()}>
                    {tCommon('next')}
                  </Button>
                ) : (
                  <Button type="button" onClick={handleConfirmBooking}>
                    {t('submitBooking')}
                  </Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop Persistent Side Summary */}
        <aside className="border-hairline bg-surface hidden rounded-[14px] border p-6 shadow-[0_6px_20px_-6px_rgba(20,35,30,0.08)] lg:sticky lg:top-24 lg:col-span-4 lg:block">
          <BookingSummaryCard draft={draft} doctors={snapshot.doctors} />
          <p className="border-hairline text-ink-muted mt-5 border-t pt-4 text-xs">
            {tManage('policyBody')}
          </p>
        </aside>
      </div>

      {/* Mobile Thumb-Reachable Bottom Action Bar + Bottom Sheet Summary */}
      <div className="no-print border-hairline bg-surface/95 safe-bottom fixed inset-x-0 bottom-0 z-30 border-t px-4 py-3 shadow-[0_-6px_20px_-6px_rgba(20,35,30,0.1)] backdrop-blur-sm [-webkit-backdrop-filter:blur(8px)] lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2">
          <Dialog open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
            <DialogTrigger asChild>
              <Button type="button" variant="outline" size="sm" className="gap-1.5">
                <span>{t('summaryButton')}</span>
                <ChevronDown className="size-4 rotate-180" aria-hidden="true" />
              </Button>
            </DialogTrigger>
            <DialogContent variant="bottom-sheet" closeLabel={tCommon('close')}>
              <DialogHeader>
                <DialogTitle>{t('summaryTitle')}</DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <BookingSummaryCard draft={draft} doctors={snapshot.doctors} />
              </div>
            </DialogContent>
          </Dialog>

          <div className="flex items-center gap-2">
            {draft.step > 1 && (
              <Button type="button" variant="secondary" size="sm" onClick={handleBack}>
                {tCommon('back')}
              </Button>
            )}
            {draft.step < 5 ? (
              <Button
                type="button"
                size="sm"
                disabled={!canProceed}
                onClick={() => void handleNext()}
              >
                {tCommon('next')}
              </Button>
            ) : (
              <Button type="button" size="sm" onClick={handleConfirmBooking}>
                {t('submitBooking')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
