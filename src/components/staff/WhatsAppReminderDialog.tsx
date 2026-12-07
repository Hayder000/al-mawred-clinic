'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Check, Copy, MessageCircle } from 'lucide-react';
import type { Appointment, Doctor } from '@/domain/types';
import {
  buildStaffWhatsAppTemplate,
  buildWhatsAppUrl,
  type StaffReminderTemplate,
} from '@/domain/whatsapp';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function WhatsAppReminderDialog({
  appointment,
  doctor,
  open,
  onOpenChange,
}: {
  appointment: Appointment | null;
  doctor: Doctor | null;
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const defaultLocale = useLocale() as 'ar' | 'en';
  const t = useTranslations('staff.whatsappModal');
  const tCommon = useTranslations('common');

  const [template, setTemplate] = useState<StaffReminderTemplate>('confirm');
  const [msgLang, setMsgLang] = useState<'ar' | 'en'>(defaultLocale);
  const [copied, setCopied] = useState(false);

  if (!appointment || !doctor) return null;

  const message = buildStaffWhatsAppTemplate(template, appointment, doctor, msgLang);
  const waUrl = buildWhatsAppUrl(appointment.patientPhone, message);

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" closeLabel={tCommon('close')}>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'confirm', label: t('templateConfirm') },
                { key: 'reminder_24h', label: t('templateReminder') },
                { key: 'propose_time', label: t('templatePropose') },
              ] as const
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTemplate(item.key)}
                className={cn(
                  'min-h-11 cursor-pointer rounded-[10px] border px-3 text-xs font-medium transition-colors',
                  template === item.key
                    ? 'border-pine bg-pine text-white'
                    : 'border-hairline bg-canvas text-ink hover:bg-subtle',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-ink-muted text-xs font-medium">{t('messageLangLabel')}</span>
            <div className="flex gap-1.5">
              {(['ar', 'en'] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setMsgLang(lang)}
                  className={cn(
                    'min-h-11 min-w-14 cursor-pointer rounded-[8px] border px-3 text-xs font-medium',
                    msgLang === lang
                      ? 'border-pine bg-pine-soft text-pine'
                      : 'border-hairline bg-surface text-ink-muted',
                  )}
                >
                  {lang === 'ar' ? 'العربية' : 'English'}
                </button>
              ))}
            </div>
          </div>

          <div
            dir={msgLang === 'ar' ? 'rtl' : 'ltr'}
            className="border-hairline bg-subtle text-ink rounded-[10px] border p-4 text-sm leading-relaxed"
          >
            {message}
          </div>

          <div className="border-hairline flex flex-wrap justify-end gap-2 border-t pt-4">
            <Button type="button" variant="outline" onClick={handleCopy}>
              {copied ? <Check className="text-pine size-4" /> : <Copy className="size-4" />}
              <span>{t('copyMessage')}</span>
            </Button>
            <Button asChild>
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" aria-hidden="true" />
                <span>{t('openWhatsapp')}</span>
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
