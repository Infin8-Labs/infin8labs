import { useRef, type CSSProperties } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { projects, type Project } from '../data/site';
import { useMediaQuery } from '../lib/useMediaQuery';
import SectionHead from './ui/SectionHead';
import './Work.css';

type CardProps = {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  stacked: boolean;
};

function WorkCard({ project, index, total, progress, stacked }: CardProps) {
  const targetScale = 1 - (total - 1 - index) * 0.045;
  const scale = useTransform(progress, [index / total, 1], [1, targetScale]);

  // The browser and the phone drift at different speeds, so the pair reads as two layers.
  const mediaRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: mediaProgress } = useScroll({ target: mediaRef, offset: ['start end', 'end start'] });
  const browserY = useTransform(mediaProgress, [0, 1], ['-3%', '3%']);
  const phoneY = useTransform(mediaProgress, [0, 1], ['6%', '-6%']);
  const { desktop, phone } = project.screens;

  const itemStyle = stacked ? { top: `calc(var(--nav-h) + 24px + ${index * 18}px)` } : undefined;

  return (
    <div className="work-item" style={itemStyle}>
      <motion.article
        className="work-card"
        style={{ scale: stacked ? scale : 1, '--accent': project.accent } as unknown as CSSProperties}
        aria-labelledby={`work-${project.id}`}
        data-testid="work-card"
      >
        <div className="work-info">
          <div className="work-meta">
            <span className="status">
              <span className="status-dot" aria-hidden="true" />
              Live
            </span>
            <span className="work-domain">{project.domain}</span>
          </div>

          <div>
            <h3 className="work-title" id={`work-${project.id}`}>
              {project.name}
            </h3>
            <p className="work-category">{project.category}</p>
          </div>

          <p className="work-desc">{project.description}</p>

          <ul className="work-highlights" aria-label="Highlights">
            {project.highlights.map((h) => (
              <li key={h} className="tag">
                {h}
              </li>
            ))}
          </ul>

          {project.href ? (
            <a className="btn btn-primary btn-sm work-cta" href={project.href} target="_blank" rel="noopener noreferrer">
              Visit live site
              <ArrowUpRight size={17} aria-hidden="true" />
              <span className="visually-hidden"> for {project.name} (opens in a new tab)</span>
            </a>
          ) : (
            <span className="btn btn-ghost btn-sm" aria-disabled="true">
              Link coming soon
            </span>
          )}
        </div>

        <div className="work-media" ref={mediaRef}>
          <div className="work-devices">
            <motion.div className="device-browser" style={{ y: browserY }}>
              <div className="device-bar" aria-hidden="true">
                <span className="device-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="device-url">{project.domain}</span>
              </div>
              <img
                src={desktop.src}
                srcSet={desktop.srcSet}
                sizes="(min-width: 960px) 520px, 80vw"
                width={desktop.width}
                height={desktop.height}
                alt={desktop.alt}
                loading="lazy"
                decoding="async"
                data-testid="work-shot"
              />
            </motion.div>
            <motion.div className="device-phone" style={{ y: phoneY }}>
              <img
                src={phone.src}
                srcSet={phone.srcSet}
                sizes="(min-width: 960px) 170px, 28vw"
                width={phone.width}
                height={phone.height}
                alt={phone.alt}
                loading="lazy"
                decoding="async"
                data-testid="work-shot"
              />
            </motion.div>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function Work() {
  const stacked = useMediaQuery('(min-width: 960px) and (min-height: 700px)');
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ['start start', 'end end'] });

  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="container">
        <SectionHead
          id="work"
          title="Shipped and live"
          intro="Products and sites we designed, built and launched. Every one is live, so open it and click around."
        />
        <div className={`work-stack ${stacked ? 'is-stacked' : ''}`} ref={stackRef}>
          {projects.map((p, i) => (
            <WorkCard key={p.id} project={p} index={i} total={projects.length} progress={scrollYProgress} stacked={stacked} />
          ))}
        </div>
      </div>
    </section>
  );
}
