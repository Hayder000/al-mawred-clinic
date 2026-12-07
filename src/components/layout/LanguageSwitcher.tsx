'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Globe } from 'lucide-react';
import { usePathname, useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale = locale === 'ar' ? 'en' : 'ar';

  function handleSwitch() {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleSwitch}
      aria-label={t('switchLanguageLabel')}
      className="gap-1.5 font-medium"
    >
      <Globe className="text-pine size-4" aria-hidden="true" />
      <span>{t('switchLanguage')}</span>
    </Button>
  );
}
