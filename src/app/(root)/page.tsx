import Link from 'next/link';

export default function RootRedirectPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center">
      <meta httpEquiv="refresh" content="0;url=/ar/" />
      <script
        dangerouslySetInnerHTML={{
          __html: "window.location.replace('/ar/');",
        }}
      />
      <p className="text-base font-medium">عيادات المورد التخصصية — Al-Mawred Specialty Clinics</p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/ar/"
          className="bg-pine inline-flex min-h-11 items-center rounded-[10px] px-5 text-sm font-medium text-white"
        >
          العربية
        </Link>
        <Link
          href="/en/"
          className="border-hairline bg-surface text-ink inline-flex min-h-11 items-center rounded-[10px] border px-5 text-sm font-medium"
        >
          English
        </Link>
      </div>
    </main>
  );
}
