import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Mail, MessageCircle, Phone } from 'lucide-react';
import { company, navLinks } from '../data/site';
import { getLenis } from '../lib/scroll';
import ThemeToggle from './ui/ThemeToggle';
import './Nav.css';

const SECTION_IDS = [...navLinks.map((l) => l.id), 'contact'];

function useActiveSection() {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => visible.set(e.target.id, e.isIntersecting));
        const current = SECTION_IDS.find((id) => visible.get(id)) ?? null;
        setActive(current);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return active;
}

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection();
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile menu: lock scroll, make the page inert, close on Escape.
  useEffect(() => {
    if (!open) return;
    const menuEl = menuRef.current;
    const burgerEl = burgerRef.current;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    const inertTargets = [document.getElementById('main'), document.querySelector('footer')].filter(Boolean) as HTMLElement[];
    inertTargets.forEach((el) => (el.inert = true));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => menuEl?.querySelector<HTMLElement>('a')?.focus(), 80);

    const close = () => setOpen(false);
    const mq = window.matchMedia('(min-width: 960px)');
    mq.addEventListener('change', close);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', close);
      inertTargets.forEach((el) => (el.inert = false));
      document.documentElement.style.overflow = '';
      lenis?.start();
      // Return focus to the menu button, unless a link already moved it to a section.
      const focused = document.activeElement;
      if (!focused || focused === document.body || menuEl?.contains(focused)) {
        burgerEl?.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return (
    <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}>
      <motion.div className="nav-progress" style={{ scaleX: progress }} aria-hidden="true" />

      <div className="nav-shell">
        <div className="nav-bar">
          <a href="#top" className="nav-logo" aria-label="Infin8 Labs, back to top" onClick={() => setOpen(false)}>
            <img src="/logo-text.png" alt="" width={500} height={120} className="logo-on-dark" />
            <img src="/logo-text1.png" alt="" width={500} height={120} className="logo-on-light" />
          </a>

          <nav className="nav-links" aria-label="Primary">
            {navLinks.map((link) => {
              const isActive = active === link.id;
              return (
                <a key={link.id} href={`#${link.id}`} className={isActive ? 'is-active' : ''} aria-current={isActive ? 'true' : undefined}>
                  {isActive ? (
                    <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                  ) : null}
                  <span className="nav-link-label">{link.label}</span>
                </a>
              );
            })}
          </nav>

          <div className="nav-actions">
            <ThemeToggle />
            <a href="#contact" className={`btn btn-primary btn-sm nav-cta ${active === 'contact' ? 'is-current' : ''}`}>
              Start a project
            </a>
            <button
              ref={burgerRef}
              type="button"
              className="nav-burger"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="burger-line" />
              <span className="burger-line" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
            data-lenis-prevent
          >
            <nav className="mobile-links" aria-label="Mobile">
              {[...navLinks, { id: 'contact', label: 'Contact' } as const].map((link, i) => (
                <motion.a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={() => setOpen(false)}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0, transition: { duration: 0.2 } }}
                  transition={{ delay: 0.18 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className={active === link.id ? 'is-active' : ''}
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>

            <motion.div
              className="mobile-foot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ delay: 0.45, duration: 0.5 }}
            >
              <a href={`mailto:${company.email}`} className="mobile-contact">
                <Mail size={18} /> {company.email}
              </a>
              <a href={company.phoneHref} className="mobile-contact">
                <Phone size={18} /> {company.phoneDisplay}
              </a>
              <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer" className="mobile-contact">
                <MessageCircle size={18} /> WhatsApp us <ArrowUpRight size={16} />
              </a>
              <div className="mobile-theme">
                <span>Theme</span>
                <ThemeToggle />
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
