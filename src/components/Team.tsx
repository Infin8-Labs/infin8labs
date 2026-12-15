import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { team } from '../data/site';
import SectionHead from './ui/SectionHead';
import './Team.css';

export default function Team() {
  return (
    <section id="team" className="section team" aria-labelledby="team-title">
      <div className="container">
        <SectionHead
          id="team"
          title="The people you’ll work with"
          intro="Engineers, data specialists and a finance consultant. You talk to the people doing the work."
        />
      </div>

      {/* The reveal is observed on the screen-wide scroller, not the wider row inside it:
          Safari never reports an element wider than the viewport as in view after a jump. */}
      <motion.div className="team-scroller" initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
        <motion.ul className="team-grid container" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08 } } }}>
          {team.map((m) => (
            <motion.li
              key={m.name}
              className="team-card"
              variants={{
                hidden: { opacity: 0, y: 24 },
                show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
              }}
            >
              <div className="team-photo">
                <img
                  src={m.image.src}
                  srcSet={m.image.srcSet}
                  sizes="(min-width: 1100px) 300px, (min-width: 700px) 45vw, 78vw"
                  width={m.image.width}
                  height={m.image.height}
                  alt={m.image.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="team-body">
                <h3 className="team-name">{m.name}</h3>
                <p className="team-role">{m.role}</p>
                <p className="team-bio">{m.bio}</p>
                <a className="text-link team-link" href={m.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                  <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="visually-hidden"> profile of {m.name} (opens in a new tab)</span>
                </a>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  );
}
