'use client';

import { useTranslations } from 'next-intl';
import type { AppointmentStatus } from '@/domain/types';
import { cn } from '@/lib/utils';

const STATUS_STYLE: Record<AppointmentStatus, string> = {
  pending: 'bg-amber-soft text-amber-ink border-[#ebd4ad]',
  confirmed: 'bg-pine-soft text-pine border-[#b9d6c8]',
  arrived: 'bg-slate-soft text-slate-ink border-[#bdd3e2]',
  in_consultation: 'bg-pine text-white border-pine',
  completed: 'bg-subtle text-ink-muted border-hairline',
  no_show: 'bg-danger-soft text-danger-ink border-[#ebc2c2]',
  cancelled: 'bg-danger-soft text-danger-ink border-[#ebc2c2]',
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const t = useTranslations('statuses');

  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center justify-center rounded-[6px] border px-2.5 py-0.5 text-center text-xs leading-snug font-medium',
        STATUS_STYLE[status],
      )}
    >
      {t(status)}
    </span>
  );
}
