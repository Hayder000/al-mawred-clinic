import { DOCTORS, SPECIALTIES } from '@/data/seed';

export function ClinicJsonLd({ locale }: { locale: 'ar' | 'en' }) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://almawred-clinic.pages.dev';

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MedicalClinic',
    name: locale === 'ar' ? 'عيادات المورد التخصصية' : 'Al-Mawred Specialty Clinics',
    url: `${baseUrl}/${locale}/`,
    telephone: '+962-6-500-0000',
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        locale === 'ar'
          ? 'شارع الشريف عبد الحميد شرف، مبنى ٤٢، الشميساني'
          : 'Al-Sharif Abdul Hamid Sharaf St., Building 42, Shmeisani',
      addressLocality: 'Amman',
      addressCountry: 'JO',
    },
    medicalSpecialty: SPECIALTIES.map((s) => (locale === 'ar' ? s.nameAr : s.nameEn)),
    physician: DOCTORS.map((d) => ({
      '@type': 'Physician',
      name: locale === 'ar' ? d.nameAr : d.nameEn,
    })),
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '09:00',
        closes: '17:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday'],
        opens: '09:30',
        closes: '13:30',
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
