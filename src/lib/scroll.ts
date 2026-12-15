import type Lenis from 'lenis';

let lenis: Lenis | null = null;

export function registerLenis(instance: Lenis | null) {
  lenis = instance;
}

export function getLenis() {
  return lenis;
}

/**
 * Smoothly scroll to a section by id. The space left for the fixed nav comes
 * from `scroll-padding-top` in index.css, which both Lenis and the browser honour.
 */
export function scrollToId(id: string) {
  const target = id === 'top' ? null : document.getElementById(id);
  if (id !== 'top' && !target) return;

  if (lenis) {
    const from = target ? Math.abs(target.getBoundingClientRect().top) : window.scrollY;
    const duration = Math.min(2.2, Math.max(0.9, from / 2200));
    const instance = lenis;
    instance.scrollTo(target ?? 0, {
      duration,
      force: true, // still scroll if the mobile menu has just paused Lenis
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      // If the layout moved during the scroll (an accordion closing, say), settle on the target.
      onComplete: () => {
        if (!target) return;
        const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
        if (Math.abs(target.getBoundingClientRect().top - pad) > 4) {
          instance.scrollTo(target, { duration: 0.5, force: true });
        }
      },
    });
  } else {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    if (target) target.scrollIntoView({ behavior, block: 'start' });
    else window.scrollTo({ top: 0, behavior });
  }

  // Move keyboard focus to the section so tabbing continues from there.
  if (target) {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }
}

/** Ask the contact form to preselect a service, then scroll to it. */
export const SELECT_SERVICE_EVENT = 'infin8:select-service';

export function requestService(serviceTitle: string) {
  window.dispatchEvent(new CustomEvent<string>(SELECT_SERVICE_EVENT, { detail: serviceTitle }));
  scrollToId('contact');
}
