import { useState, useEffect, useRef } from 'react';
import './Clients.css';
import { motion } from 'framer-motion';

const clients = [
  {
    name: "Digiwood Technologies",
    description: "Designed a Bank Analytic application with real-time dashboards and a secure login authentication system using JWT tokens. Architected a scalable data warehousing platform leveraging Pandas and PostgreSQL.",
    color: "var(--colors-gradient-violet)"
  },
  {
    name: "Koteswarao (CA)",
    description: "Developed an intelligent automated web scraping model for financial data aggregation and delivered multiple sophisticated data processing and reporting projects with actionable business insights.",
    color: "var(--colors-gradient-magenta)"
  },
  {
    name: "Sun Shine School",
    description: "Provided professional-grade Canva designs, custom template editing, event posters, social media creatives, and comprehensive branding materials to establish a strong digital identity.",
    color: "var(--colors-gradient-orange)"
  },
  {
    name: "Dhatre Academy",
    description: "Delivered professional-level subject training across multiple disciplines, curriculum consulting, and strategic guidance to enhance their training institute's course offerings and student outcomes.",
    color: "var(--colors-gradient-coral)"
  },
  {
    name: "Kumar (CA)",
    description: "Managed end-to-end application filing services across government platforms including PMEGP, MSME registrations, GST returns, and income tax filing with complete documentation support.",
    color: "var(--colors-semantic-success)"
  },
  {
    name: "Nipun IT",
    description: "Provided enterprise-grade DBA services managing MySQL databases, complex schema migrations, content modification projects, and designed scalable data architecture for growing workloads.",
    color: "var(--colors-accent-blue)"
  }
];

const getFloatParams = (i: number) => ({
  yAmp: 5 + (i % 3) * 2,
  yOff: 3 + (i % 3) * 1.5,
  rotAmp: 0.4 + (i % 4) * 0.25,
  yDur: 4.5 + (i % 3) * 0.8,
  rotDur: 5.5 + (i % 4) * 0.6,
});

export default function Clients() {
  const [isMobile, setIsMobile] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 810);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!isMobile) return;
    const scrollContainer = scrollRef.current;
    const group = groupRef.current;
    if (!scrollContainer || !group) return;

    let animationId: number;
    let isTouching = false;
    
    // Gap is 15px (var(--spacing-md))
    const gap = 15;

    const handleTouchStart = () => { isTouching = true; };
    const handleTouchEnd = () => { 
      setTimeout(() => { isTouching = false; }, 800); 
    };

    scrollContainer.addEventListener('touchstart', handleTouchStart, { passive: true });
    scrollContainer.addEventListener('touchend', handleTouchEnd);
    scrollContainer.addEventListener('mousedown', handleTouchStart);
    scrollContainer.addEventListener('mouseup', handleTouchEnd);
    scrollContainer.addEventListener('mouseleave', handleTouchEnd);

    const step = () => {
      if (!isTouching && scrollContainer && group) {
        scrollContainer.scrollLeft += 1;
        const resetPoint = group.offsetWidth + gap;
        if (scrollContainer.scrollLeft >= resetPoint) {
          scrollContainer.scrollLeft -= resetPoint;
        }
      }
      animationId = requestAnimationFrame(step);
    };
    
    animationId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(animationId);
      scrollContainer.removeEventListener('touchstart', handleTouchStart);
      scrollContainer.removeEventListener('touchend', handleTouchEnd);
      scrollContainer.removeEventListener('mousedown', handleTouchStart);
      scrollContainer.removeEventListener('mouseup', handleTouchEnd);
      scrollContainer.removeEventListener('mouseleave', handleTouchEnd);
    };
  }, [isMobile]);

  return (
    <section id="clients" className="clients section-padding">
      <div className="container">
        <div className="section-header">
          <h2 className="display-xl">Our Clients</h2>
          <p className="subhead">Trusted by institutions and enterprises to deliver robust solutions.</p>
        </div>

        {isMobile ? (
          <div className="marquee-wrapper" ref={scrollRef}>
            <div className="marquee-content">
              <div className="marquee-group" ref={groupRef}>
                {clients.map((client, index) => (
                  <div 
                    key={`group1-${index}`} 
                    className="client-card"
                    style={{ '--hover-color': client.color } as React.CSSProperties}
                  >
                    <div className="smoke-effect" style={{ background: client.color }}></div>
                    <div className="client-content">
                      <h3 className="headline">{client.name}</h3>
                      <p className="body-regular">{client.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="marquee-group">
                {clients.map((client, index) => (
                  <div 
                    key={`group2-${index}`} 
                    className="client-card"
                    style={{ '--hover-color': client.color } as React.CSSProperties}
                  >
                    <div className="smoke-effect" style={{ background: client.color }}></div>
                    <div className="client-content">
                      <h3 className="headline">{client.name}</h3>
                      <p className="body-regular">{client.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="clients-grid">
            {clients.map((client, index) => {
              const fp = getFloatParams(index);
              return (
                <motion.div
                  key={`grid-${index}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <motion.div
                    className="client-card"
                    style={{ '--hover-color': client.color, cursor: 'grab' } as React.CSSProperties}
                    drag
                    dragConstraints={{ top: -20, bottom: 20, left: -20, right: 20 }}
                    dragElastic={0.15}
                    dragTransition={{ bounceStiffness: 200, bounceDamping: 15 }}
                    whileHover={{ scale: 1.03, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                    whileDrag={{ scale: 1.06, boxShadow: "0 20px 60px rgba(0,0,0,0.35)", transition: { type: "spring" } }}
                    animate={{
                      y: [0, -fp.yAmp, 0, fp.yOff, 0],
                      rotate: [0, fp.rotAmp, 0, -fp.rotAmp, 0],
                    }}
                    transition={{
                      y: { duration: fp.yDur, repeat: Infinity, ease: "easeInOut" },
                      rotate: { duration: fp.rotDur, repeat: Infinity, ease: "easeInOut" },
                    }}
                  >
                    <div className="smoke-effect" style={{ background: client.color }}></div>
                    <div className="client-content">
                      <h3 className="headline">{client.name}</h3>
                      <p className="body-regular">{client.description}</p>
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
