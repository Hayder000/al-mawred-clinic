import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://almawred-clinic.pages.dev';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/ar/', '/en/'],
        disallow: ['/ar/staff/', '/en/staff/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
