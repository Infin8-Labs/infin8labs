import { motion } from 'framer-motion';
import { process } from '../data/site';
import SectionHead from './ui/SectionHead';
import './Process.css';

export default function Process() {
  return (
    <section className="section process" aria-labelledby="process-title" id="process">
      <div className="container">
        <SectionHead
          id="process"
          title="How a project runs"
          intro="The same four steps whether it’s a one-page site or a full data platform."
        />

        <div className="process-track">
          <motion.span
            className="process-line"
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
          />
          <ol className="process-list">
          {process.map((step, i) => (
            <motion.li
              key={step.title}
              className="process-step"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: 0.25 + i * 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="process-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="process-title">{step.title}</h3>
              <p className="process-desc">{step.description}</p>
            </motion.li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
