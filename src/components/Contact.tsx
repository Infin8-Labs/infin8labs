import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, CircleAlert, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { company, services } from '../data/site';
import { SELECT_SERVICE_EVENT } from '../lib/scroll';
import { useReducedMotionPref } from '../lib/useMediaQuery';
import RevealText from './ui/RevealText';
import './Contact.css';

const EASE = [0.16, 1, 0.3, 1] as const;

/** A Bernoulli lemniscate (the ∞ in the logo) as an SVG path, starting and ending at its crossing. */
function lemniscate(cx: number, cy: number, a: number, steps = 120) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = Math.PI / 2 + (i / steps) * Math.PI * 2;
    const s = Math.sin(t);
    const c = Math.cos(t);
    const k = 1 + s * s;
    d += `${i ? 'L' : 'M'}${(cx + (a * c) / k).toFixed(2)} ${(cy + (a * s * c) / k).toFixed(2)}`;
  }
  return d;
}

const SENDING_LOOP = lemniscate(12, 6, 10.5, 72);
const SENT_LOOP = lemniscate(140, 78, 108);

// Squares that burst from the crossing when the message lands.
const BURST = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + (i % 2 ? 0.2 : -0.08);
  const dist = 50 + (i % 3) * 13;
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist * 0.78,
    size: i % 3 === 0 ? 5 : 3.5,
    kelp: i % 2 === 0,
    rotate: (i % 2 ? 1 : -1) * (90 + i * 12),
  };
});

const LAND = 0.95; // when the travelling message reaches the centre

/** The sent animation: the ∞ draws itself, a message runs along it and lands as a tick. */
function SentMark({ still }: { still: boolean }) {
  return (
    <svg className="sent-mark" viewBox="0 0 280 156" aria-hidden="true" data-testid="sent-mark">
      <defs>
        <linearGradient id="sent-grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--teal)' }} />
          <stop offset="1" style={{ stopColor: 'var(--kelp)' }} />
        </linearGradient>
      </defs>

      <motion.path
        className="sent-loop"
        d={SENT_LOOP}
        stroke="url(#sent-grad)"
        initial={still ? false : { pathLength: 0, opacity: 1 }}
        animate={{ pathLength: 1, opacity: 0.3 }}
        transition={{
          pathLength: { duration: 0.85, delay: 0.1, ease: [0.65, 0, 0.35, 1] },
          opacity: { duration: 0.6, delay: LAND + 0.1 },
        }}
      />

      {still ? null : (
        <>
          <motion.path
            className="sent-comet"
            d={SENT_LOOP}
            initial={{ pathLength: 0.12, pathOffset: 0, opacity: 0 }}
            animate={{ pathOffset: 0.88, opacity: [0, 1, 1, 0] }}
            transition={{
              pathOffset: { duration: 0.85, delay: 0.1, ease: [0.65, 0, 0.35, 1] },
              opacity: { duration: 0.9, delay: 0.1, times: [0, 0.1, 0.9, 1] },
            }}
          />
          <motion.circle
            className="sent-ring"
            cx={140}
            cy={78}
            initial={{ r: 22, opacity: 0 }}
            animate={{ r: 76, opacity: [0, 0.6, 0] }}
            transition={{ duration: 0.9, delay: LAND, ease: 'easeOut' }}
          />
          {BURST.map((p, i) => (
            <motion.rect
              key={i}
              className={p.kelp ? 'sent-bit is-kelp' : 'sent-bit'}
              x={140 - p.size / 2}
              y={78 - p.size / 2}
              width={p.size}
              height={p.size}
              rx={0.8}
              initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
              animate={{ x: p.x, y: p.y, opacity: [0, 1, 0], scale: [0.4, 1, 0.6], rotate: p.rotate }}
              transition={{ duration: 1, delay: LAND + 0.03, ease: EASE }}
            />
          ))}
        </>
      )}

      <motion.g
        initial={still ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 16, delay: LAND }}
      >
        <circle className="sent-badge" cx={140} cy={78} r={24} />
        <motion.path
          className="sent-check"
          d="M128.5 78.5l8 8 15-16.5"
          initial={still ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.36, delay: LAND + 0.2, ease: 'easeOut' }}
        />
      </motion.g>
    </svg>
  );
}

type Field = 'name' | 'email' | 'phone' | 'message';
type Errors = Partial<Record<Field, string>>;
type Status = 'idle' | 'sending' | 'sent' | 'error';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(form: typeof EMPTY): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = 'Enter your name.';
  if (!form.email.trim()) errors.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Enter an email address like name@company.com.';
  if (form.phone.trim() && !/^[+\d][\d\s()-]{6,19}$/.test(form.phone.trim()))
    errors.phone = 'Enter a phone number using digits, spaces or +.';
  if (!form.message.trim()) errors.message = 'Tell us a little about the project.';
  else if (form.message.trim().length < 10) errors.message = 'Add a few more details so we can reply properly.';
  return errors;
}

const channels = [
  { icon: Mail, label: 'Email', value: company.email, href: `mailto:${company.email}`, external: false },
  { icon: Phone, label: 'Call', value: company.phoneDisplay, href: company.phoneHref, external: false },
  { icon: MessageCircle, label: 'WhatsApp', value: 'Chat with us', href: company.whatsappHref, external: true },
  { icon: MapPin, label: 'Visit', value: company.location, href: company.mapHref, external: true },
];

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [selected, setSelected] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState('');
  const [sentTo, setSentTo] = useState({ name: '', email: '' });
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionPref();

  // The card glides between the form's height and the success view's height
  // instead of snapping. Small changes (an error line, resizing the textarea) follow at once.
  const bodyRef = useRef<HTMLDivElement>(null);
  const [body, setBody] = useState<{ height: number | 'auto'; glide: boolean }>({ height: 'auto', glide: false });
  useEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    let last = el.offsetHeight;
    const ro = new ResizeObserver(() => {
      const next = el.offsetHeight;
      const glide = Math.abs(next - last) > 60;
      last = next;
      setBody({ height: next, glide });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // "Ask about this service" buttons elsewhere on the page preselect a chip.
  useEffect(() => {
    const onSelect = (e: Event) => {
      const title = (e as CustomEvent<string>).detail;
      if (status === 'sent') setStatus('idle');
      setSelected((prev) => (prev.includes(title) ? prev : [...prev, title]));
    };
    window.addEventListener(SELECT_SERVICE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_SERVICE_EVENT, onSelect);
  }, [status]);

  // The form and the success view swap after an exit animation, so focus each one
  // the moment it mounts: keyboard and screen reader users never land on the page body.
  const returnToForm = useRef(false);
  const successMounted = useCallback((el: HTMLDivElement | null) => {
    successRef.current = el;
    el?.focus({ preventScroll: true });
  }, []);
  const formMounted = useCallback((el: HTMLFormElement | null) => {
    formRef.current = el;
    if (el && returnToForm.current) {
      returnToForm.current = false;
      el.querySelector<HTMLElement>('[name="name"]')?.focus({ preventScroll: true });
    }
  }, []);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (submitted) setErrors(validate(next));
  };

  const toggle = (title: string) =>
    setSelected((prev) => (prev.includes(title) ? prev.filter((t) => t !== title) : [...prev, title]));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(form);
    setErrors(found);
    const first = (Object.keys(found) as Field[])[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus('sending');
    setServerError('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
          services: selected,
          website: form.website,
        }),
      });
      let data: { message?: string } = {};
      try {
        data = await res.json();
      } catch {
        /* non-JSON response */
      }
      if (!res.ok) throw new Error(data.message || `The server answered with an error (${res.status}).`);

      setSentTo({ name: form.name.trim().split(' ')[0], email: form.email.trim() });
      setForm(EMPTY);
      setSelected([]);
      setSubmitted(false);
      setErrors({});
      setStatus('sent');
    } catch (err) {
      const msg = err instanceof TypeError ? 'We couldn’t reach the server. Check your connection.' : (err as Error).message;
      setServerError(msg);
      setStatus('error');
    }
  };

  const fieldProps = (name: Field) => ({
    id: `contact-${name}`,
    name,
    value: form[name],
    onChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `contact-${name}-error` : undefined,
    disabled: status === 'sending',
  });

  const errorText = (name: Field) => (
    <AnimatePresence initial={false}>
      {errors[name] ? (
        <motion.p
          key={errors[name]}
          id={`contact-${name}-error`}
          className="field-error"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <CircleAlert size={14} aria-hidden="true" />
          {errors[name]}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="contact-glow" aria-hidden="true" />
      <div className="container contact-grid">
        <div className="contact-intro">
          <h2 className="contact-title" id="contact-title">
            <RevealText text="Tell us what you want to build." />
          </h2>
          <p className="contact-lede">
            Share a few lines about the project and we’ll get back to you by email with next steps. Prefer to talk? Call or
            WhatsApp us.
          </p>

          <ul className="contact-channels">
            {channels.map(({ icon: Icon, label, value, href, external }) => (
              <li key={label}>
                <a
                  href={href}
                  className="channel"
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className="channel-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <span className="channel-text">
                    <span className="channel-label">{label}</span>
                    <span className="channel-value">{value}</span>
                  </span>
                  <ArrowUpRight className="channel-arrow" size={18} aria-hidden="true" />
                  {external ? <span className="visually-hidden"> (opens in a new tab)</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="contact-card">
          <motion.div
            className="contact-card-body"
            initial={false}
            animate={{ height: body.height }}
            transition={{ duration: body.glide && !reduce ? 0.6 : 0, ease: EASE }}
          >
            <div className="contact-card-measure" ref={bodyRef}>
              <AnimatePresence mode="wait" initial={false}>
                {status === 'sent' ? (
                  <motion.div
                    key="sent"
                    ref={successMounted}
                    tabIndex={-1}
                    className="contact-success"
                    role="status"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.3 }}
                  >
                    <SentMark still={reduce} />
                    <motion.h3
                      initial={reduce ? false : { opacity: 0, y: 16, filter: 'blur(6px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ duration: 0.6, delay: LAND + 0.15, ease: EASE }}
                    >
                      Message sent
                    </motion.h3>
                    <motion.p
                      initial={reduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: LAND + 0.28, ease: EASE }}
                    >
                      Thanks{sentTo.name ? `, ${sentTo.name}` : ''}. A confirmation is on its way to <strong>{sentTo.email}</strong>,
                      and we’ll reply from {company.email}.
                    </motion.p>
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: LAND + 0.42, ease: EASE }}
                    >
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          returnToForm.current = true;
                          setStatus('idle');
                        }}
                      >
                        Send another message
                      </button>
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    ref={formMounted}
                    className="contact-form"
                    noValidate
                    onSubmit={onSubmit}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                    transition={{ duration: 0.32, ease: EASE }}
                    aria-describedby={status === 'error' ? 'contact-server-error' : undefined}
                  >
                    <fieldset className="chips-field" disabled={status === 'sending'}>
                      <legend>
                        What do you need help with? <span className="optional">Optional</span>
                      </legend>
                      <div className="chips">
                        {services.map((s) => {
                          const on = selected.includes(s.title);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              className={`chip ${on ? 'is-on' : ''}`}
                              aria-pressed={on}
                              onClick={() => toggle(s.title)}
                            >
                              <span className="chip-check" aria-hidden="true">
                                <Check size={13} strokeWidth={3} />
                              </span>
                              {s.title}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <div className="field-row">
                      <div className="field">
                        <label htmlFor="contact-name">Name</label>
                        <input type="text" autoComplete="name" placeholder="Your name" {...fieldProps('name')} />
                        {errorText('name')}
                      </div>
                      <div className="field">
                        <label htmlFor="contact-email">Email</label>
                        <input
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          placeholder="you@company.com"
                          {...fieldProps('email')}
                        />
                        {errorText('email')}
                      </div>
                    </div>

                    <div className="field">
                      <label htmlFor="contact-phone">
                        Phone <span className="optional">Optional</span>
                      </label>
                      <input type="tel" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" {...fieldProps('phone')} />
                      {errorText('phone')}
                    </div>

                    <div className="field">
                      <label htmlFor="contact-message">Project details</label>
                      <textarea
                        rows={5}
                        placeholder="What are you building, who is it for, and when do you need it?"
                        {...fieldProps('message')}
                      />
                      {errorText('message')}
                    </div>

                    {/* Spam trap: hidden from people, filled in by bots. */}
                    <div className="hp-field" aria-hidden="true">
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={onChange}
                      />
                    </div>

                    <AnimatePresence initial={false}>
                      {status === 'error' ? (
                        <motion.p
                          id="contact-server-error"
                          className="form-error"
                          role="alert"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <CircleAlert size={16} aria-hidden="true" />
                          <span>
                            Your message didn’t send. {serverError} Try again, or email us at{' '}
                            <a href={`mailto:${company.email}`}>{company.email}</a>.
                          </span>
                        </motion.p>
                      ) : null}
                    </AnimatePresence>

                    <button type="submit" className="btn btn-primary submit-btn" disabled={status === 'sending'}>
                      {status === 'sending' ? (
                        <>
                          <svg className="sending-loop" viewBox="0 0 24 12" aria-hidden="true">
                            <path className="sending-track" d={SENDING_LOOP} />
                            <path className="sending-runner" d={SENDING_LOOP} pathLength={1} />
                          </svg>
                          Sending…
                        </>
                      ) : (
                        'Send message'
                      )}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
