'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarClock, Check, Search, User, XCircle } from 'lucide-react';
import { useClinicStore } from '@/data/store';
import { formatAmmanDate, formatTimeDisplay } from '@/domain/amman-time';
import { formatJordanPhoneDisplay } from '@/domain/phone';
import type { Appointment } from '@/domain/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { StatusBadge } from '@/components/shared/StatusBadge';

export function PatientsPanel({
  onOpenReschedule,
  onRequestCancel,
}: {
  onOpenReschedule: (apt: Appointment) => void;
  onRequestCancel: (apt: Appointment) => void;
}) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff.patients');
  const tToday = useTranslations('staff.today');
  const snapshot = useClinicStore((s) => s.snapshot);
  const savePatientNotes = useClinicStore((s) => s.savePatientNotes);

  const [query, setQuery] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(
    snapshot.patients[0]?.id ?? null,
  );
  const [draftNotes, setDraftNotes] = useState<string>('');
  const [savedFlag, setSavedFlag] = useState(false);

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return snapshot.patients;
    return snapshot.patients.filter(
      (p) => p.fullName.toLowerCase().includes(q) || p.phone.includes(q),
    );
  }, [snapshot.patients, query]);

  const selectedPatient = useMemo(
    () => snapshot.patients.find((p) => p.id === selectedPatientId) ?? null,
    [snapshot.patients, selectedPatientId],
  );

  const patientHistory = useMemo(() => {
    if (!selectedPatient) return [];
    return snapshot.appointments
      .filter((a) => a.patientId === selectedPatient.id || a.patientPhone === selectedPatient.phone)
      .sort((a, b) => `${b.date}${b.startTime}`.localeCompare(`${a.date}${a.startTime}`));
  }, [snapshot.appointments, selectedPatient]);

  const handleSelectPatient = (patientId: string, notes: string) => {
    setSelectedPatientId(patientId);
    setDraftNotes(notes);
    setSavedFlag(false);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="border-hairline bg-surface space-y-3 rounded-[14px] border p-4 lg:col-span-5">
        <div className="relative">
          <Search
            className="text-ink-muted pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            placeholder={t('searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="ps-9"
          />
        </div>

        <ul className="divide-hairline divide-y">
          {filteredPatients.map((pat) => {
            const count = snapshot.appointments.filter(
              (a) => a.patientId === pat.id || a.patientPhone === pat.phone,
            ).length;
            const active = pat.id === selectedPatientId;
            return (
              <li key={pat.id}>
                <button
                  type="button"
                  onClick={() => handleSelectPatient(pat.id, pat.notes)}
                  className={cn(
                    'flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-start transition-colors',
                    active ? 'bg-pine-soft text-pine' : 'hover:bg-subtle',
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-ink truncate text-sm font-semibold">{pat.fullName}</p>
                    <p className="text-ink-muted text-xs tabular-nums" dir="ltr">
                      {formatJordanPhoneDisplay(pat.phone)}
                    </p>
                  </div>
                  <span className="bg-subtle text-ink-muted shrink-0 rounded-[6px] px-2 py-0.5 text-xs tabular-nums">
                    {t('visitsCount', { count })}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="border-hairline bg-surface rounded-[14px] border p-5 lg:col-span-7">
        {!selectedPatient ? (
          <div className="text-ink-muted flex flex-col items-center justify-center py-12 text-center text-sm">
            <User className="mb-2 size-8" aria-hidden="true" />
            <p>{t('selectPrompt')}</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="border-hairline border-b pb-4">
              <h2 className="text-ink text-xl font-bold">{selectedPatient.fullName}</h2>
              <p className="text-ink-muted text-sm tabular-nums" dir="ltr">
                {formatJordanPhoneDisplay(selectedPatient.phone)}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="staff-patient-notes">{t('notesLabel')}</Label>
              <Textarea
                id="staff-patient-notes"
                value={draftNotes || selectedPatient.notes}
                onChange={(e) => {
                  setDraftNotes(e.target.value);
                  setSavedFlag(false);
                }}
              />
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    savePatientNotes(selectedPatient.id, draftNotes);
                    setSavedFlag(true);
                  }}
                >
                  {savedFlag ? <Check className="size-4" /> : null}
                  <span>{savedFlag ? t('notesSaved') : t('saveNotes')}</span>
                </Button>
              </div>
            </div>

            <div>
              <h3 className="text-ink mb-3 text-sm font-semibold">{t('historyTitle')}</h3>
              <ul className="space-y-2">
                {patientHistory.map((apt) => {
                  const doc = snapshot.doctors.find((d) => d.id === apt.doctorId);
                  const canModify =
                    apt.status !== 'cancelled' &&
                    apt.status !== 'completed' &&
                    apt.status !== 'no_show';
                  return (
                    <li
                      key={apt.id}
                      className="border-hairline bg-canvas space-y-2.5 rounded-[10px] border p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-ink font-semibold">
                            {doc ? (locale === 'ar' ? doc.nameAr : doc.nameEn) : ''} •{' '}
                            <span dir="ltr">{apt.referenceCode}</span>
                          </p>
                          <p className="text-ink-muted tabular-nums">
                            {formatAmmanDate(apt.date, locale, 'medium')} •{' '}
                            {formatTimeDisplay(apt.startTime, locale)}
                          </p>
                        </div>
                        <StatusBadge status={apt.status} />
                      </div>
                      {canModify && (
                        <div className="border-hairline flex flex-wrap gap-2 border-t pt-2.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => onOpenReschedule(apt)}
                          >
                            <CalendarClock className="size-3.5" aria-hidden="true" />
                            <span>{tToday('actionReschedule')}</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => onRequestCancel(apt)}
                          >
                            <XCircle className="size-3.5" aria-hidden="true" />
                            <span>{tToday('actionCancel')}</span>
                          </Button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
