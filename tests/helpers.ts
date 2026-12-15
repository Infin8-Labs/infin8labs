import { expect, type Page } from '@playwright/test';

export const isDesktopLayout = (page: Page) => (page.viewportSize()?.width ?? 0) >= 960;

/** Scroll the whole page in steps so scroll-triggered reveals and lazy images run. */
export async function scrollThroughPage(page: Page) {
  await page.evaluate(async () => {
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 300));
  });
}

/** Top of a section relative to the viewport, in px. */
export const sectionTop = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top));

/** Wait until a section has been scrolled to just under the fixed nav. */
export async function expectScrolledTo(page: Page, id: string) {
  await expect
    .poll(async () => {
      const top = await sectionTop(page, id);
      return top >= 40 && top <= 130;
    }, { timeout: 6_000, message: `section #${id} should be scrolled under the nav` })
    .toBe(true);
}

/** Collect console errors, page errors and failed requests during a test. */
export function watchForProblems(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('/api/')) problems.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  page.on('requestfailed', (r) => {
    if (!r.url().includes('/api/')) problems.push(`failed: ${r.url()} ${r.failure()?.errorText ?? ''}`);
  });
  return problems;
}

export const LIVE_PROJECTS = [
  { name: 'SnapOnWheels', href: 'https://snaponwheels.in/', domain: 'snaponwheels.in' },
  { name: 'Tenent', href: 'https://tenent.jntuhostelkhastalu.workers.dev/', domain: 'tenent.jntuhostelkhastalu.workers.dev' },
  {
    name: 'Akshayaseva',
    href: 'https://akshayapatra.jntuhostelkhastalu.workers.dev/',
    domain: 'akshayapatra.jntuhostelkhastalu.workers.dev',
  },
  { name: 'SnapOnn', href: 'https://snaponn.vercel.app/', domain: 'snaponn.vercel.app' },
  { name: 'MM Website', href: 'https://mm-website-gules.vercel.app/', domain: 'mm-website-gules.vercel.app' },
];

export const SERVICES = [
  'Web & software',
  'Data engineering',
  'AI & automation',
  'Design & multimedia',
  'Photo booths',
  'Training',
  'Finance & Tally',
  'Support',
];

export const NAV = [
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'clients', label: 'Clients' },
  { id: 'team', label: 'Team' },
];
