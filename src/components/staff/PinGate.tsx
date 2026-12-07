'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { KeyRound, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export const DEMO_STAFF_PIN = '2468';

export function PinGate({ onUnlock }: { onUnlock: () => void }) {
  const t = useTranslations('staff');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === DEMO_STAFF_PIN) {
      setError(null);
      onUnlock();
    } else {
      setError(t('pinError'));
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <div className="border-hairline bg-surface rounded-[14px] border p-6 sm:p-8">
        <span className="bg-pine-soft text-pine inline-flex size-11 items-center justify-center rounded-[10px]">
          <KeyRound className="size-5" aria-hidden="true" />
        </span>

        <h1 className="text-ink mt-4 text-2xl font-bold">{t('pinGateTitle')}</h1>
        <p className="text-ink-muted mt-1.5 text-sm">{t('pinGateSubtitle')}</p>

        <div className="border-pine/25 bg-pine-soft text-pine mt-4 flex items-center gap-2 rounded-[10px] border px-3.5 py-2.5 text-xs font-semibold sm:text-sm">
          <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
          <span>{t('pinDemoNote')}</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="staff-pin-input">{t('pinLabel')}</Label>
            <Input
              id="staff-pin-input"
              type="password"
              inputMode="numeric"
              dir="ltr"
              autoComplete="off"
              maxLength={8}
              placeholder={t('pinPlaceholder')}
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError(null);
              }}
            />
            {error && (
              <p role="alert" className="text-danger-ink text-xs font-medium">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" className="w-full">
              {t('pinSubmit')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setPin(DEMO_STAFF_PIN);
                setError(null);
                onUnlock();
              }}
            >
              {t('pinAutoFill')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
