import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { company, navLinks, services, socials } from '../data/site';
import './Footer.css';

/** Build an SVG path for an offset lane of a Bernoulli lemniscate. */
function lanePath(offset: number, cx = 500, cy = 185, a = 430, steps = 240) {
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const s = Math.sin(t);
    const c = Math.cos(t);
    const d = 1 + s * s;
    const x = c / d;
    const y = (s * c) / d;
    const t2 = t + 0.001;
    const s2 = Math.sin(t2);
    const c2 = Math.cos(t2);
    const d2 = 1 + s2 * s2;
    const tx = c2 / d2 - x;
    const ty = (s2 * c2) / d2 - y;
    const len = Math.hypot(tx, ty) || 1;
    const th = 0.3 + 0.7 * Math.abs(c);
    const px = cx + a * x + (-ty / len) * offset * a * th;
    const py = cy + a * y + (tx / len) * offset * a * th;
    pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

const LANES = [-0.08, -0.04, 0, 0.04, 0.08].map((o) => ({ o, d: lanePath(o) }));

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <a href="#top" className="footer-logo" aria-label="Infin8 Labs, back to top">
            <img src="/logo-text.png" alt="" width={500} height={120} className="logo-on-dark" />
            <img src="/logo-text1.png" alt="" width={500} height={120} className="logo-on-light" />
          </a>
          <p className="footer-tagline">{company.tagline}</p>
          <p className="status footer-status">
            <span className="status-dot" aria-hidden="true" />
            {company.availability}
          </p>
        </div>

        <nav className="footer-cols" aria-label="Footer">
          <div>
            <h2 className="footer-h">Explore</h2>
            <ul>
              {[...navLinks, { id: 'contact', label: 'Contact' }].map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer-h">Services</h2>
            <ul>
              {services.slice(0, 6).map((s) => (
                <li key={s.id}>
                  <a href="#services">{s.title}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="footer-h">Get in touch</h2>
            <ul>
              <li>
                <a href={`mailto:${company.email}`} className="footer-break">
                  {company.email}
                </a>
              </li>
              <li>
                <a href={company.phoneHref}>{company.phoneDisplay}</a>
              </li>
              <li>
                <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </li>
              <li className="footer-muted">{company.location}</li>
            </ul>
          </div>

          <div>
            <h2 className="footer-h">Follow</h2>
            <ul>
              {socials.map((s) =>
                s.href ? (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.label} <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  </li>
                ) : (
                  <li key={s.label} className="footer-soon" data-testid="social-soon">
                    {s.label}
                    <span className="soon-badge">Coming soon</span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </nav>
      </div>

      <div className="container footer-mark" aria-hidden="true">
        <svg viewBox="0 0 1000 370" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="footer-grad" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="var(--brand-deep)" />
              <stop offset="0.5" stopColor="var(--brand-lagoon)" />
              <stop offset="1" stopColor="var(--brand-kelp)" />
            </linearGradient>
          </defs>
          {LANES.map(({ o, d }) => (
            <path key={o} d={d} className={o === 0 ? 'lane lane-flow' : 'lane'} stroke="url(#footer-grad)" />
          ))}
        </svg>
      </div>

      <div className="container footer-bottom">
        <p>
          © {year} {company.name}. All rights reserved.
        </p>
        <a href="#top" className="footer-top-link">
          Back to top <ArrowUp size={15} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
