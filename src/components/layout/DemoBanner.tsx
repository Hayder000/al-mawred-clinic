'use client';

import { useTranslations } from 'next-intl';
import { Info } from 'lucide-react';

export function DemoBanner() {
  const t = useTranslations('demo');

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print border-hairline bg-subtle text-ink-muted border-b"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-xs sm:text-sm">
        <Info className="text-pine size-4 shrink-0" aria-hidden="true" />
        <p className="text-ink font-medium">{t('banner')}</p>
      </div>
    </div>
  );
}
