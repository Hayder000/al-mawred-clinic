import { getTranslations, setRequestLocale } from 'next-intl/server';
import { CalendarPlus, Clock } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('home');

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      <div className="max-w-3xl space-y-6">
        <p className="border-hairline bg-surface text-ink-muted inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium sm:text-sm">
          {t('heroEyebrow')}
        </p>
        <h1 className="text-ink text-3xl font-bold tracking-tight text-balance sm:text-5xl">
          {t('heroTitle')}
        </h1>
        <p className="text-ink-muted max-w-2xl text-base text-pretty sm:text-lg">
          {t('heroSubtitle')}
        </p>
        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <Button asChild size="lg">
            <Link href="/book">
              <CalendarPlus className="size-4" aria-hidden="true" />
              <span>{t('heroPrimaryCta')}</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/manage">{t('heroSecondaryCta')}</Link>
          </Button>
        </div>
        <p className="text-ink-muted flex items-center gap-2 pt-2 text-xs sm:text-sm">
          <Clock className="text-pine size-4 shrink-0" aria-hidden="true" />
          <span>{t('hoursQuick')}</span>
        </p>
      </div>
    </section>
  );
}
