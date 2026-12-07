import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Plus_Jakarta_Sans, IBM_Plex_Sans_Arabic } from 'next/font/google';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { DemoBanner } from '@/components/layout/DemoBanner';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MotionProvider } from '@/components/providers/MotionProvider';
import { StoreHydrator } from '@/components/shared/StoreHydrator';
import '../globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-latin',
  display: 'swap',
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#faf9f6',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale;
  const t = await getTranslations({ locale: resolvedLocale, namespace: 'meta' });

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://almawred-clinic.pages.dev';

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: t('siteTitle'),
      template: `%s | ${t('clinicName')}`,
    },
    description: t('siteDescription'),
    formatDetection: {
      telephone: false,
    },
    alternates: {
      canonical: `/${resolvedLocale}/`,
      languages: {
        ar: '/ar/',
        en: '/en/',
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const tNav = await getTranslations({ locale, namespace: 'nav' });
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${plusJakartaSans.variable} ${ibmPlexSansArabic.variable}`}
    >
      <body className="bg-canvas text-ink flex min-h-svh flex-col antialiased">
        <a
          href="#main-content"
          className="bg-pine fixed start-4 top-2 z-50 inline-flex min-h-11 min-w-11 -translate-y-32 items-center rounded-[10px] px-4 text-sm font-medium text-white shadow-md transition-transform focus:translate-y-0"
        >
          {tNav('skipToContent')}
        </a>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <MotionProvider>
            <StoreHydrator />
            <DemoBanner />
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
          </MotionProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
