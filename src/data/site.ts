/**
 * All of the website's content lives in this file.
 * Edit text, links and statuses here; the components read from it.
 *
 * Links: set `href` to a URL to make something clickable.
 * Leave `href` as null and the site shows it as "Coming soon".
 */
import {
  CodeXml,
  Database,
  BrainCircuit,
  Palette,
  Camera,
  GraduationCap,
  Calculator,
  LifeBuoy,
  type LucideIcon,
} from 'lucide-react';

import scrapeFlow640 from '../assets/images/lab-scrapeflow-640.webp';
import scrapeFlow1024 from '../assets/images/lab-scrapeflow-1024.webp';
import mahesh440 from '../assets/images/team-mahesh-440.webp';
import mahesh800 from '../assets/images/team-mahesh-800.webp';
import sumanth440 from '../assets/images/team-sumanth-440.webp';
import sumanth800 from '../assets/images/team-sumanth-800.webp';
import srinivas440 from '../assets/images/team-srinivas-440.webp';
import srinivas800 from '../assets/images/team-srinivas-800.webp';
import raja440 from '../assets/images/team-raja-440.webp';
import raja800 from '../assets/images/team-raja-800.webp';

export type ResponsiveImage = {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  alt: string;
};

/* ------------------------------------------------------------------ */
/* Company                                                             */
/* ------------------------------------------------------------------ */

export const company = {
  name: 'Infin8 Labs',
  tagline: 'Software, data and AI studio in Hyderabad.',
  email: 'infin8labs.support@gmail.com',
  phoneDisplay: '+91 88856 66478',
  phoneHref: 'tel:+918885666478',
  whatsappHref: 'https://wa.me/918885666478',
  location: 'Madhapur, Hyderabad, Telangana',
  mapHref: 'https://www.google.com/maps/search/?api=1&query=Madhapur%2C+Hyderabad%2C+Telangana',
  availability: 'Open for new projects',
};

/** Company social profiles. Add a URL when a profile goes live. */
export const socials: { label: string; href: string | null }[] = [
  { label: 'LinkedIn', href: null },
  { label: 'Instagram', href: null },
  { label: 'X (Twitter)', href: null },
  { label: 'GitHub', href: null },
];

export const navLinks = [
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Work' },
  { id: 'lab', label: 'Lab' },
  { id: 'clients', label: 'Clients' },
  { id: 'team', label: 'Team' },
] as const;

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export type Service = {
  id: string;
  title: string;
  short: string;
  description: string;
  includes: string[];
  tools: string[];
  icon: LucideIcon;
};

export const services: Service[] = [
  {
    id: 'software',
    title: 'Web & software',
    short: 'Custom web apps, portals and internal tools',
    description:
      'End-to-end software, from customer-facing web apps and enterprise portals to the scraping and automation tools that run quietly behind them.',
    includes: ['Web apps and admin portals', 'Company websites', 'Web scraping and automation tools', 'APIs and integrations'],
    tools: ['React', 'Vue.js', 'Node.js', 'Spring Boot', 'Django', 'REST APIs'],
    icon: CodeXml,
  },
  {
    id: 'data',
    title: 'Data engineering',
    short: 'Pipelines, warehouses and lakehouses',
    description:
      'We design data platforms that stay fast as they grow: streaming ingestion, medallion-style lakehouses and warehouses your dashboards can trust.',
    includes: ['Batch and streaming pipelines', 'Lakehouse and warehouse design', 'Database administration', 'Dashboards and reporting'],
    tools: ['Apache Spark', 'Databricks', 'Delta Lake', 'AWS S3', 'PostgreSQL', 'MySQL', 'Pandas'],
    icon: Database,
  },
  {
    id: 'ai',
    title: 'AI & automation',
    short: 'LLM workflows and agents that do real work',
    description:
      'Production integrations of ChatGPT, Gemini and agentic workflows that take repetitive work off your team, plus hands-on courses so they can run them.',
    includes: ['LLM-powered automation pipelines', 'Agentic workflows', 'Chat assistants on your own data', 'AI courses for teams'],
    tools: ['OpenAI', 'Gemini', 'Python', 'Agent frameworks'],
    icon: BrainCircuit,
  },
  {
    id: 'design',
    title: 'Design & multimedia',
    short: 'Brand, UI and video that look the part',
    description:
      'Interface design, branding and content that make a business look as good as it works: from website UI to event posters and motion graphics.',
    includes: ['UI/UX and website design', 'Branding and templates', 'Video production and motion graphics', 'Social media creatives'],
    tools: ['UI/UX', 'Canva', 'Video editing', 'Motion graphics'],
    icon: Palette,
  },
  {
    id: 'photobooth',
    title: 'Photo booths',
    short: 'Snap On Wheels for events and fests',
    description:
      'A fully automated photo booth for weddings, college fests and corporate events, with instant prints, digital sharing and branded overlays.',
    includes: ['Automated booth setup', 'Instant prints', 'Digital sharing', 'Branded overlays'],
    tools: ['Snap On Wheels'],
    icon: Camera,
  },
  {
    id: 'training',
    title: 'Training',
    short: 'Career-ready courses in code and AI',
    description:
      'Industry-aligned courses that take learners from fundamentals to building real projects, taught by people who ship software every day.',
    includes: ['Python and Java', 'HTML and web fundamentals', 'Django, Spring Boot and REST APIs', 'ChatGPT, Gemini and agentic AI'],
    tools: ['Python', 'Java', 'Django', 'Spring Boot', 'OpenAI'],
    icon: GraduationCap,
  },
  {
    id: 'finance',
    title: 'Finance & Tally',
    short: 'Bookkeeping, filings and Tally training',
    description:
      'Bookkeeping, GST and income tax filing, and government applications handled with full documentation, plus training on the tools your accounts team uses.',
    includes: ['Bookkeeping', 'GST and income tax returns', 'PMEGP and MSME applications', 'Tally and Excel training'],
    tools: ['Tally', 'Excel', 'GST portal'],
    icon: Calculator,
  },
  {
    id: 'support',
    title: 'Support',
    short: 'We stay on after launch',
    description:
      'Responsive technical support once you are live: we fix issues, answer questions and keep things running so your team can focus on the business.',
    includes: ['Bug fixes and monitoring', 'Updates and maintenance', 'Help for your team', 'Hosting and deployment'],
    tools: ['Vercel', 'AWS', 'GitHub'],
    icon: LifeBuoy,
  },
];

/** Tools strip under the hero. */
export const tools = [
  'Apache Spark',
  'Databricks',
  'Delta Lake',
  'AWS',
  'Python',
  'PostgreSQL',
  'MySQL',
  'React',
  'Node.js',
  'Java',
  'Spring Boot',
  'Django',
  'Vue.js',
  'OpenAI',
  'Gemini',
  'Tally',
  'Canva',
];

/* ------------------------------------------------------------------ */
/* Work: live projects                                                  */
/* ------------------------------------------------------------------ */

export type Project = {
  id: string;
  name: string;
  category: string;
  description: string;
  highlights: string[];
  href: string | null;
  domain: string;
  /** Glow colour behind the screenshots, taken from the project's own brand. */
  accent: string;
  screens: { desktop: ResponsiveImage; phone: ResponsiveImage };
};

/*
 * Screenshots of each live site, captured at 1440×900 (desktop) and
 * 390×844 @2x (phone). Files: src/assets/images/work/<id>-desktop-<w>.webp
 * and <id>-phone-<w>.webp. Re-capture them when a site changes.
 */
const shots = import.meta.glob<string>('../assets/images/work/*.webp', { eager: true, import: 'default' });
const shot = (file: string) => shots[`../assets/images/work/${file}.webp`];

function screens(id: string, desktopAlt: string, phoneAlt = '') {
  return {
    desktop: {
      src: shot(`${id}-desktop-1440`),
      srcSet: `${shot(`${id}-desktop-720`)} 720w, ${shot(`${id}-desktop-1440`)} 1440w`,
      width: 1440,
      height: 900,
      alt: desktopAlt,
    },
    phone: {
      src: shot(`${id}-phone-600`),
      srcSet: `${shot(`${id}-phone-300`)} 300w, ${shot(`${id}-phone-600`)} 600w`,
      width: 600,
      height: 1298,
      // Empty when the phone repeats the desktop page, so screen readers hear it once.
      alt: phoneAlt,
    },
  };
}

export const projects: Project[] = [
  {
    id: 'snaponwheels',
    name: 'SnapOnWheels',
    category: 'Photo booth platform',
    description:
      'A fully automated photo booth product for weddings, parties and college fests. Guests get instant prints and a digital copy; hosts get overlays in their own branding.',
    highlights: ['Instant prints', 'Digital sharing', 'Branded overlays', 'Online booking'],
    href: 'https://snaponwheels.in/',
    domain: 'snaponwheels.in',
    accent: '#3BB8E6',
    screens: screens('snaponwheels', 'SnapOnWheels home page: “Memory that never expires” beside a photo booth print strip'),
  },
  {
    id: 'tenent',
    name: 'Tenent',
    category: 'PG and hostel finder',
    description:
      'A rental marketplace for PGs and hostels in Hyderabad. Students and new joiners compare real photos, rent per bed and every charge, then call the owner directly, with no brokers.',
    highlights: ['Verified listings', 'Short stays from ₹250/day', 'Free owner listings', 'Telugu and Hindi'],
    href: 'https://tenent.jntuhostelkhastalu.workers.dev/',
    domain: 'tenent.jntuhostelkhastalu.workers.dev',
    accent: '#22A06B',
    screens: screens('tenent', 'Tenent home page: a PG search form beside a board of beds free today in each area'),
  },
  {
    id: 'akshayaseva',
    name: 'Akshayaseva',
    category: 'Community food sharing',
    description:
      'A neighbourhood board for sharing surplus food and annadanam. People post notices on a live map and arrange pickups over chat, and students can ask a volunteer to be their exam scribe.',
    highlights: ['Live area map', 'Pickup chat', 'NGO and donor alerts', 'Scribe support'],
    href: 'https://akshayapatra.jntuhostelkhastalu.workers.dev/',
    domain: 'akshayapatra.jntuhostelkhastalu.workers.dev',
    accent: '#E5813A',
    screens: screens(
      'akshayaseva',
      'Akshayaseva home page: “Share a meal. Support a neighbour.” with shortcuts to free meals, annadanam, NGOs and scribe support',
    ),
  },
  {
    id: 'snaponn',
    name: 'SnapOnn',
    category: 'Photo session booking',
    description:
      'Online booking for SnapOnWheels’ studio. Customers choose a passport photo session with AI-assisted alignment and eight prints, then pay ₹99 by card or UPI in a few taps.',
    highlights: ['Passport photo sessions', 'AI-assisted alignment', 'Card and UPI payments', 'On-spot printing'],
    href: 'https://snaponn.vercel.app/',
    domain: 'snaponn.vercel.app',
    accent: '#D4A72C',
    screens: screens(
      'snaponn',
      'SnapOnn home page: “Capture Life’s Finest Moments” with a button to book a photo session',
      'SnapOnn checkout on a phone: a ₹99 passport photo session, payable by card or UPI',
    ),
  },
  {
    id: 'mm',
    name: 'MM Website',
    category: 'Personal portfolio',
    description:
      'A portfolio for a data engineer who also ships products: live and in-progress work, the full tech stack, experience, clients and team, with a quick-jump menu to any section.',
    highlights: ['Live work tracker', 'Quick-jump menu', 'Dark and light themes', 'Responsive build'],
    href: 'https://mm-website-gules.vercel.app/',
    domain: 'mm-website-gules.vercel.app',
    accent: '#6D7CFF',
    screens: screens('mm', 'Mahesh Madduluri’s portfolio home page: name, role and a portrait on a dark background'),
  },
];

/* ------------------------------------------------------------------ */
/* Lab: what we are building now and next                              */
/* ------------------------------------------------------------------ */

export const labFeature = {
  name: 'ScrapeFlow Analytics',
  status: 'In development',
  description:
    'A control room for web scraping: schedule product and price scrapers, watch every job run, and see extraction rates and failures before they cost you data.',
  highlights: ['Scheduled scraping jobs', 'Live job health', 'Extraction and error rates', 'Pipeline to your warehouse'],
  href: null as string | null,
  image: {
    src: scrapeFlow1024,
    srcSet: `${scrapeFlow640} 640w, ${scrapeFlow1024} 1024w`,
    width: 1024,
    height: 1024,
    alt: 'ScrapeFlow Analytics dashboard with data points scraped, active jobs and pipeline charts',
  } satisfies ResponsiveImage,
};

export type RoadmapItem = {
  phase: 'Now' | 'Next' | 'Later';
  name: string;
  description: string;
  href: string | null;
};

export const roadmap: RoadmapItem[] = [
  {
    phase: 'Now',
    name: 'ScrapeFlow Analytics',
    description: 'Scraping control room with job health and data quality in one view.',
    href: null,
  },
  {
    phase: 'Next',
    name: 'Learning portal',
    description: 'An online home for our Python, Java, web development and AI courses.',
    href: null,
  },
  {
    phase: 'Next',
    name: 'AI automation kits',
    description: 'Ready-made ChatGPT and Gemini workflows that small businesses can switch on.',
    href: null,
  },
  {
    phase: 'Later',
    name: 'Lakehouse starter',
    description: 'Spark and Delta Lake pipeline templates with bronze, silver and gold layers.',
    href: null,
  },
];

/* ------------------------------------------------------------------ */
/* Clients                                                              */
/* ------------------------------------------------------------------ */

export type Client = {
  name: string;
  sector: string;
  delivered: string;
  description: string;
  tags: string[];
};

export const clients: Client[] = [
  {
    name: 'Digiwood Technologies',
    sector: 'Technology',
    delivered: 'Bank analytics platform',
    description:
      'A bank analytics application with real-time dashboards and secure JWT sign-in, on a data warehouse built with Pandas and PostgreSQL.',
    tags: ['Real-time dashboards', 'JWT authentication', 'PostgreSQL warehouse'],
  },
  {
    name: 'Koteswarao (CA)',
    sector: 'Chartered accountancy',
    delivered: 'Financial data scraping',
    description:
      'An automated web scraping model for financial data, plus data processing and reporting projects that turned raw numbers into decisions.',
    tags: ['Web scraping', 'Data processing', 'Reporting'],
  },
  {
    name: 'Nipun IT',
    sector: 'IT services',
    delivered: 'Database administration',
    description:
      'Day-to-day MySQL administration, schema migrations, content changes and a data architecture designed for growing workloads.',
    tags: ['MySQL', 'Schema migrations', 'Data architecture'],
  },
  {
    name: 'Kumar (CA)',
    sector: 'Chartered accountancy',
    delivered: 'Government filings',
    description:
      'End-to-end applications on government platforms, from PMEGP and MSME registration to GST and income tax filing, with full documentation.',
    tags: ['PMEGP', 'MSME', 'GST', 'Income tax'],
  },
  {
    name: 'Sun Shine School',
    sector: 'Education',
    delivered: 'Brand and social design',
    description:
      'Canva designs, custom templates, event posters and social media creatives that gave the school one consistent identity.',
    tags: ['Canva templates', 'Event posters', 'Social media'],
  },
  {
    name: 'Dhatre Academy',
    sector: 'Education',
    delivered: 'Training and curriculum',
    description:
      'Subject training across several disciplines, plus curriculum consulting to strengthen the institute’s courses and student outcomes.',
    tags: ['Subject training', 'Curriculum consulting'],
  },
];

/* ------------------------------------------------------------------ */
/* Process                                                              */
/* ------------------------------------------------------------------ */

export const process = [
  {
    title: 'Talk it through',
    description: 'A call to understand what you need, who will use it and by when.',
  },
  {
    title: 'Plan and design',
    description: 'We agree scope, cost and screens before any code is written.',
  },
  {
    title: 'Build in the open',
    description: 'You see working builds as we go, so there are no surprises at the end.',
  },
  {
    title: 'Launch and support',
    description: 'We deploy, hand over, train your team and stay on for fixes.',
  },
];

/* ------------------------------------------------------------------ */
/* Team                                                                 */
/* ------------------------------------------------------------------ */

export type Member = {
  name: string;
  role: string;
  bio: string;
  linkedin: string;
  image: ResponsiveImage;
};

const portrait = (small: string, large: string, alt: string): ResponsiveImage => ({
  src: large,
  srcSet: `${small} 440w, ${large} 800w`,
  width: 800,
  height: 985,
  alt,
});

export const team: Member[] = [
  {
    name: 'Mahesh Madduluri',
    role: 'Full-stack developer & data engineer',
    bio: 'Builds Spark, Databricks and Delta Lake platforms on AWS: medallion pipelines, streaming ingestion and the full-stack apps on top.',
    linkedin: 'https://www.linkedin.com/in/mahesh-madduluri-8b0149317/',
    image: portrait(mahesh440, mahesh800, 'Portrait of Mahesh Madduluri'),
  },
  {
    name: 'Sumanth Madduluri',
    role: 'Full-stack developer & data engineer',
    bio: 'Works across front end and back end, and leads digital marketing, brand strategy, client relations and business development.',
    linkedin: 'https://www.linkedin.com/in/sumanth-madduluri-a30b8b24b/',
    image: portrait(sumanth440, sumanth800, 'Portrait of Sumanth Madduluri'),
  },
  {
    name: 'Kammineni Srinivas',
    role: 'Java full-stack developer',
    bio: 'Two-plus years building scalable back ends and clean front ends for AdTech and SaaS with Spring Boot, MySQL, Vue.js and AWS.',
    linkedin: 'https://www.linkedin.com/in/kamminenisrinivas/',
    image: portrait(srinivas440, srinivas800, 'Portrait of Kammineni Srinivas'),
  },
  {
    name: 'Raja Gopi Koilakuntla',
    role: 'Finance consultant',
    bio: 'Finance professional grounded in planning and analysis, financial reporting, strategic planning, budgeting and forecasting.',
    linkedin: 'https://www.linkedin.com/in/raja-gopi-koilakunta-68a823218/',
    image: portrait(raja440, raja800, 'Portrait of Raja Gopi Koilakuntla'),
  },
];
