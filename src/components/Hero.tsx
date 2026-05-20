import { useRef, useEffect } from 'react';
import './Hero.css';
import { motion, useScroll, useTransform, useMotionValue, useSpring, type Variants } from 'framer-motion';
const services = [
  'Software Solutions',
  'Data Engineering',
  'Web Development',
  'AI & Automation',
  'Digital Marketing',
  'Cloud Computing',
  'UI/UX Design',
  'Mobile Applications',
  'Photo Booths',
  'Finance & Tally',
];

const shootingStars = [
  { id: 0, top: '15%', left: '10%', delay: '1s', duration: '14s' },
  { id: 1, top: '38%', left: '25%', delay: '5s', duration: '18s' },
  { id: 2, top: '60%', left: '5%', delay: '9s', duration: '16s' },
  { id: 3, top: '25%', left: '45%', delay: '13s', duration: '20s' },
];

const titleWords = ['We', 'build', 'digital', 'excellence.'];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();
  const backgroundY = useTransform(scrollY, [0, 1000], ['0%', '30%']);
  const contentY = useTransform(scrollY, [0, 1000], ['0%', '12%']);
  const opacity = useTransform(scrollY, [0, 600], [1, 0]);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const smoothX = useSpring(mouseX, { stiffness: 40, damping: 25 });
  const smoothY = useSpring(mouseY, { stiffness: 40, damping: 25 });
  const gradientLeft = useTransform(smoothX, v => `${v * 100}%`);
  const gradientTop = useTransform(smoothY, v => `${v * 100}%`);

  // --- Cosmic Interactive Mesh Engine ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let points: Array<{ x: number; y: number; vx: number; vy: number; radius: number; baseAlpha: number }> = [];
    const mouse = { x: -1000, y: -1000 };

    const resizeCanvas = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initPoints();
    };

    const initPoints = () => {
      const isMobile = window.innerWidth < 768;
      const count = isMobile ? 40 : 85; // మొబైల్‌లో స్పేస్ నింపడానికి 40, డెస్క్‌టాప్‌లో 85 పాయింట్స్
      points = [];
      for (let i = 0; i < count; i++) {
        points.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: Math.random() * 2 + 0.5,
          baseAlpha: Math.random() * 0.5 + 0.2
        });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        mouseX.set((e.clientX - rect.left) / rect.width);
        mouseY.set((e.clientY - rect.top) / rect.height);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
      }
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    
    resizeCanvas();

    const drawLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const maxDist = window.innerWidth < 768 ? 90 : 130;

      // Draw lines & points
      for (let i = 0; i < points.length; i++) {
        const p1 = points[i];
        p1.x += p1.vx;
        p1.y += p1.vy;

        // Boundary bounce
        if (p1.x < 0 || p1.x > canvas.width) p1.vx *= -1;
        if (p1.y < 0 || p1.y > canvas.height) p1.vy *= -1;

        // Interaction with mouse pointer
        const dxMouse = mouse.x - p1.x;
        const dyMouse = mouse.y - p1.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        if (distMouse < 180) {
          p1.x -= (dxMouse / distMouse) * 0.3;
          p1.y -= (dyMouse / distMouse) * 0.3;
        }

        // Draw individual star point
        ctx.beginPath();
        ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(165, 180, 252, ${p1.baseAlpha})`;
        ctx.fill();

        // Check pairs for connection line
        for (let j = i + 1; j < points.length; j++) {
          const p2 = points[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.18;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            // Dynamic glowing gradient colors for line connections
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
      animationFrameId = requestAnimationFrame(drawLoop);
    };

    drawLoop();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mouseX, mouseY]);

  // Marquee auto-scroll effect
  useEffect(() => {
    const scrollContainer = scrollRef.current;
    const group = groupRef.current;
    if (!scrollContainer || !group) return;

    let animationId: number;
    let isTouching = false;
    const gap = 12;

    const handleTouchStart = () => { isTouching = true; };
    const handleTouchEnd = () => { setTimeout(() => { isTouching = false; }, 800); };

    scrollContainer.addEventListener('touchstart', handleTouchStart, { passive: true });
    scrollContainer.addEventListener('touchend', handleTouchEnd);
    scrollContainer.addEventListener('mousedown', handleTouchStart);
    scrollContainer.addEventListener('mouseup', handleTouchEnd);
    scrollContainer.addEventListener('mouseleave', handleTouchEnd);

    const step = () => {
      if (!isTouching && scrollContainer && group) {
        scrollContainer.scrollLeft += 0.8;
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
  }, []);

  // Ikkada 'Variants' type add chesamu
  const containerVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
  };

  // Ikkada kuda 'Variants' type add chesamu
  const wordVariants: Variants = {
    hidden: { opacity: 0, y: 35, filter: 'blur(8px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] },
    },
  };

  return (
    <section className="hero" ref={heroRef}>
      {/* === Background Layer === */}
      <motion.div className="hero-background" style={{ y: backgroundY, opacity }}>
        <div className="wave wave1" />
        <div className="wave wave2" />
        <div className="wave wave3" />

        {/* Interactive Mesh Lines Canvas */}
        <canvas ref={canvasRef} className="hero-mesh-canvas" />

        <motion.div className="mouse-gradient" style={{ left: gradientLeft, top: gradientTop }} />

        {/* Shooting stars */}
        {shootingStars.map(ss => (
          <div
            key={ss.id}
            className="shooting-star"
            style={{
              top: ss.top,
              left: ss.left,
              animationDelay: ss.delay,
              animationDuration: ss.duration,
            }}
          />
        ))}
      </motion.div>

      {/* === Content Layer === */}
      <motion.div className="container hero-content" style={{ y: contentY }}>
        <motion.div
          className="hero-marquee-wrapper"
          ref={scrollRef}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <div className="hero-marquee-content">
            <div className="hero-marquee-group" ref={groupRef}>
              {services.map((svc, i) => (
                <span key={`svc1-${i}`} className="hero-marquee-item">
                  <span className="hero-marquee-dot" />
                  {svc}
                </span>
              ))}
            </div>
            <div className="hero-marquee-group">
              {services.map((svc, i) => (
                <span key={`svc2-${i}`} className="hero-marquee-item">
                  <span className="hero-marquee-dot" />
                  {svc}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.h1
          className="hero-title"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {titleWords.map((word, i) => (
            <motion.span key={i} className="hero-word" variants={wordVariants}>
              {word}
            </motion.span>
          ))}
        </motion.h1>

        <motion.p
          className="hero-subtitle"
          initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, delay: 0.8, ease: 'easeOut' }}
        >
          Infin8 Labs delivers end-to-end software solutions, from custom web
          development and automated AI agents to enterprise data engineering.
        </motion.p>

        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1, ease: 'easeOut' }}
        >
          <a href="#projects" className="button-primary hero-btn-primary">
            <span>View Our Work</span>
            <span className="btn-arrow">→</span>
          </a>
          <a href="#contact" className="button-secondary hero-btn-secondary">
            Contact Us
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}