import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const publicRoutes = [
  '',
  '/doctors/',
  '/doctors/dr-tareq-al-hassan/',
  '/doctors/dr-layla-odeh/',
  '/doctors/dr-sara-al-muqdadi/',
  '/doctors/dr-omar-al-shraideh/',
  '/doctors/dr-rana-khoury/',
  '/book/',
  '/manage/',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://almawred-clinic.pages.dev';
  const lastModified = new Date('2026-12-08T00:00:00+03:00');

  return publicRoutes.flatMap((route) => [
    {
      url: `${baseUrl}/ar${route || '/'}`,
      lastModified,
      alternates: {
        languages: {
          ar: `${baseUrl}/ar${route || '/'}`,
          en: `${baseUrl}/en${route || '/'}`,
        },
      },
    },
    {
      url: `${baseUrl}/en${route || '/'}`,
      lastModified,
      alternates: {
        languages: {
          ar: `${baseUrl}/ar${route || '/'}`,
          en: `${baseUrl}/en${route || '/'}`,
        },
      },
    },
  ]);
}
