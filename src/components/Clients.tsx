import { motion } from 'framer-motion';
import { clients } from '../data/site';
import SectionHead from './ui/SectionHead';
import './Clients.css';

export default function Clients() {
  return (
    <section id="clients" className="section clients" aria-labelledby="clients-title">
      <div className="container">
        <SectionHead
          id="clients"
          title="Who we’ve worked with"
          intro="Companies, accountants and schools who trusted us with their software, data, design and filings."
        />

        <ul className="client-list">
          {clients.map((c, i) => (
            <motion.li
              key={c.name}
              className="client-row"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.8, delay: (i % 3) * 0.06 }}
            >
              <div className="client-name">
                <h3>{c.name}</h3>
                <span className="client-sector">{c.sector}</span>
              </div>
              <div className="client-work">
                <p className="client-delivered">{c.delivered}</p>
                <p className="client-desc">{c.description}</p>
              </div>
              <ul className="client-tags" aria-label={`Work for ${c.name}`}>
                {c.tags.map((t) => (
                  <li key={t} className="tag">
                    {t}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
