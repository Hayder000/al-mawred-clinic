'use client';

import { useMemo } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import {
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { Link } from '@/i18n/routing';
import { SPECIALTIES } from '@/data/seed';
import { useClinicStore } from '@/data/store';
import {
  formatAmmanDate,
  formatJod,
  formatTimeDisplay,
  getAmmanNowParts,
} from '@/domain/amman-time';
import { findNextAvailableSlot } from '@/domain/scheduling';
import { CLINIC_WHATSAPP_NUMBER, buildWhatsAppUrl } from '@/domain/whatsapp';
import { Button } from '@/components/ui/button';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { DoctorAvatar } from '@/components/shared/DoctorAvatar';
import { SpecialtyIcon } from '@/components/shared/SpecialtyIcon';
import { ShmeisaniMap } from '@/components/shared/ShmeisaniMap';

export function HomeClientSections() {
  const locale = useLocale() as 'ar' | 'en';
  const t = useTranslations('home');
  const tFooter = useTranslations('footer');
  const tLang = useTranslations('languages');
  const tDoctors = useTranslations('doctors');
  const snapshot = useClinicStore((s) => s.snapshot);

  const isRtl = locale === 'ar';
  const DirectionalChevron = isRtl ? ChevronLeft : ChevronRight;

  const nowAmman = useMemo(() => getAmmanNowParts(), []);

  const specialtyAvailability = useMemo(() => {
    return SPECIALTIES.map((spec) => {
      const docs = snapshot.doctors.filter((d) => d.specialtyId === spec.id);
      const next = findNextAvailableSlot({
        doctors: docs,
        schedules: snapshot.schedules,
        fromDate: nowAmman.date,
        appointments: snapshot.appointments,
        timeOff: snapshot.timeOff,
        nowAmman,
        maxDays: 14,
      });
      return { specialty: spec, nextSlot: next };
    });
  }, [snapshot, nowAmman]);

  const doctorAvailability = useMemo(() => {
    return snapshot.doctors.map((doc) => {
      const next = findNextAvailableSlot({
        doctors: [doc],
        schedules: snapshot.schedules,
        fromDate: nowAmman.date,
        appointments: snapshot.appointments,
        timeOff: snapshot.timeOff,
        nowAmman,
        maxDays: 14,
      });
      const specialty = SPECIALTIES.find((s) => s.id === doc.specialtyId);
      return { doctor: doc, specialty, nextSlot: next };
    });
  }, [snapshot, nowAmman]);

  const whatsappGeneralUrl = buildWhatsAppUrl(
    CLINIC_WHATSAPP_NUMBER,
    locale === 'ar'
      ? 'مرحباً عيادات المورد التخصصية، لدي استفسار بخصوص المواعيد.'
      : 'Hello Al-Mawred Specialty Clinics, I have an appointment inquiry.',
  );

  const faqs = [
    { id: 'q1', q: t('faq1Q'), a: t('faq1A') },
    { id: 'q2', q: t('faq2Q'), a: t('faq2A') },
    { id: 'q3', q: t('faq3Q'), a: t('faq3A') },
    { id: 'q4', q: t('faq4Q'), a: t('faq4A') },
    { id: 'q5', q: t('faq5Q'), a: t('faq5A') },
  ];

  return (
    <div className="divide-hairline divide-y">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 space-y-6 lg:col-span-7">
            <p className="border-hairline bg-surface text-ink-muted inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium sm:text-sm">
              <MapPin className="text-pine size-3.5 shrink-0" aria-hidden="true" />
              <span>{t('heroEyebrow')}</span>
            </p>
            <h1 className="text-ink text-3xl font-bold tracking-tight text-balance sm:text-5xl sm:leading-[1.15]">
              {t('heroTitle')}
            </h1>
            <p className="text-ink-muted max-w-2xl text-base text-pretty sm:text-lg">
              {t('heroSubtitle')}
            </p>
            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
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
            <p className="text-ink-muted flex items-center gap-2 text-xs sm:text-sm">
              <Clock className="text-pine size-4 shrink-0" aria-hidden="true" />
              <span>{t('hoursQuick')}</span>
            </p>
          </div>

          <div className="min-w-0 space-y-5 lg:col-span-5">
            <div className="border-hairline bg-surface overflow-hidden rounded-[14px] border shadow-[0_6px_20px_-6px_rgba(20,35,30,0.08)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/clinic-hero.webp"
                alt={t('heroImageAlt')}
                width={1200}
                height={800}
                fetchPriority="high"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <aside
              aria-label={t('liveAvailabilityTitle')}
              className="border-hairline bg-surface rounded-[14px] border p-5 shadow-[0_6px_20px_-6px_rgba(20,35,30,0.08)] sm:p-6"
            >
              <div className="border-hairline mb-4 border-b pb-4">
                <h2 className="text-ink text-base font-semibold">{t('liveAvailabilityTitle')}</h2>
                <p className="text-ink-muted mt-1 text-xs">{t('liveAvailabilitySubtitle')}</p>
              </div>
              <ul className="space-y-2.5">
                {specialtyAvailability.map(({ specialty, nextSlot }) => (
                  <li key={specialty.id}>
                    <Link
                      href={`/book?specialty=${specialty.id}`}
                      className="border-hairline bg-canvas hover:border-pine/40 hover:bg-pine-soft/40 flex min-h-14 flex-col justify-between gap-2 rounded-[10px] border px-3.5 py-2.5 transition-colors sm:flex-row sm:items-center sm:gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="bg-pine-soft text-pine flex size-9 shrink-0 items-center justify-center rounded-[8px]">
                          <SpecialtyIcon iconKey={specialty.iconKey} className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-ink text-sm font-semibold">
                            {locale === 'ar' ? specialty.nameAr : specialty.nameEn}
                          </p>
                          <p className="text-ink-muted text-xs tabular-nums">
                            {formatJod(specialty.defaultFeeJod, locale)} •{' '}
                            {specialty.defaultDurationMin} {t('minutesShort')}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 ps-12 sm:ps-0 sm:text-end">
                        <p className="text-ink-muted text-[11px] font-medium">
                          {t('nextSlotLabel')}
                        </p>
                        {nextSlot ? (
                          <p className="text-pine text-xs font-semibold tabular-nums">
                            {formatAmmanDate(nextSlot.date, locale, 'short')} •{' '}
                            {formatTimeDisplay(nextSlot.startTime, locale)}
                          </p>
                        ) : (
                          <p className="text-ink-muted text-xs">{t('noNearSlots')}</p>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* Specialties */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 max-w-2xl space-y-2">
          <h2 className="text-ink text-2xl font-bold sm:text-3xl">{t('specialtiesTitle')}</h2>
          <p className="text-ink-muted text-sm sm:text-base">{t('specialtiesSubtitle')}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {SPECIALTIES.map((spec) => (
            <div
              key={spec.id}
              className="border-hairline bg-surface hover:border-pine/35 flex flex-col justify-between rounded-[14px] border p-6 transition-[border-color,box-shadow,transform] duration-200 hover:shadow-[0_6px_20px_-8px_rgba(20,35,30,0.1)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="bg-pine-soft text-pine flex size-10 items-center justify-center rounded-[10px]">
                    <SpecialtyIcon iconKey={spec.iconKey} className="size-5" />
                  </span>
                  <span className="bg-subtle text-ink rounded-[6px] px-2.5 py-1 text-xs font-medium tabular-nums">
                    {formatJod(spec.defaultFeeJod, locale)}
                  </span>
                </div>
                <h3 className="text-ink text-lg font-semibold">
                  {locale === 'ar' ? spec.nameAr : spec.nameEn}
                </h3>
                <p className="text-ink-muted text-sm leading-relaxed">
                  {locale === 'ar' ? spec.descriptionAr : spec.descriptionEn}
                </p>
              </div>
              <div className="border-hairline mt-5 border-t pt-4">
                <Link
                  href={`/book?specialty=${spec.id}`}
                  className="text-pine inline-flex min-h-[45px] items-center gap-1.5 text-sm font-semibold hover:underline"
                >
                  <span>{t('bookSpecialty')}</span>
                  <DirectionalChevron className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Doctors */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-ink text-2xl font-bold sm:text-3xl">{t('doctorsTitle')}</h2>
            <p className="text-ink-muted text-sm sm:text-base">{t('doctorsSubtitle')}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/doctors">{t('viewAllDoctors')}</Link>
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {doctorAvailability.map(({ doctor, specialty, nextSlot }) => (
            <article
              key={doctor.id}
              className="border-hairline bg-surface hover:border-pine/35 flex flex-col justify-between rounded-[14px] border p-5 transition-[border-color,box-shadow,transform] duration-200 hover:shadow-[0_6px_20px_-8px_rgba(20,35,30,0.1)]"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <DoctorAvatar doctor={doctor} locale={locale} size="md" />
                  <div className="min-w-0">
                    <h3 className="text-ink text-base font-semibold">
                      {locale === 'ar' ? doctor.nameAr : doctor.nameEn}
                    </h3>
                    <p className="text-pine text-xs font-medium">
                      {specialty ? (locale === 'ar' ? specialty.nameAr : specialty.nameEn) : ''}
                    </p>
                    <p className="text-ink-muted mt-0.5 text-xs">
                      {locale === 'ar' ? doctor.titleAr : doctor.titleEn}
                    </p>
                  </div>
                </div>

                <div className="text-ink-muted flex flex-wrap items-center gap-2 text-xs">
                  <span className="bg-subtle rounded-[6px] px-2.5 py-1">
                    {tDoctors('languagesSpoken')}:{' '}
                    {doctor.languages.map((lang) => tLang(lang)).join(' • ')}
                  </span>
                  <span className="bg-subtle text-ink rounded-[6px] px-2.5 py-1 font-medium tabular-nums">
                    {formatJod(doctor.feeJod, locale)}
                  </span>
                </div>

                <div className="bg-subtle rounded-[10px] px-3 py-2 text-xs">
                  <span className="text-ink-muted">{t('nextSlotLabel')}: </span>
                  {nextSlot ? (
                    <span className="text-pine font-semibold tabular-nums">
                      {formatAmmanDate(nextSlot.date, locale, 'short')} •{' '}
                      {formatTimeDisplay(nextSlot.startTime, locale)}
                    </span>
                  ) : (
                    <span className="text-ink-muted">{t('noNearSlots')}</span>
                  )}
                </div>
              </div>

              <div className="border-hairline mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
                <Button asChild variant="outline" size="sm" className="min-w-[120px] flex-1">
                  <Link href={`/doctors/${doctor.slug}`}>{t('viewProfile')}</Link>
                </Button>
                <Button asChild size="sm" className="min-w-[120px] flex-1">
                  <Link href={`/book?doctor=${doctor.id}`}>{t('bookWithDoctor')}</Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-8 max-w-2xl space-y-2">
          <h2 className="text-ink text-2xl font-bold sm:text-3xl">{t('stepsTitle')}</h2>
          <p className="text-ink-muted text-sm sm:text-base">{t('stepsSubtitle')}</p>
        </div>

        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="border-hairline bg-surface overflow-hidden rounded-[14px] border lg:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/clinic-care.webp"
              alt={t('careImageAlt')}
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] h-full w-full object-cover"
            />
          </div>

          <ol className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {[
              { num: '1', title: t('step1Title'), desc: t('step1Desc') },
              { num: '2', title: t('step2Title'), desc: t('step2Desc') },
              { num: '3', title: t('step3Title'), desc: t('step3Desc') },
            ].map((step) => (
              <li
                key={step.num}
                className="border-hairline bg-surface flex flex-col justify-between rounded-[14px] border p-5"
              >
                <div>
                  <span className="bg-pine-soft text-pine mb-4 inline-flex size-9 items-center justify-center rounded-full text-sm font-bold tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="text-ink text-base font-semibold">{step.title}</h3>
                  <p className="text-ink-muted mt-2 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Location, Map & Insurance */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="space-y-2">
              <h2 className="text-ink text-2xl font-bold sm:text-3xl">{t('locationTitle')}</h2>
              <p className="text-ink-muted text-sm sm:text-base">{t('locationSubtitle')}</p>
            </div>

            <div className="border-hairline bg-surface space-y-4 rounded-[14px] border p-5">
              <div>
                <h3 className="text-ink text-sm font-semibold">{t('addressTitle')}</h3>
                <p className="text-ink-muted mt-1 text-sm">{t('addressDetail')}</p>
                <p className="text-pine mt-1 text-xs">{t('parkingNote')}</p>
              </div>
              <div className="border-hairline border-t pt-4">
                <h3 className="text-ink text-sm font-semibold">{t('hoursTitle')}</h3>
                <ul className="text-ink-muted mt-1.5 space-y-1 text-sm">
                  <li>{tFooter('hoursWeekday')}</li>
                  <li>{tFooter('hoursSaturday')}</li>
                  <li>{tFooter('hoursFriday')}</li>
                </ul>
              </div>
            </div>

            <div className="border-hairline bg-subtle rounded-[14px] border p-5">
              <h3 className="text-ink flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="text-pine size-4" aria-hidden="true" />
                <span>{t('insuranceTitle')}</span>
              </h3>
              <p className="text-ink-muted mt-2 text-sm leading-relaxed">{t('insuranceBody')}</p>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <ShmeisaniMap />
          </div>
        </div>
      </section>

      {/* FAQ & WhatsApp */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <h2 className="text-ink mb-4 text-2xl font-bold sm:text-3xl">{t('faqTitle')}</h2>
            <div className="border-hairline bg-surface rounded-[14px] border px-5">
              <Accordion type="single" collapsible>
                {faqs.map((item) => (
                  <AccordionItem key={item.id} value={item.id}>
                    <AccordionTrigger>{item.q}</AccordionTrigger>
                    <AccordionContent>{item.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <div className="border-pine/25 bg-pine-soft min-w-0 rounded-[14px] border p-6 sm:p-8 lg:col-span-5">
            <h2 className="text-ink text-xl font-bold">{t('whatsappTitle')}</h2>
            <p className="text-ink-muted mt-2 text-sm leading-relaxed">{t('whatsappSubtitle')}</p>
            <div className="mt-5 flex flex-col gap-3">
              <Button asChild size="lg" className="w-full">
                <a href={whatsappGeneralUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>{t('whatsappCta')}</span>
                </a>
              </Button>
              <p className="text-ink-muted text-center text-xs">
                <bdi dir="ltr" className="text-ink font-medium tabular-nums">
                  +962 7 9000 0100
                </bdi>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
