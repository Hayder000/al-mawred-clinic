'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Menu, X, CalendarPlus } from 'lucide-react';
import { Link, usePathname } from '@/i18n/routing';
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function Header() {
  const tNav = useTranslations('nav');
  const tMeta = useTranslations('meta');
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isStaff = pathname.startsWith('/staff');

  const navLinks = [
    { href: '/', label: tNav('home') },
    { href: '/doctors', label: tNav('doctors') },
    { href: '/manage', label: tNav('manage') },
    { href: '/staff', label: tNav('staff') },
  ];

  return (
    <header className="no-print border-hairline bg-canvas/95 safe-top sticky top-0 z-40 border-b backdrop-blur-sm [-webkit-backdrop-filter:blur(8px)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link
          href="/"
          className="text-ink hover:text-pine inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-[10px] px-1 transition-colors"
        >
          <span
            aria-hidden="true"
            className="border-pine/20 bg-pine-soft text-pine flex size-9 shrink-0 items-center justify-center rounded-[10px] border"
          >
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 4v16M4 12h16" strokeLinecap="round" />
              <circle cx="12" cy="12" r="9" className="opacity-30" />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold tracking-tight sm:text-base">
              {tMeta('clinicName')}
            </span>
          </span>
        </Link>

        <nav aria-label={tNav('menu')} className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'inline-flex min-h-11 items-center rounded-[10px] px-3.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-pine-soft text-pine'
                    : 'text-ink-muted hover:bg-subtle hover:text-ink',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />

          {!isStaff && (
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/book">
                <CalendarPlus className="size-4" aria-hidden="true" />
                <span>{tNav('book')}</span>
              </Link>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? tNav('closeMenu') : tNav('menu')}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label={tNav('menu')}
          className="border-hairline bg-surface border-t px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex min-h-11 w-full items-center rounded-[10px] px-3.5 text-base font-medium transition-colors',
                      active ? 'bg-pine-soft text-pine' : 'text-ink hover:bg-subtle',
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Button asChild className="w-full" size="lg">
                <Link href="/book" onClick={() => setMobileMenuOpen(false)}>
                  <CalendarPlus className="size-4" aria-hidden="true" />
                  <span>{tNav('book')}</span>
                </Link>
              </Button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
