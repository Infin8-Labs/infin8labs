import { useEffect } from 'react';
import Lenis from 'lenis';
import { MotionConfig } from 'framer-motion';
import Nav from './components/Nav';
import Hero from './components/Hero';
import ToolsBand from './components/ToolsBand';
import Services from './components/Services';
import Work from './components/Work';
import Lab from './components/Lab';
import Clients from './components/Clients';
import Process from './components/Process';
import Team from './components/Team';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { registerLenis, scrollToId } from './lib/scroll';

export default function App() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;

    if (!reduced) {
      lenis = new Lenis({ autoRaf: true, lerp: 0.11, wheelMultiplier: 1 });
      registerLenis(lenis);
    }

    // Route every same-page link through one smooth scroll with a nav offset.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as HTMLElement | null)?.closest('a');
      const href = anchor?.getAttribute('href');
      if (!anchor || !href || !href.startsWith('#') || href.length < 2) return;
      e.preventDefault();
      const id = href.slice(1);
      scrollToId(id);
      history.replaceState(null, '', id === 'top' ? location.pathname : href);
    };
    document.addEventListener('click', onClick);

    // Honour a hash in the URL on first load.
    const hash = location.hash.slice(1);
    let raf = 0;
    if (hash) {
      raf = requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
    }

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('click', onClick);
      registerLenis(null);
      lenis?.destroy();
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <ToolsBand />
        <Services />
        <Work />
        <Lab />
        <Clients />
        <Process />
        <Team />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  );
}
