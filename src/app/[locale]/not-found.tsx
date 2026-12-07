import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';

export default function LocaleNotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-20 text-center">
      <h1 className="text-ink text-3xl font-bold">404</h1>
      <p className="text-ink-muted text-base">
        الصفحة المطلوبة غير موجودة / The requested page was not found.
      </p>
      <Button asChild>
        <Link href="/">العودة للرئيسية / Return Home</Link>
      </Button>
    </section>
  );
}
