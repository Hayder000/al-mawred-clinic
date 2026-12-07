'use client';

import { useTranslations } from 'next-intl';
import { Phone, MessageCircle, MapPin, Clock } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { ClinicLogo } from '@/components/shared/ClinicLogo';

export function Footer() {
  const tFooter = useTranslations('footer');
  const tMeta = useTranslations('meta');
  const tNav = useTranslations('nav');

  return (
    <footer className="no-print border-hairline bg-subtle text-ink border-t">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <ClinicLogo className="size-9" />
              <h2 className="text-ink text-base font-semibold">{tMeta('clinicName')}</h2>
            </div>
            <p className="text-ink-muted text-sm">{tMeta('clinicTagline')}</p>
            <div className="text-ink-muted flex items-start gap-2 pt-1 text-sm">
              <MapPin className="text-pine mt-1 size-4 shrink-0" aria-hidden="true" />
              <span>{tFooter('address')}</span>
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <h2 className="text-ink flex items-center gap-2 text-base font-semibold">
              <Clock className="text-pine size-4" aria-hidden="true" />
              <span>{tFooter('hoursLabel')}</span>
            </h2>
            <ul className="text-ink-muted space-y-1.5">
              <li>{tFooter('hoursWeekday')}</li>
              <li>{tFooter('hoursSaturday')}</li>
              <li>{tFooter('hoursFriday')}</li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <h2 className="text-ink text-base font-semibold">{tFooter('contactLabel')}</h2>
            <div className="flex flex-col items-start gap-1">
              <a
                href="https://wa.me/962790000100"
                target="_blank"
                rel="noopener noreferrer"
                className="text-pine inline-flex min-h-[45px] items-center gap-2 rounded-[10px] px-2 underline-offset-4 hover:underline"
              >
                <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>{tFooter('whatsappLabel')}</span>
                <bdi dir="ltr" className="text-ink-muted text-xs tabular-nums">
                  +962 7 9000 0100
                </bdi>
              </a>
              <a
                href="tel:+96265000000"
                className="text-ink-muted hover:text-ink inline-flex min-h-[45px] items-center gap-2 rounded-[10px] px-2"
              >
                <Phone className="text-pine size-4 shrink-0" aria-hidden="true" />
                <span>{tFooter('phoneLabel')}:</span>
                <bdi dir="ltr" className="tabular-nums">
                  +962 6 500 0000
                </bdi>
              </a>
            </div>
          </div>
        </div>

        <div className="border-hairline text-ink-muted mt-10 flex flex-col gap-4 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>{tFooter('demoDisclaimer')}</p>
            <p className="text-ink font-medium">{tFooter('credit')}</p>
          </div>
          <nav aria-label={tNav('menu')} className="flex flex-wrap items-center gap-1">
            <Link
              href="/book"
              className="text-ink-muted hover:text-ink inline-flex min-h-[45px] items-center rounded-[10px] px-3"
            >
              {tNav('book')}
            </Link>
            <Link
              href="/manage"
              className="text-ink-muted hover:text-ink inline-flex min-h-[45px] items-center rounded-[10px] px-3"
            >
              {tNav('manage')}
            </Link>
            <Link
              href="/staff"
              className="text-ink-muted hover:text-ink inline-flex min-h-[45px] items-center rounded-[10px] px-3"
            >
              {tNav('staff')}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
