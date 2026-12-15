import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { company, projects } from '../data/site';
import InfinityField from './InfinityField';
import RevealText from './ui/RevealText';
import './Hero.css';

const ease = [0.16, 1, 0.3, 1] as const;

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const fieldY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const fieldOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const fieldScale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);

  const liveProjects = projects.filter((p) => p.href);

  return (
    <section id="top" ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero-glow" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-copy">
          <motion.p
            className="status hero-status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
          >
            <span className="status-dot" aria-hidden="true" />
            {company.availability}
          </motion.p>

          <h1 id="hero-title" className="hero-title">
            <RevealText onMount text="We build the software your business runs on." delay={0.2} stagger={0.07} />
          </h1>

          <motion.p
            className="hero-lede"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.75, ease }}
          >
            Infin8 Labs is a Hyderabad studio for web apps, data pipelines and AI automation, with design, training and
            finance support alongside.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.9, ease }}
          >
            <a href="#contact" className="btn btn-primary">
              Start a project
            </a>
            <a href="#work" className="btn btn-ghost">
              See live work
            </a>
          </motion.div>
        </div>

        <motion.div className="hero-field" style={{ y: fieldY, opacity: fieldOpacity, scale: fieldScale }}>
          <InfinityField />
          <span className="hero-field-hint" aria-hidden="true">
            Move or tap
          </span>
        </motion.div>
      </div>

      <motion.div
        className="container hero-foot"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
      >
        <div className="hero-live">
          <span className="hero-live-label">Live now</span>
          <ul>
            {liveProjects.map((p) => (
              <li key={p.id}>
                <a href={p.href!} target="_blank" rel="noopener noreferrer" className="hero-live-link">
                  {p.name}
                  <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <a href="#services" className="hero-scroll">
          <span className="hero-scroll-track" aria-hidden="true">
            <span className="hero-scroll-dot" />
          </span>
          Scroll to explore
        </a>
      </motion.div>
    </section>
  );
}
