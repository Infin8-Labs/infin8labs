import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { scrollThroughPage } from './helpers';

const WIDTHS = [320, 360, 375, 390, 414, 480, 600, 768, 820, 1024, 1280, 1440, 1920];

/* Every width, both themes: nothing may poke out sideways. */
for (const scheme of ['dark', 'light'] as const) {
  for (const width of WIDTHS) {
    test(`${scheme} at ${width}px: no horizontal overflow`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await scrollThroughPage(page);

      const offenders = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const skip = '.tools-marquee, .team-scroller, .hp-field, .hero-field, .visually-hidden, .skip-link, svg';
        const out: string[] = [];
        for (const el of Array.from(document.querySelectorAll('body *'))) {
          if (el.closest(skip)) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (r.right > vw + 1 || r.left < -1) {
            out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} [${Math.round(r.left)}, ${Math.round(r.right)}]`);
          }
        }
        return out.slice(0, 12);
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(offenders, 'elements outside the viewport').toEqual([]);
      expect(overflow, 'page should not scroll sideways').toBe(0);

      // The hero headline must fit on screen.
      const h1 = await page.locator('h1').boundingBox();
      expect(h1!.width).toBeLessThanOrEqual(width);

      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await page.screenshot({ path: testInfo.outputPath(`${scheme}-${width}.png`), fullPage: true });
    });
  }
}

/* Accessibility: axe WCAG 2.1 A/AA scan in both themes, desktop and phone. */
for (const scheme of ['dark', 'light'] as const) {
  for (const width of [1440, 390]) {
    test(`${scheme} at ${width}px: no serious accessibility violations`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.goto('/');
      await scrollThroughPage(page);
      await page.waitForTimeout(600);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .exclude('[data-testid="infinity-field"]')
        .analyze();

      const serious = results.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.help}\n  ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join('\n  ')}`);
      expect(serious, serious.join('\n')).toEqual([]);
    });
  }
}
