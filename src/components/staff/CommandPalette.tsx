'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Calendar, Globe, Plus, Printer, RotateCcw, Search, Sparkles } from 'lucide-react';
import { formatAmmanDate, formatTimeDisplay } from '@/domain/amman-time';
import type { Appointment, Doctor } from '@/domain/types';
import { usePathname, useRouter } from '@/i18n/routing';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export type StaffTab = 'today' | 'inbox' | 'calendar' | 'patients' | 'schedules';

export function CommandPalette({
  open,
  onOpenChange,
  appointments,
  doctors,
  onSelectTab,
  onOpenWalkIn,
  onSimulateIncoming,
  onPrint,
  onOpenReset,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
  appointments: Appointment[];
  doctors: Doctor[];
  onSelectTab: (tab: StaffTab) => void;
  onOpenWalkIn: () => void;
  onSimulateIncoming: () => void;
  onPrint: () => void;
  onOpenReset: () => void;
}) {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');

  const actions = useMemo(
    () => [
      {
        id: 'tab-today',
        label: t('tabs.today'),
        icon: Calendar,
        run: () => onSelectTab('today'),
      },
      {
        id: 'tab-inbox',
        label: t('tabs.inbox'),
        icon: Sparkles,
        run: () => onSelectTab('inbox'),
      },
      {
        id: 'tab-calendar',
        label: t('tabs.calendar'),
        icon: Calendar,
        run: () => onSelectTab('calendar'),
      },
      {
        id: 'tab-patients',
        label: t('tabs.patients'),
        icon: Search,
        run: () => onSelectTab('patients'),
      },
      {
        id: 'tab-schedules',
        label: t('tabs.schedules'),
        icon: Calendar,
        run: () => onSelectTab('schedules'),
      },
      {
        id: 'walk-in',
        label: t('newWalkIn'),
        icon: Plus,
        run: onOpenWalkIn,
      },
      {
        id: 'simulate',
        label: t('simulateBooking'),
        icon: Sparkles,
        run: onSimulateIncoming,
      },
      {
        id: 'print',
        label: t('printDaySheet'),
        icon: Printer,
        run: onPrint,
      },
      {
        id: 'lang',
        label: tNav('switchLanguage'),
        icon: Globe,
        run: () => router.replace(pathname, { locale: locale === 'ar' ? 'en' : 'ar' }),
      },
      {
        id: 'reset',
        label: t('resetDemoButton'),
        icon: RotateCcw,
        run: onOpenReset,
      },
    ],
    [
      t,
      tNav,
      onSelectTab,
      onOpenWalkIn,
      onSimulateIncoming,
      onPrint,
      onOpenReset,
      router,
      pathname,
      locale,
    ],
  );

  const normalized = query.trim().toLowerCase();

  const matchingActions = useMemo(() => {
    if (!normalized) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(normalized));
  }, [actions, normalized]);

  const matchingAppointments = useMemo(() => {
    if (!normalized) return appointments.slice(0, 4);
    return appointments
      .filter(
        (a) =>
          a.patientName.toLowerCase().includes(normalized) ||
          a.referenceCode.toLowerCase().includes(normalized) ||
          a.patientPhone.includes(normalized),
      )
      .slice(0, 6);
  }, [appointments, normalized]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-4 sm:p-5" closeLabel={tCommon('close')}>
        <DialogHeader>
          <DialogTitle>{t('commandPaletteButton')}</DialogTitle>
        </DialogHeader>

        <div className="mt-3 space-y-4">
          <Input
            autoFocus
            placeholder={t('commandPalette.placeholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <div className="max-h-72 space-y-4 overflow-y-auto">
            {matchingActions.length > 0 && (
              <div>
                <p className="text-ink-muted mb-1.5 text-xs font-semibold">
                  {t('commandPalette.groupActions')}
                </p>
                <div className="space-y-1">
                  {matchingActions.map((act) => {
                    const Icon = act.icon;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          act.run();
                          onOpenChange(false);
                          setQuery('');
                        }}
                        className="text-ink hover:bg-subtle flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-3 text-start text-sm font-medium transition-colors"
                      >
                        <Icon className="text-pine size-4" aria-hidden="true" />
                        <span>{act.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {matchingAppointments.length > 0 && (
              <div>
                <p className="text-ink-muted mb-1.5 text-xs font-semibold">
                  {t('commandPalette.groupAppointments')}
                </p>
                <div className="space-y-1">
                  {matchingAppointments.map((apt) => {
                    const doc = doctors.find((d) => d.id === apt.doctorId);
                    return (
                      <button
                        key={apt.id}
                        type="button"
                        onClick={() => {
                          onSelectTab(apt.status === 'pending' ? 'inbox' : 'calendar');
                          onOpenChange(false);
                          setQuery('');
                        }}
                        className="hover:bg-subtle flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-start text-xs transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-ink truncate font-semibold">
                            {apt.patientName} ({apt.referenceCode})
                          </p>
                          <p className="text-ink-muted truncate">
                            {doc ? (locale === 'ar' ? doc.nameAr : doc.nameEn) : ''}
                          </p>
                        </div>
                        <span className="text-pine shrink-0 tabular-nums">
                          {formatAmmanDate(apt.date, locale, 'short')} •{' '}
                          {formatTimeDisplay(apt.startTime, locale)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {matchingActions.length === 0 && matchingAppointments.length === 0 && (
              <p className="text-ink-muted py-4 text-center text-sm">{t('commandPalette.empty')}</p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
