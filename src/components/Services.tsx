import { useState, useEffect } from 'react';
import './Services.css';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, Aperture, Headphones, BookOpen, Sparkles, DollarSign, PenTool, Users } from 'lucide-react';

const services = [
  {
    title: "Project Development",
    description: "End-to-end software solutions — from custom web applications and enterprise portals to intelligent web scraping and automation tools built for scale.",
    icon: <Code size={24} />,
    color: "violet"
  },
  {
    title: "OpenAI & Emerging Tech",
    description: "Hands-on courses and production integration of cutting-edge AI — ChatGPT, Gemini, Agentic workflows, and custom LLM-powered automation pipelines.",
    icon: <Sparkles size={24} />,
    color: "magenta"
  },
  {
    title: "Snap On Wheels",
    description: "A fully automated photo booth platform for events, college fests, and corporate gatherings — complete with instant prints, digital sharing, and branded overlays.",
    icon: <Aperture size={24} />,
    color: "orange"
  },
  {
    title: "Comprehensive Training",
    description: "Industry-aligned courses on Python, Java, HTML, and modern frameworks like Django, Spring Boot, and REST APIs — designed for career-ready skill building.",
    icon: <BookOpen size={24} />,
    color: "coral"
  },
  {
    title: "Finance & Tally",
    description: "Professional bookkeeping, GST filing, income tax returns, and expert training on Tally, Excel, and other essential financial management tools.",
    icon: <DollarSign size={24} />,
    color: "violet"
  },
  {
    title: "Customer Support",
    description: "Responsive, around-the-clock technical support and dedicated assistance to resolve queries, troubleshoot issues, and ensure seamless operations.",
    icon: <Headphones size={24} />,
    color: "magenta"
  },
  {
    title: "Creative Multimedia",
    description: "Premium content creation, professional video production, motion graphics, and modern website design that elevates your brand's digital presence.",
    icon: <PenTool size={24} />,
    color: "orange"
  },
  {
    title: "Collaborative Culture",
    description: "A supportive ecosystem that fosters creativity, cross-functional innovation, and long-term partnerships — empowering teams to deliver their best work.",
    icon: <Users size={24} />,
    color: "coral"
  }
];

// Generate unique float parameters per card index
const getFloatParams = (i: number) => ({
  yAmplitude: 6 + (i % 3) * 2,
  yOffset: 3 + (i % 3),
  rotAmplitude: 0.5 + (i % 4) * 0.3,
  yDuration: 4 + (i % 3) * 0.7,
  rotDuration: 5 + (i % 4) * 0.5,
});

export default function Services() {
  const [isMobile, setIsMobile] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [bursting, setBursting] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 810);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const initialCount = isMobile ? 2 : 6;
  const displayedServices = !showAll ? services.slice(0, initialCount) : services;

  return (
    <section id="services" className="services section-padding">
      <div className="container">
        <div className="section-header">
          <h2 className="display-xl">What we do</h2>
          <p className="subhead">End-to-end services powered by cutting edge technology.</p>
        </div>
        
        <div className="services-grid">
          <AnimatePresence>
            {displayedServices.map((svc, index) => {
              const fp = getFloatParams(index);
              return (
                <motion.div
                  key={svc.title}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1, height: 'auto' }}
                  exit={{ opacity: 0, scale: 0.9, height: 0, padding: 0, margin: 0, overflow: 'hidden', transition: { duration: 0.4 } }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <motion.div
                    className={`service-card ${svc.color !== 'surface' ? 'gradient-spotlight-' + svc.color : 'surface-card'}`}
                    drag={!isMobile}
                    dragConstraints={{ top: -25, bottom: 25, left: -25, right: 25 }}
                    dragElastic={0.15}
                    dragTransition={{ bounceStiffness: 200, bounceDamping: 15 }}
                    whileHover={{ scale: 1.04, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                    whileDrag={{ scale: 1.07, boxShadow: "0 25px 60px rgba(0,0,0,0.35)", transition: { type: "spring" } }}
                    animate={{
                      y: [0, -fp.yAmplitude, 0, fp.yOffset, 0],
                      rotate: [0, fp.rotAmplitude, 0, -fp.rotAmplitude, 0],
                    }}
                    transition={{
                      y: { duration: fp.yDuration, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: fp.rotDuration, repeat: Infinity, ease: "easeInOut" },
                    }}
                    style={{ cursor: 'grab' }}
                  >
                    <div className="service-icon">{svc.icon}</div>
                    <h3 className="headline">{svc.title}</h3>
                    <p className="body-regular">{svc.description}</p>
                  </motion.div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {services.length > initialCount && (
          <div className="projects-action" style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--spacing-xl)' }}>
            <motion.div 
              className="glowing-button-wrapper"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div className={`glowing-backdrop ${bursting ? 'burst' : ''}`}></div>
              <button 
                type="button"
                className="button-primary glowing-button"
                style={{ cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '15px' }}
                onClick={(e) => {
                  e.preventDefault();
                  setBursting(true);
                  setTimeout(() => setBursting(false), 800);

                  if (!showAll) {
                    setShowAll(true);
                    setTimeout(() => {
                      window.scrollBy({ top: 400, behavior: 'smooth' });
                    }, 100);
                  } else {
                    const lenisWindow = window as unknown as { __lenis?: { scrollTo: (target: string, options?: object) => void } };
                    if (lenisWindow.__lenis) {
                      lenisWindow.__lenis.scrollTo('#services', { offset: -80, duration: 1.5 });
                    } else {
                      const section = document.getElementById('services');
                      if (section) {
                        const top = section.getBoundingClientRect().top + window.scrollY - 80;
                        window.scrollTo({ top, behavior: 'smooth' });
                      }
                    }
                    setShowAll(false);
                  }
                }}
              >
                {showAll ? "View Less" : "View More"}
              </button>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
