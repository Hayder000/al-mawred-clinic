'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { CalendarOff, Check, Plus, Trash2 } from 'lucide-react';
import { useClinicStore } from '@/data/store';
import { formatAmmanDate, getAmmanNowParts } from '@/domain/amman-time';
import type { DayOfWeek, WeekdayHours } from '@/domain/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const WEEKDAYS: DayOfWeek[] = [0, 1, 2, 3, 4, 5, 6];

export function SchedulesPanel() {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff.schedules');
  const tDoctors = useTranslations('doctors');
  const snapshot = useClinicStore((s) => s.snapshot);
  const saveSchedule = useClinicStore((s) => s.saveSchedule);
  const addTimeOff = useClinicStore((s) => s.addTimeOff);
  const removeTimeOff = useClinicStore((s) => s.removeTimeOff);

  const [selectedDoctorId, setSelectedDoctorId] = useState(snapshot.doctors[0]?.id ?? 'doc-tareq');
  const activeDoctor =
    snapshot.doctors.find((d) => d.id === selectedDoctorId) ?? snapshot.doctors[0]!;
  const activeSchedule =
    snapshot.schedules.find((s) => s.doctorId === activeDoctor.id) ?? snapshot.schedules[0]!;

  const [hoursDraft, setHoursDraft] = useState<Record<DayOfWeek, WeekdayHours>>(
    activeSchedule.weeklyHours,
  );
  const [slotDuration, setSlotDuration] = useState<20 | 30 | 45>(activeDoctor.slotDurationMin);
  const [savedMsg, setSavedMsg] = useState(false);

  const [offDate, setOffDate] = useState(getAmmanNowParts().date);
  const [offReason, setOffReason] = useState('');

  const handleSwitchDoctor = (docId: string) => {
    setSelectedDoctorId(docId);
    const doc = snapshot.doctors.find((d) => d.id === docId);
    const sched = snapshot.schedules.find((s) => s.doctorId === docId);
    if (doc && sched) {
      setHoursDraft(sched.weeklyHours);
      setSlotDuration(doc.slotDurationMin);
    }
    setSavedMsg(false);
  };

  const doctorTimeOff = snapshot.timeOff.filter((b) => b.doctorId === activeDoctor.id);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="border-hairline bg-surface space-y-5 rounded-[14px] border p-5 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="sched-doctor">{t('selectDoctor')}</Label>
            <select
              id="sched-doctor"
              value={activeDoctor.id}
              onChange={(e) => handleSwitchDoctor(e.target.value)}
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
            <Label htmlFor="sched-duration">{t('slotDurationLabel')}</Label>
            <select
              id="sched-duration"
              value={slotDuration}
              onChange={(e) => setSlotDuration(Number(e.target.value) as 20 | 30 | 45)}
              className="border-hairline bg-surface text-ink min-h-11 w-full rounded-[10px] border px-3 text-sm"
            >
              {[20, 30, 45].map((min) => (
                <option key={min} value={min}>
                  {min} {tDoctors('minutes')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="border-hairline space-y-2 border-t pt-4">
          <h3 className="text-ink text-sm font-semibold">{t('workingDaysTitle')}</h3>
          <div className="space-y-2">
            {WEEKDAYS.map((dow) => {
              const row = hoursDraft[dow];
              return (
                <div
                  key={dow}
                  className="border-hairline bg-canvas flex flex-wrap items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-sm"
                >
                  <label className="text-ink flex min-h-11 cursor-pointer items-center gap-2.5 font-medium">
                    <input
                      type="checkbox"
                      checked={row.enabled}
                      onChange={(e) =>
                        setHoursDraft((prev) => ({
                          ...prev,
                          [dow]: { ...prev[dow], enabled: e.target.checked },
                        }))
                      }
                      className="accent-pine size-4"
                    />
                    <span>{tDoctors(`weekdays.${dow}`)}</span>
                  </label>

                  {row.enabled ? (
                    <div className="flex flex-wrap items-center gap-2" dir="ltr">
                      <Input
                        type="time"
                        aria-label={`${tDoctors(`weekdays.${dow}`)} start`}
                        value={row.start}
                        onChange={(e) =>
                          setHoursDraft((prev) => ({
                            ...prev,
                            [dow]: { ...prev[dow], start: e.target.value },
                          }))
                        }
                        className="w-[172px] shrink-0 px-2.5 tabular-nums"
                      />
                      <span className="text-ink-muted">–</span>
                      <Input
                        type="time"
                        aria-label={`${tDoctors(`weekdays.${dow}`)} end`}
                        value={row.end}
                        onChange={(e) =>
                          setHoursDraft((prev) => ({
                            ...prev,
                            [dow]: { ...prev[dow], end: e.target.value },
                          }))
                        }
                        className="w-[172px] shrink-0 px-2.5 tabular-nums"
                      />
                    </div>
                  ) : (
                    <span className="text-ink-muted text-xs">{tDoctors('dayClosed')}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="border-hairline flex items-center gap-3 border-t pt-4">
          <Button
            type="button"
            onClick={() => {
              saveSchedule(activeDoctor.id, hoursDraft, slotDuration);
              setSavedMsg(true);
            }}
          >
            {savedMsg ? <Check className="size-4" /> : null}
            <span>{savedMsg ? t('scheduleSaved') : t('saveSchedule')}</span>
          </Button>
        </div>
      </section>

      <section className="border-hairline bg-surface space-y-4 rounded-[14px] border p-5 lg:col-span-5">
        <h3 className="text-ink flex items-center gap-2 text-base font-semibold">
          <CalendarOff className="text-pine size-4" aria-hidden="true" />
          <span>{t('timeOffTitle')}</span>
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!offDate) return;
            addTimeOff({
              doctorId: activeDoctor.id,
              date: offDate,
              startTime: '00:00',
              endTime: '23:59',
              isFullDay: true,
              reasonAr: offReason || 'إجازة',
              reasonEn: offReason || 'Time off',
            });
            setOffReason('');
          }}
          className="border-hairline bg-subtle space-y-3 rounded-[12px] border p-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="off-date">{t('timeOffDate')}</Label>
            <Input
              id="off-date"
              type="date"
              dir="ltr"
              value={offDate}
              onChange={(e) => setOffDate(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="off-reason">{t('timeOffReason')}</Label>
            <Input
              id="off-reason"
              placeholder={t('timeOffReasonPlaceholder')}
              value={offReason}
              onChange={(e) => setOffReason(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" className="w-full">
            <Plus className="size-4" aria-hidden="true" />
            <span>{t('addTimeOff')}</span>
          </Button>
        </form>

        {doctorTimeOff.length === 0 ? (
          <p className="text-ink-muted text-sm">{t('noTimeOff')}</p>
        ) : (
          <ul className="space-y-2">
            {doctorTimeOff.map((block) => (
              <li
                key={block.id}
                className="border-hairline bg-canvas flex items-center justify-between gap-3 rounded-[10px] border p-3 text-xs"
              >
                <div>
                  <p className="text-ink font-semibold tabular-nums">
                    {formatAmmanDate(block.date, locale, 'medium')}
                  </p>
                  <p className="text-ink-muted">
                    {locale === 'ar' ? block.reasonAr : block.reasonEn}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={locale === 'ar' ? 'حذف الإجازة' : 'Remove time off'}
                  onClick={() => removeTimeOff(block.id)}
                >
                  <Trash2 className="text-danger-ink size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
