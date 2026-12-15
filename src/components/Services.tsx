import { useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { services, type Service } from '../data/site';
import { requestService } from '../lib/scroll';
import { useIsDesktop } from '../lib/useMediaQuery';
import SectionHead from './ui/SectionHead';
import './Services.css';

const ease = [0.16, 1, 0.3, 1] as const;

function ServiceDetail({ service }: { service: Service }) {
  const Icon = service.icon;
  return (
    <div className="svc-detail">
      <Icon className="svc-watermark" aria-hidden="true" strokeWidth={1} />
      <div className="svc-detail-head">
        <span className="svc-detail-icon" aria-hidden="true">
          <Icon size={26} strokeWidth={1.75} />
        </span>
        <h3 className="svc-detail-title">{service.title}</h3>
      </div>
      <p className="svc-detail-desc">{service.description}</p>

      <div className="svc-detail-cols">
        <div>
          <h4 className="svc-sub">What’s included</h4>
          <ul className="svc-includes">
            {service.includes.map((item) => (
              <li key={item}>
                <Check size={16} strokeWidth={2.25} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="svc-sub">Tools</h4>
          <ul className="svc-tools">
            {service.tools.map((tool) => (
              <li key={tool} className="tag">
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <button type="button" className="btn btn-primary btn-sm svc-cta" onClick={() => requestService(service.title)}>
        Ask about this service
      </button>
    </div>
  );
}

function ServiceTabs() {
  const [activeId, setActiveId] = useState(services[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = services.find((s) => s.id === activeId) ?? services[0];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = services.findIndex((s) => s.id === activeId);
    let next: number;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (index + 1) % services.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (index - 1 + services.length) % services.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = services.length - 1;
    else return;
    e.preventDefault();
    setActiveId(services[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="svc-tabs">
      <div className="svc-list" role="tablist" aria-label="Services" aria-orientation="vertical" onKeyDown={onKeyDown}>
        {services.map((s, i) => {
          const selected = s.id === activeId;
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`svc-tab-${s.id}`}
              aria-selected={selected}
              aria-controls="svc-panel"
              tabIndex={selected ? 0 : -1}
              className="svc-tab"
              onClick={() => setActiveId(s.id)}
            >
              {selected ? (
                <motion.span layoutId="svc-indicator" className="svc-tab-bg" transition={{ type: 'spring', stiffness: 400, damping: 36 }} />
              ) : null}
              <span className="svc-tab-icon" aria-hidden="true">
                <Icon size={19} strokeWidth={1.9} />
              </span>
              <span className="svc-tab-text">
                <span className="svc-tab-title">{s.title}</span>
                <span className="svc-tab-short">{s.short}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="svc-panel" role="tabpanel" id="svc-panel" aria-labelledby={`svc-tab-${active.id}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
            transition={{ duration: 0.4, ease }}
          >
            <ServiceDetail service={active} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ServiceAccordion() {
  const [openId, setOpenId] = useState<string | null>(services[0].id);

  return (
    <ul className="svc-acc">
      {services.map((s) => {
        const open = openId === s.id;
        const Icon = s.icon;
        return (
          <li key={s.id} className={`svc-acc-item ${open ? 'is-open' : ''}`}>
            <h3 className="svc-acc-heading">
              <button
                type="button"
                className="svc-acc-btn"
                id={`svc-acc-btn-${s.id}`}
                aria-expanded={open}
                aria-controls={`svc-acc-${s.id}`}
                onClick={() => setOpenId(open ? null : s.id)}
              >
                <span className="svc-tab-icon" aria-hidden="true">
                  <Icon size={19} strokeWidth={1.9} />
                </span>
                <span className="svc-tab-text">
                  <span className="svc-tab-title">{s.title}</span>
                  <span className="svc-tab-short">{s.short}</span>
                </span>
                <span className="svc-acc-sign" aria-hidden="true">
                  <Plus size={18} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  id={`svc-acc-${s.id}`}
                  role="region"
                  aria-labelledby={`svc-acc-btn-${s.id}`}
                  className="svc-acc-panel"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease }}
                >
                  <div className="svc-acc-inner">
                    <ServiceDetail service={s} />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

export default function Services() {
  const isDesktop = useIsDesktop();

  return (
    <section id="services" className="section services" aria-labelledby="services-title">
      <div className="container">
        <SectionHead
          id="services"
          title="What we do"
          intro="Everything under one roof: the people who design your product also build it, run it and look after it."
        />
        {isDesktop ? <ServiceTabs /> : <ServiceAccordion />}
      </div>
    </section>
  );
}
