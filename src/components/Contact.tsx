import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, CircleAlert, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { company, services } from '../data/site';
import { SELECT_SERVICE_EVENT } from '../lib/scroll';
import RevealText from './ui/RevealText';
import './Contact.css';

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

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus({ preventScroll: true });
  }, [status]);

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
          <AnimatePresence mode="wait" initial={false}>
            {status === 'sent' ? (
              <motion.div
                key="sent"
                ref={successRef}
                tabIndex={-1}
                className="contact-success"
                role="status"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <svg className="success-mark" viewBox="0 0 64 64" aria-hidden="true">
                  <motion.circle
                    cx="32"
                    cy="32"
                    r="29"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  />
                  <motion.path
                    d="M20 33.5l8 8 16-17"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, delay: 0.55, ease: 'easeOut' }}
                  />
                </svg>
                <h3>Message sent</h3>
                <p>
                  Thanks{sentTo.name ? `, ${sentTo.name}` : ''}. A confirmation is on its way to <strong>{sentTo.email}</strong>,
                  and we’ll reply from {company.email}.
                </p>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStatus('idle')}>
                  Send another message
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                ref={formRef}
                className="contact-form"
                noValidate
                onSubmit={onSubmit}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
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
                      <span className="spinner" aria-hidden="true" />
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
      </div>
    </section>
  );
}
