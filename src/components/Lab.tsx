import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Lock } from 'lucide-react';
import { labFeature, roadmap } from '../data/site';
import SectionHead from './ui/SectionHead';
import './Lab.css';

function ComingSoon({ label = 'Coming soon' }: { label?: string }) {
  return (
    <span className="status status--soon" data-testid="coming-soon">
      <span className="status-dot" aria-hidden="true" />
      {label}
    </span>
  );
}

export default function Lab() {
  const railRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: railRef, offset: ['start 85%', 'end 55%'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <section id="lab" className="section lab" aria-labelledby="lab-title">
      <div className="container">
        <SectionHead
          id="lab"
          title="In the lab"
          intro="What we’re building right now and what comes next. Links appear here as each one ships."
        />

        <article className="lab-feature" aria-labelledby="lab-feature-title">
          <div className="lab-media">
            <img
              src={labFeature.image.src}
              srcSet={labFeature.image.srcSet}
              sizes="(min-width: 960px) 560px, 92vw"
              width={labFeature.image.width}
              height={labFeature.image.height}
              alt={labFeature.image.alt}
              loading="lazy"
              decoding="async"
            />
            <span className="lab-scan" aria-hidden="true" />
          </div>

          <div className="lab-info">
            <span className="status status--building">
              <span className="status-dot" aria-hidden="true" />
              {labFeature.status}
            </span>
            <h3 className="lab-title" id="lab-feature-title">
              {labFeature.name}
            </h3>
            <p className="lab-desc">{labFeature.description}</p>
            <ul className="lab-highlights" aria-label="Planned features">
              {labFeature.highlights.map((h) => (
                <li key={h} className="tag">
                  {h}
                </li>
              ))}
            </ul>
            {labFeature.href ? (
              <a href={labFeature.href} className="btn btn-primary btn-sm" target="_blank" rel="noopener noreferrer">
                Open preview <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            ) : (
              <span className="btn btn-ghost btn-sm" aria-disabled="true" data-testid="coming-soon">
                <Lock size={15} aria-hidden="true" />
                Preview coming soon
              </span>
            )}
          </div>
        </article>

        <div className="roadmap" ref={railRef}>
          <h3 className="roadmap-heading">Roadmap</h3>
          <div className="roadmap-track">
            <div className="roadmap-rail" aria-hidden="true">
              <motion.span className="roadmap-rail-fill roadmap-rail-fill--x" style={{ scaleX: fill }} />
              <motion.span className="roadmap-rail-fill roadmap-rail-fill--y" style={{ scaleY: fill }} />
            </div>
            <ol className="roadmap-list">
              {roadmap.map((item) => (
                <li key={item.name} className={`roadmap-item phase-${item.phase.toLowerCase()}`}>
                  <span className="roadmap-node" aria-hidden="true" />
                  <span className="roadmap-phase">{item.phase}</span>
                  <h4 className="roadmap-name">{item.name}</h4>
                  <p className="roadmap-desc">{item.description}</p>
                  {item.href ? (
                    <a href={item.href} className="text-link" target="_blank" rel="noopener noreferrer">
                      Open <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  ) : (
                    <ComingSoon />
                  )}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
