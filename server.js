import express from 'express';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.set('trust proxy', true);
app.use(express.json({ limit: '20kb' }));

const PORT = process.env.PORT || 5000;

const COMPANY = {
  name: 'Infin8 Labs',
  email: 'infin8labs.support@gmail.com',
  phone: '+91 88856 66478',
  whatsapp: 'https://wa.me/918885666478',
};

const LIMITS = { name: 100, email: 200, phone: 30, message: 5000, service: 60, services: 10 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Escape text before it goes into email HTML, so visitors can't inject markup. */
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const nl2br = (value) => escapeHtml(value).replace(/\r?\n/g, '<br />');
const oneLine = (value) => String(value).replace(/[\r\n]+/g, ' ').trim();

// Simple per-IP rate limit: 5 messages per 10 minutes per server instance.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

app.post('/api/contact', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const name = typeof body.name === 'string' ? oneLine(body.name) : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? oneLine(body.phone) : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const website = typeof body.website === 'string' ? body.website.trim() : '';
  const services = Array.isArray(body.services)
    ? body.services
        .filter((s) => typeof s === 'string' && s.trim())
        .slice(0, LIMITS.services)
        .map((s) => oneLine(s).slice(0, LIMITS.service))
    : [];

  // Spam trap: real visitors never see this field. Pretend it worked.
  if (website) {
    return res.status(200).json({ message: 'Message sent.' });
  }

  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email and project details are required.' });
  }
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) {
    return res.status(400).json({ message: 'That email address doesn’t look right.' });
  }
  if (name.length > LIMITS.name || phone.length > LIMITS.phone || message.length > LIMITS.message) {
    return res.status(400).json({ message: 'One of the fields is too long. Shorten it and try again.' });
  }

  const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
  if (rateLimited(String(ip))) {
    return res.status(429).json({ message: 'Too many messages from this connection. Wait a few minutes.' });
  }

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.SMTP_SEND_TO) {
    console.error('Missing environment variables:', {
      SMTP_USER: !!process.env.SMTP_USER,
      SMTP_PASS: !!process.env.SMTP_PASS,
      SMTP_SEND_TO: !!process.env.SMTP_SEND_TO,
    });
    return res.status(500).json({ message: 'The email service isn’t configured yet.' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const safe = {
    name: escapeHtml(name),
    email: escapeHtml(email),
    phone: escapeHtml(phone),
    message: nl2br(message),
    services: services.map(escapeHtml).join(', '),
  };

  const shareHref =
    `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Re: your enquiry to Infin8 Labs')}` +
    `&body=${encodeURIComponent(
      `Hi ${name},\n\nIf you'd like to reach me directly, you can use the details below:\n\n` +
        `Phone: +91 8885666478\nEmail: maddulurimahesh128@gmail.com\n` +
        `LinkedIn: https://www.linkedin.com/in/mahesh-madduluri-8b0149317\nWhatsApp: https://wa.me/918885666478`,
    )}`;

  const htmlToTeam = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #062a30;">
      <h2 style="color: #0a7480; margin: 0 0 12px;">New enquiry from the website</h2>
      <p><strong>Name:</strong> ${safe.name}</p>
      <p><strong>Email:</strong> <a href="mailto:${encodeURIComponent(email)}" style="color: #0a7480;">${safe.email}</a></p>
      ${phone ? `<p><strong>Phone:</strong> ${safe.phone}</p>` : ''}
      ${services.length ? `<p><strong>Interested in:</strong> ${safe.services}</p>` : ''}
      <p><strong>Project details:</strong><br />${safe.message}</p>
      <hr style="border: 0; border-top: 1px solid #dbe7e5;" />
      <p style="color: #5e797c; font-size: 13px;">Received ${escapeHtml(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }))} IST</p>
      <a href="${shareHref}" style="display: inline-block; padding: 10px 20px; background-color: #0a7480; color: #ffffff; text-decoration: none; border-radius: 999px;">
        Reply with my contact details
      </a>
    </div>
  `;

  const htmlToSender = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #062a30;">
      <h2 style="color: #0a7480; margin: 0 0 12px;">Thanks for contacting ${COMPANY.name}</h2>
      <p>Hello ${safe.name},</p>
      <p>We’ve received your message and will get back to you shortly. Here’s a copy of what you sent:</p>
      ${services.length ? `<p><strong>Interested in:</strong> ${safe.services}</p>` : ''}
      <blockquote style="margin: 0; padding: 12px 16px; background: #eef5f4; border-left: 3px solid #0a7480; border-radius: 6px;">${safe.message}</blockquote>
      <p style="margin-top: 20px;">Need us sooner? Call <a href="tel:+918885666478" style="color: #0a7480;">${COMPANY.phone}</a>
        or message us on <a href="${COMPANY.whatsapp}" style="color: #0a7480;">WhatsApp</a>.</p>
      <p style="color: #5e797c; font-size: 12px; margin-top: 24px;">${COMPANY.name} · Madhapur, Hyderabad</p>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"${COMPANY.name} website" <${process.env.SMTP_USER}>`,
      to: process.env.SMTP_SEND_TO,
      replyTo: email,
      subject: oneLine(`New enquiry from ${name}`).slice(0, 150),
      html: htmlToTeam,
    });

    await transporter.sendMail({
      from: `"${COMPANY.name}" <${process.env.SMTP_USER}>`,
      to: email,
      replyTo: COMPANY.email,
      subject: `Thanks for contacting ${COMPANY.name}`,
      html: htmlToSender,
    });

    res.status(200).json({ message: 'Message sent.' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(502).json({ message: 'Our email service didn’t respond.' });
  }
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`Email backend running on http://localhost:${PORT}`);
  });
}

export default app;
