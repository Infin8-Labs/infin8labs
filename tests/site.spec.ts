import { test, expect } from '@playwright/test';
import {
  LIVE_PROJECTS,
  NAV,
  SERVICES,
  expectScrolledTo,
  isDesktopLayout,
  scrollThroughPage,
  watchForProblems,
} from './helpers';

/* ------------------------------------------------------------------ */
/* Page health                                                         */
/* ------------------------------------------------------------------ */

test.describe('Page health', () => {
  for (const scheme of ['dark', 'light'] as const) {
    test(`loads cleanly in ${scheme} theme: no errors, no broken assets`, async ({ page }) => {
      const problems = watchForProblems(page);
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
      await scrollThroughPage(page);
      await page.waitForTimeout(500);
      expect(problems).toEqual([]);
    });
  }

  test('makes no requests to other websites', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (r) => {
      const url = new URL(r.url());
      if (url.protocol.startsWith('http') && !['localhost', '127.0.0.1'].includes(url.hostname)) external.push(r.url());
    });
    await page.goto('/');
    await scrollThroughPage(page);
    expect(external).toEqual([]);
  });

  test('has one h1, a heading for every section and SEO metadata', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Infin8 Labs/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Hyderabad/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', '/og.png');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText('We build the software your business runs on.');

    const labelled = await page.locator('main section[aria-labelledby]').evaluateAll((sections) =>
      sections.map((s) => {
        const id = s.getAttribute('aria-labelledby')!;
        return { id, exists: !!document.getElementById(id) };
      }),
    );
    expect(labelled.length).toBeGreaterThanOrEqual(9);
    for (const l of labelled) expect(l.exists, `#${l.id} should exist`).toBe(true);
  });

  test('share image and touch icon are served', async ({ request }) => {
    for (const path of ['/og.png', '/apple-touch-icon.png', '/logo.png']) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()['content-type']).toContain('image/png');
    }
  });

  test('keeps images light on first load (under 900 KB)', async ({ page }) => {
    let bytes = 0;
    page.on('response', async (r) => {
      if (r.request().resourceType() === 'image') {
        try {
          bytes += (await r.body()).length;
        } catch {
          /* ignore */
        }
      }
    });
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(bytes).toBeLessThan(900 * 1024);
  });
});

/* ------------------------------------------------------------------ */
/* Theme                                                               */
/* ------------------------------------------------------------------ */

test.describe('Theme', () => {
  test('follows the system light setting on a first visit', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('toggle switches theme, updates colours and logo, and persists', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('.nav-logo .logo-on-dark')).toBeVisible();

    await page.locator('.nav').getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#EEF5F4');
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
      .toBe('rgb(238, 245, 244)');
    await expect(page.locator('.nav-logo .logo-on-light')).toBeVisible();
    await expect(page.locator('.nav-logo .logo-on-dark')).toBeHidden();

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.locator('.nav').getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
      .toBe('rgb(3, 22, 26)');
  });
});

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

test.describe('Navigation', () => {
  test('desktop links scroll to each section and mark it active', async ({ page }) => {
    test.skip(!isDesktopLayout(page), 'Desktop navigation only');
    await page.goto('/');
    const primary = page.getByRole('navigation', { name: 'Primary' });
    for (const link of NAV) {
      const a = primary.getByRole('link', { name: link.label, exact: true });
      await a.click();
      await expectScrolledTo(page, link.id);
      await expect(a).toHaveAttribute('aria-current', 'true');
    }
    await expect(page).toHaveURL(/#team$/);
  });

  test('nav becomes a glass bar after scrolling and shows progress', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.nav')).not.toHaveClass(/is-scrolled/);
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect(page.locator('.nav')).toHaveClass(/is-scrolled/);
    await expect
      .poll(() => page.locator('.nav-progress').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a))
      .toBeGreaterThan(0.05);
  });

  test('"Start a project" goes to the contact form', async ({ page }) => {
    await page.goto('/');
    const cta = isDesktopLayout(page) || (page.viewportSize()?.width ?? 0) > 560
      ? page.locator('.nav-cta')
      : page.locator('.hero-actions').getByRole('link', { name: 'Start a project' });
    await cta.click();
    await expectScrolledTo(page, 'contact');
  });

  test('mobile menu opens, traps the page, closes on Escape and navigates', async ({ page }) => {
    test.skip(isDesktopLayout(page), 'Mobile menu only');
    await page.goto('/');
    const burger = page.getByRole('button', { name: 'Open menu' });
    await expect(burger).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeHidden();

    await burger.click();
    const dialog = page.getByRole('dialog', { name: 'Site menu' });
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
    await expect(dialog.getByRole('link', { name: 'Services' })).toBeFocused();
    await expect(page.locator('main')).toHaveJSProperty('inert', true);
    await expect(dialog.getByRole('link', { name: /infin8labs\.support@gmail\.com/ })).toHaveAttribute(
      'href',
      'mailto:infin8labs.support@gmail.com',
    );

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(page.locator('main')).toHaveJSProperty('inert', false);
    await expect(burger).toBeFocused();

    await burger.click();
    await dialog.getByRole('link', { name: 'Team' }).click();
    await expect(dialog).toBeHidden();
    await expectScrolledTo(page, 'team');
  });

  test('skip link jumps keyboard users to the main content', async ({ page }) => {
    test.skip(!isDesktopLayout(page), 'Keyboard test on desktop');
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });
});

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

test.describe('Hero', () => {
  test('shows headline, status, calls to action and live product links', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('#top');
    await expect(hero.getByText('Open for new projects')).toBeVisible();
    await expect(hero.getByRole('link', { name: 'Start a project' })).toHaveAttribute('href', '#contact');
    await expect(hero.getByRole('link', { name: 'See live work' })).toHaveAttribute('href', '#work');

    for (const p of LIVE_PROJECTS) {
      const link = hero.locator('.hero-live').getByRole('link', { name: new RegExp(p.name) });
      await expect(link).toHaveAttribute('href', p.href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test('the infinity field paints and survives pointer interaction', async ({ page }) => {
    const problems = watchForProblems(page);
    await page.goto('/');
    const canvas = page.getByTestId('infinity-field');
    await expect(canvas).toBeVisible();
    await page.waitForTimeout(2200);

    const painted = () =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
        return n;
      });
    expect(await painted()).toBeGreaterThan(3000);

    const box = (await canvas.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.up();
    await page.waitForTimeout(400);
    expect(await painted()).toBeGreaterThan(3000);
    expect(problems).toEqual([]);
  });
});

/* ------------------------------------------------------------------ */
/* Tools band                                                          */
/* ------------------------------------------------------------------ */

test('tools band lists every tool once for screen readers', async ({ page }) => {
  await page.goto('/');
  const tracks = page.locator('.tools-track');
  await expect(tracks).toHaveCount(2);
  await expect(tracks.nth(1)).toHaveAttribute('aria-hidden', 'true');
  await expect(tracks.first().locator('li')).toHaveCount(17);
  await expect(tracks.first()).toContainText('Databricks');
});

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

test.describe('Services', () => {
  test('desktop tabs show each service and support the keyboard', async ({ page }) => {
    test.skip(!isDesktopLayout(page), 'Tabs are desktop only');
    await page.goto('/#services');
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(SERVICES.length);
    const panel = page.getByRole('tabpanel');

    for (let i = 0; i < SERVICES.length; i++) {
      await tabs.nth(i).click();
      await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
      await expect(panel.getByRole('heading', { level: 3 })).toHaveText(SERVICES[i]);
      await expect(panel.getByText('What’s included')).toBeVisible();
    }

    await tabs.first().click();
    await page.keyboard.press('ArrowDown');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(tabs.last()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(tabs.first()).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
  });

  test('mobile accordion opens one service at a time', async ({ page }) => {
    test.skip(isDesktopLayout(page), 'Accordion is mobile/tablet only');
    await page.goto('/#services');
    const buttons = page.locator('.svc-acc-btn');
    await expect(buttons).toHaveCount(SERVICES.length);
    await expect(buttons.first()).toHaveAttribute('aria-expanded', 'true');

    await buttons.nth(2).click();
    await expect(buttons.nth(2)).toHaveAttribute('aria-expanded', 'true');
    await expect(buttons.first()).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('region', { name: /AI & automation/ })).toContainText('Agentic workflows');

    await buttons.nth(2).click();
    await expect(buttons.nth(2)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.svc-acc-panel')).toHaveCount(0);
  });

  test('"Ask about this service" preselects it in the contact form', async ({ page }) => {
    await page.goto('/#services');
    if (isDesktopLayout(page)) {
      await page.getByRole('tab', { name: /Data engineering/ }).click();
      await page.getByRole('tabpanel').getByRole('button', { name: 'Ask about this service' }).click();
    } else {
      await page.locator('.svc-acc-btn', { hasText: 'Data engineering' }).click();
      await page.getByRole('region', { name: /Data engineering/ }).getByRole('button', { name: 'Ask about this service' }).click();
    }
    await expectScrolledTo(page, 'contact');
    const chip = page.locator('#contact').getByRole('button', { name: 'Data engineering', exact: true });
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
  });
});

/* ------------------------------------------------------------------ */
/* Work                                                                */
/* ------------------------------------------------------------------ */

test.describe('Work', () => {
  test('every live project links out safely and its screenshots load', async ({ page }) => {
    await page.goto('/');
    const cards = page.getByTestId('work-card');
    await expect(cards).toHaveCount(LIVE_PROJECTS.length);

    for (const p of LIVE_PROJECTS) {
      const card = cards.filter({ has: page.getByRole('heading', { name: p.name, exact: true }) });
      await expect(card.getByText('Live', { exact: true })).toBeVisible();
      const link = card.getByRole('link', { name: /Visit live site/ });
      await expect(link).toHaveAttribute('href', p.href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);

      // A desktop screenshot in a browser frame, and the phone version beside it.
      const shots = card.getByTestId('work-shot');
      await expect(shots).toHaveCount(2);
      await shots.first().scrollIntoViewIfNeeded();
      for (const img of await shots.all()) {
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
      }
      await expect(shots.first()).toHaveAttribute('alt', /.{20,}/);
      await expect(card.locator('.device-url')).toHaveText(p.domain);
    }
  });

  test('the screenshots fit inside their card at this screen size', async ({ page }) => {
    await page.goto('/');
    for (const media of await page.locator('.work-media').all()) {
      await media.scrollIntoViewIfNeeded();
      const fits = await media.evaluate((m) => {
        const box = m.getBoundingClientRect();
        // Measure without the scroll parallax so only the layout is judged.
        return [...m.querySelectorAll<HTMLElement>('.device-browser, .device-phone')].every((el) => {
          const saved = el.style.transform;
          el.style.transform = 'none';
          const r = el.getBoundingClientRect();
          el.style.transform = saved;
          return r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1;
        });
      });
      expect(fits).toBe(true);
    }
  });

  test('cards stack while scrolling on large screens', async ({ page }) => {
    const size = page.viewportSize()!;
    test.skip(size.width < 960 || size.height < 700, 'Stacking needs a large viewport');
    await page.goto('/');
    await expect(page.locator('.work-stack')).toHaveClass(/is-stacked/);
    const first = page.getByTestId('work-card').first();
    await page.locator('#work .work-stack').evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight));
    await expect
      .poll(() => first.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a))
      .toBeLessThan(0.98);
  });
});

/* ------------------------------------------------------------------ */
/* Lab                                                                 */
/* ------------------------------------------------------------------ */

test.describe('Lab', () => {
  test('shows what is in development and marks unlinked items "Coming soon"', async ({ page }) => {
    await page.goto('/#lab');
    const lab = page.locator('#lab');
    await expect(lab.getByText('In development')).toBeVisible();
    await expect(lab.getByRole('heading', { name: 'ScrapeFlow Analytics', level: 3 })).toBeVisible();
    await expect(lab.getByText('Preview coming soon')).toHaveAttribute('aria-disabled', 'true');

    const items = lab.locator('.roadmap-item');
    await expect(items).toHaveCount(4);
    await expect(items.locator('.roadmap-phase')).toHaveText(['Now', 'Next', 'Next', 'Later']);
    for (let i = 0; i < 4; i++) await expect(items.nth(i)).toContainText('Coming soon');

    // Nothing in the lab should be a dead link.
    await expect(lab.locator('a')).toHaveCount(0);
  });
});

/* ------------------------------------------------------------------ */
/* Clients, process, team                                              */
/* ------------------------------------------------------------------ */

test('clients list every engagement with what was delivered', async ({ page }) => {
  await page.goto('/#clients');
  const rows = page.locator('.client-row');
  await expect(rows).toHaveCount(6);
  await expect(rows.locator('h3')).toHaveText([
    'Digiwood Technologies',
    'Koteswarao (CA)',
    'Nipun IT',
    'Kumar (CA)',
    'Sun Shine School',
    'Dhatre Academy',
  ]);
  await expect(rows.first()).toContainText('Bank analytics platform');
});

test('process shows four numbered steps in order', async ({ page }) => {
  await page.goto('/#process');
  const steps = page.locator('.process-step');
  await expect(steps).toHaveCount(4);
  await expect(steps.locator('.process-num')).toHaveText(['01', '02', '03', '04']);
  await expect(steps.locator('h3')).toHaveText(['Talk it through', 'Plan and design', 'Build in the open', 'Launch and support']);
});

test.describe('Team', () => {
  test('shows four people with photos and LinkedIn profiles', async ({ page }) => {
    await page.goto('/#team');
    const cards = page.locator('.team-card');
    await expect(cards).toHaveCount(4);
    await expect(cards.locator('h3')).toHaveText([
      'Mahesh Madduluri',
      'Sumanth Madduluri',
      'Kammineni Srinivas',
      'Raja Gopi Koilakuntla',
    ]);
    for (let i = 0; i < 4; i++) {
      const card = cards.nth(i);
      await expect(card.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\/in\//);
      const img = card.locator('img');
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
  });

  test('phones get a swipeable row with the next person peeking in', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 700, 'Phone layout only');
    await page.goto('/#team');
    const scroller = page.locator('.team-scroller');
    await expect
      .poll(() => scroller.evaluate((el) => el.scrollWidth > el.clientWidth + 100))
      .toBe(true);
    const second = page.locator('.team-card').nth(1);
    await expect.poll(() => second.evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.9);
    await expect.poll(() => second.evaluate((el) => el.getBoundingClientRect().left < window.innerWidth)).toBe(true);
  });
});

/* ------------------------------------------------------------------ */
/* Contact                                                             */
/* ------------------------------------------------------------------ */

test.describe('Contact', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/#contact');
  });

  test('contact channels use the right links', async ({ page }) => {
    const contact = page.locator('#contact');
    await expect(contact.getByRole('link', { name: /Email/ })).toHaveAttribute('href', 'mailto:infin8labs.support@gmail.com');
    await expect(contact.getByRole('link', { name: /Call/ })).toHaveAttribute('href', 'tel:+918885666478');
    await expect(contact.getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', 'https://wa.me/918885666478');
    await expect(contact.getByRole('link', { name: /Visit/ })).toHaveAttribute('href', /google\.com\/maps/);
  });

  test('empty submit shows clear errors and focuses the first field', async ({ page }) => {
    const form = page.locator('#contact form');
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(form.getByText('Enter your name.')).toBeVisible();
    await expect(form.getByText('Enter your email address.')).toBeVisible();
    await expect(form.getByText('Tell us a little about the project.')).toBeVisible();
    await expect(form.getByLabel('Name')).toBeFocused();
    await expect(form.getByLabel('Name')).toHaveAttribute('aria-invalid', 'true');

    await form.getByLabel('Email').fill('asha@');
    await expect(form.getByText('Enter an email address like name@company.com.')).toBeVisible();
    await form.getByLabel('Email').fill('asha@example.com');
    await expect(form.getByText('Enter an email address like name@company.com.')).toBeHidden();
    await expect(form.getByLabel('Email')).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('service chips toggle on and off', async ({ page }) => {
    const chip = page.locator('#contact').getByRole('button', { name: 'Training', exact: true });
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await chip.click();
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
  });

  test('a valid message is sent and confirmed', async ({ page }) => {
    let payload: Record<string, unknown> | null = null;
    await page.route('**/api/contact', async (route) => {
      payload = route.request().postDataJSON();
      await new Promise((r) => setTimeout(r, 300));
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ message: 'Message sent.' }) });
    });

    const form = page.locator('#contact form');
    await form.getByRole('button', { name: 'Web & software', exact: true }).click();
    await form.getByLabel('Name').fill('Asha Rao');
    await form.getByLabel('Email').fill('asha@example.com');
    await form.getByLabel('Phone').fill('+91 98765 43210');
    await form.getByLabel('Project details').fill('We need a booking website for our photo studio.');
    await form.getByRole('button', { name: 'Send message' }).click();
    const sending = page.getByRole('button', { name: 'Sending…' });
    await expect(sending).toBeDisabled();
    await expect(sending.locator('.sending-loop')).toBeVisible();

    const success = page.getByRole('status').filter({ hasText: 'Message sent' });
    await expect(success).toBeVisible();
    await expect(success).toBeFocused();

    // The sent animation plays and lands on a tick in the middle of the ∞.
    const mark = page.getByTestId('sent-mark');
    await expect(mark).toBeVisible();
    await expect(mark.locator('.sent-comet')).toHaveCount(1);
    await expect
      .poll(() => mark.locator('.sent-badge').evaluate((el) => el.getBoundingClientRect().width), { timeout: 4000 })
      .toBeGreaterThan(20);
    // Once it settles, the card has glided to the success view's own height.
    await expect
      .poll(async () => {
        const [card, view] = await Promise.all([
          page.locator('.contact-card-body').evaluate((el) => el.getBoundingClientRect().height),
          page.locator('.contact-card-measure').evaluate((el) => el.getBoundingClientRect().height),
        ]);
        return Math.abs(card - view);
      })
      .toBeLessThan(2);
    await expect(success).toContainText('Thanks, Asha');
    await expect(success).toContainText('asha@example.com');
    expect(payload).toMatchObject({
      name: 'Asha Rao',
      email: 'asha@example.com',
      phone: '+91 98765 43210',
      services: ['Web & software'],
      website: '',
    });

    await page.getByRole('button', { name: 'Send another message' }).click();
    const name = page.locator('#contact form').getByLabel('Name');
    await expect(name).toHaveValue('');
    await expect(name).toBeFocused();
  });

  test('a server error explains what happened and offers email instead', async ({ page }) => {
    await page.route('**/api/contact', (route) =>
      route.fulfill({ status: 502, contentType: 'application/json', body: JSON.stringify({ message: 'Our email service didn’t respond.' }) }),
    );
    const form = page.locator('#contact form');
    await form.getByLabel('Name').fill('Asha');
    await form.getByLabel('Email').fill('asha@example.com');
    await form.getByLabel('Project details').fill('A small website for our clinic.');
    await form.getByRole('button', { name: 'Send message' }).click();
    const alert = page.getByRole('alert');
    await expect(alert).toContainText('Your message didn’t send. Our email service didn’t respond.');
    await expect(alert.getByRole('link', { name: 'infin8labs.support@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:infin8labs.support@gmail.com',
    );
    await expect(form.getByLabel('Name')).toHaveValue('Asha');
  });

  test('a network failure is reported plainly', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.abort('failed'));
    const form = page.locator('#contact form');
    await form.getByLabel('Name').fill('Asha');
    await form.getByLabel('Email').fill('asha@example.com');
    await form.getByLabel('Project details').fill('A small website for our clinic.');
    await form.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('alert')).toContainText('We couldn’t reach the server');
  });

  test('spam trap field is hidden from people', async ({ page }) => {
    const box = await page.locator('#contact-website').boundingBox();
    expect(box === null || box.x + box.width < 0).toBe(true);
    await expect(page.locator('#contact-website')).toHaveAttribute('tabindex', '-1');
  });
});

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

test.describe('Footer', () => {
  test('socials without a profile say "Coming soon" instead of linking nowhere', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    const soon = footer.getByTestId('social-soon');
    await expect(soon).toHaveCount(4);
    for (let i = 0; i < 4; i++) await expect(soon.nth(i)).toContainText('Coming soon');
    for (const bare of ['https://linkedin.com', 'https://twitter.com', 'https://github.com', 'https://instagram.com']) {
      await expect(footer.locator(`a[href="${bare}"]`)).toHaveCount(0);
    }
    await expect(footer).toContainText(`© ${new Date().getFullYear()} Infin8 Labs`);
  });

  test('"Back to top" returns to the top of the page', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.locator('footer').getByRole('link', { name: /Back to top/ }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 6_000 }).toBeLessThan(5);
  });
});

/* ------------------------------------------------------------------ */
/* Reduced motion                                                      */
/* ------------------------------------------------------------------ */

test.describe('Reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('everything is readable and still without animation', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
    const animation = await page.locator('.tools-track').first().evaluate((el) => getComputedStyle(el).animationName);
    expect(animation).toBe('none');

    // The infinity is still drawn, as a still frame.
    const painted = await page.getByTestId('infinity-field').evaluate((c: HTMLCanvasElement) => {
      const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
      return n;
    });
    expect(painted).toBeGreaterThan(3000);

    await scrollThroughPage(page);
    const word = page.locator('#services-title .reveal-word > span').first();
    await expect.poll(() => word.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).f)).toBe(0);
  });

  test('a sent message shows the finished state at once, without the burst', async ({ page }) => {
    await page.route('**/api/contact', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ message: 'Message sent.' }) }),
    );
    await page.goto('/#contact');
    const form = page.locator('#contact form');
    await form.getByLabel('Name').fill('Asha');
    await form.getByLabel('Email').fill('asha@example.com');
    await form.getByLabel('Project details').fill('A small website for our clinic.');
    await form.getByRole('button', { name: 'Send message' }).click();

    const mark = page.getByTestId('sent-mark');
    await expect(mark).toBeVisible();
    await expect(mark.locator('.sent-comet, .sent-bit, .sent-ring')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Message sent' })).toHaveCSS('opacity', '1');
  });
});
