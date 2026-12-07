'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarClock, Check, Inbox, MessageCircle, XCircle } from 'lucide-react';
import { SPECIALTIES } from '@/data/seed';
import { useClinicStore } from '@/data/store';
import { formatAmmanDate, formatTimeDisplay } from '@/domain/amman-time';
import { formatJordanPhoneDisplay } from '@/domain/phone';
import type { Appointment, AvailableSlot } from '@/domain/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SlotCalendar } from '@/components/booking/SlotCalendar';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function RequestsInbox({ onOpenWhatsApp }: { onOpenWhatsApp: (apt: Appointment) => void }) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff.inbox');
  const tCommon = useTranslations('common');

  const snapshot = useClinicStore((s) => s.snapshot);
  const approveRequest = useClinicStore((s) => s.approveRequest);
  const declineRequest = useClinicStore((s) => s.declineRequest);
  const proposeNewSlot = useClinicStore((s) => s.proposeNewSlot);

  const [declineTarget, setDeclineTarget] = useState<Appointment | null>(null);
  const [declineReason, setDeclineReason] = useState('');

  const [proposeTarget, setProposeTarget] = useState<Appointment | null>(null);
  const [proposeDate, setProposeDate] = useState<string | null>(null);
  const [proposeSlot, setProposeSlot] = useState<AvailableSlot | null>(null);

  const pendingAppointments = useMemo(
    () =>
      snapshot.appointments
        .filter((a) => a.status === 'pending')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [snapshot.appointments],
  );

  const proposeDoctor = proposeTarget
    ? (snapshot.doctors.find((d) => d.id === proposeTarget.doctorId) ?? null)
    : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-ink text-lg font-semibold">{t('title')}</h2>
        <span className="bg-amber-soft text-amber-ink rounded-full px-3 py-1 text-xs font-semibold tabular-nums">
          {pendingAppointments.length}
        </span>
      </div>

      {pendingAppointments.length === 0 ? (
        <div className="border-hairline bg-surface rounded-[14px] border p-8 text-center">
          <Inbox className="text-ink-muted mx-auto size-8" aria-hidden="true" />
          <p className="text-ink-muted mt-3 text-sm">{t('empty')}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {pendingAppointments.map((apt) => {
            const doc = snapshot.doctors.find((d) => d.id === apt.doctorId);
            const spec = SPECIALTIES.find((s) => s.id === apt.specialtyId);
            return (
              <li key={apt.id} className="border-hairline bg-surface rounded-[14px] border p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-pine text-xs font-bold tabular-nums" dir="ltr">
                        {apt.referenceCode}
                      </span>
                      <StatusBadge status={apt.status} />
                    </div>
                    <h3 className="text-ink text-base font-semibold">{apt.patientName}</h3>
                    <p className="text-ink-muted text-xs">
                      <bdi dir="ltr" className="tabular-nums">
                        {formatJordanPhoneDisplay(apt.patientPhone)}
                      </bdi>{' '}
                      • {doc ? (locale === 'ar' ? doc.nameAr : doc.nameEn) : ''} (
                      {spec ? (locale === 'ar' ? spec.nameAr : spec.nameEn) : ''})
                    </p>
                  </div>

                  <div className="text-end">
                    <p className="text-ink text-sm font-semibold tabular-nums">
                      {formatAmmanDate(apt.date, locale, 'medium')}
                    </p>
                    <p className="text-pine text-sm font-semibold tabular-nums">
                      {formatTimeDisplay(apt.startTime, locale)}
                    </p>
                  </div>
                </div>

                <p className="bg-subtle text-ink-muted mt-3 rounded-[10px] px-3.5 py-2 text-xs">
                  {apt.reason}
                  {apt.notes ? ` — ${apt.notes}` : ''}
                </p>

                {apt.proposedSlot && (
                  <p className="text-pine mt-2 text-xs font-medium">
                    {t('proposedAlready', {
                      date: formatAmmanDate(apt.proposedSlot.date, locale, 'short'),
                      time: formatTimeDisplay(apt.proposedSlot.startTime, locale),
                    })}
                  </p>
                )}

                <div className="border-hairline mt-4 flex flex-wrap items-center gap-2 border-t pt-4">
                  <Button type="button" size="sm" onClick={() => approveRequest(apt.id)}>
                    <Check className="size-4" aria-hidden="true" />
                    <span>{t('approve')}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setProposeTarget(apt);
                      setProposeDate(apt.date);
                      setProposeSlot(null);
                    }}
                  >
                    <CalendarClock className="size-4" aria-hidden="true" />
                    <span>{t('proposeTime')}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setDeclineTarget(apt);
                      setDeclineReason('');
                    }}
                  >
                    <XCircle className="size-4" aria-hidden="true" />
                    <span>{t('decline')}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onOpenWhatsApp(apt)}
                  >
                    <MessageCircle className="text-pine size-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Decline Dialog */}
      <Dialog open={Boolean(declineTarget)} onOpenChange={(o) => !o && setDeclineTarget(null)}>
        <DialogContent closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('declineDialogTitle')}</DialogTitle>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <Input
              placeholder={t('declinePlaceholder')}
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeclineTarget(null)}>
                {tCommon('cancel')}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (declineTarget) {
                    declineRequest(declineTarget.id, declineReason || t('declinePlaceholder'));
                    setDeclineTarget(null);
                  }
                }}
              >
                {t('declineConfirm')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Propose Time Dialog */}
      <Dialog open={Boolean(proposeTarget)} onOpenChange={(o) => !o && setProposeTarget(null)}>
        <DialogContent className="max-w-2xl" closeLabel={tCommon('close')}>
          <DialogHeader>
            <DialogTitle>{t('proposeDialogTitle')}</DialogTitle>
          </DialogHeader>
          {proposeTarget && proposeDoctor && (
            <div className="mt-4 space-y-4">
              <SlotCalendar
                doctors={[proposeDoctor]}
                schedules={snapshot.schedules}
                appointments={snapshot.appointments}
                timeOff={snapshot.timeOff}
                selectedDoctorIdOrFirst={proposeDoctor.id}
                selectedDate={proposeDate ?? proposeTarget.date}
                selectedSlot={proposeSlot}
                ignoreAppointmentId={proposeTarget.id}
                onSelectDate={(d) => setProposeDate(d)}
                onSelectSlot={(s) => setProposeSlot(s)}
              />
              <div className="border-hairline flex justify-end gap-2 border-t pt-4">
                <Button type="button" variant="outline" onClick={() => setProposeTarget(null)}>
                  {tCommon('cancel')}
                </Button>
                <Button
                  type="button"
                  disabled={!proposeSlot}
                  onClick={() => {
                    if (proposeTarget && proposeSlot) {
                      proposeNewSlot(
                        proposeTarget.id,
                        proposeSlot.date,
                        proposeSlot.startTime,
                        proposeSlot.endTime,
                      );
                      setProposeTarget(null);
                    }
                  }}
                >
                  {t('proposeConfirm')}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
