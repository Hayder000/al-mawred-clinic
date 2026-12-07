import { expect, test } from '@playwright/test';

const routes = [
  '/ar/',
  '/en/',
  '/ar/doctors/',
  '/en/doctors/',
  '/ar/book/',
  '/en/book/',
  '/ar/manage/',
  '/en/manage/',
];

for (const route of routes) {
  test.describe(`mobile checks ${route}`, () => {
    test('has no horizontal overflow', async ({ page }) => {
      await page.goto(route);
      await page.locator('main h1').waitFor();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('form fields are at least 16px (prevents iOS zoom)', async ({ page }) => {
      await page.goto(route);
      await page.locator('main h1').waitFor();
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('input, select, textarea')]
          .filter((el) => parseFloat(getComputedStyle(el).fontSize) < 16)
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      expect(small).toEqual([]);
    });

    test('tap targets are at least 44px', async ({ page }) => {
      await page.goto(route);
      await page.locator('main h1').waitFor();
      const tiny = await page.evaluate(() =>
        [...document.querySelectorAll('a, button, [role="button"]')]
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
          .map(({ el }) => el.outerHTML.slice(0, 80)),
      );
      expect(tiny).toEqual([]);
    });

    test('viewport meta allows zoom and covers safe areas', async ({ page }) => {
      await page.goto(route);
      const content = await page.locator('meta[name="viewport"]').getAttribute('content');
      expect(content).toContain('viewport-fit=cover');
      expect(content).not.toMatch(/user-scalable=no|maximum-scale/);
    });
  });
}

const widths = [320, 360, 390, 430];

test.describe('mobile responsive screenshots', () => {
  for (const width of widths) {
    for (const locale of ['ar', 'en'] as const) {
      test(`screenshot ${locale} at ${width}px`, async ({ page }, info) => {
        test.skip(
          info.project.name !== 'Mobile Safari',
          'Capture responsive matrix once on WebKit Mobile Safari',
        );
        await page.setViewportSize({ width, height: 844 });
        await page.goto(`/${locale}/`);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `test-results/mobile-audit/home-${locale}-${width}.png`,
          fullPage: true,
        });

        await page.goto(`/${locale}/book/`);
        await page.locator('main h1').waitFor();
        const bookOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(bookOverflow).toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `test-results/mobile-audit/book-${locale}-${width}.png`,
          fullPage: true,
        });
      });
    }
  }
});
