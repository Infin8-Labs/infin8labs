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
  const trackRef = useRef<HTMLDivElement>(null);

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

  // --- Cosmic Interactive Mesh Engine (STARS REPULSION ADDED BACK) ---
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
      const count = isMobile ? 40 : 85; 
      points = [];
      for (let i = 0; i < count; i++) {
        points.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: Math.random() * 2 + 0.5,
          baseAlpha: Math.random() * 0.5 + 0.3 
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

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseout', handleMouseLeave);
    resizeCanvas();

    const drawLoop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const maxDist = window.innerWidth < 768 ? 100 : 160;

      for (let i = 0; i < points.length; i++) {
        const p1 = points[i];
        p1.x += p1.vx;
        p1.y += p1.vy;

        if (p1.x < 0 || p1.x > canvas.width) p1.vx *= -1;
        if (p1.y < 0 || p1.y > canvas.height) p1.vy *= -1;

        // --- STARS REPULSION LOGIC (Stars mouse ni chusi pakkaki velladam) ---
        const dxMouse = mouse.x - p1.x;
        const dyMouse = mouse.y - p1.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        
        if (distMouse < 180) { // Mouse chuttu 180px radius
          p1.x -= (dxMouse / distMouse) * 1.5; // Packaki nitte force
          p1.y -= (dyMouse / distMouse) * 1.5;
        }
        // --------------------------------------------------------------------

        ctx.beginPath();
        ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(165, 180, 252, ${p1.baseAlpha})`;
        ctx.fill();

        for (let j = i + 1; j < points.length; j++) {
          const p2 = points[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.5; 
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
            ctx.lineWidth = 1.2; 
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
      window.removeEventListener('mouseout', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mouseX, mouseY]);

  // --- PHYSICS BASED MARQUEE ENGINE (No Stutter, Momentum Support) ---
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const group = track.querySelector('.hero-marquee-group') as HTMLElement;
    if (!group) return;

    let animationId: number;
    let currentX = 0;
    let isDragging = false;
    let prevX = 0;
    let velocity = 0;
    
    // Smooth & slow motion kosam speed 0.8 pettamu
    const autoSpeed = 0.8; 

    const render = () => {
      const trackWidth = group.offsetWidth + 16; 

      if (!isDragging) {
        if (Math.abs(velocity) > 0.5) {
          currentX += velocity;
          velocity *= 0.94; 
        } else {
          velocity = 0;
          currentX -= autoSpeed; 
        }
      }

      if (currentX <= -trackWidth) {
        currentX += trackWidth;
      } else if (currentX > 0) {
        currentX -= trackWidth;
      }

      track.style.transform = `translate3d(${currentX}px, 0, 0)`;
      animationId = requestAnimationFrame(render);
    };

    render();

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      velocity = 0;
      track.setPointerCapture(e.pointerId); 
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevX;
      currentX += deltaX;
      velocity = deltaX; 
      prevX = e.clientX;
    };

    const handlePointerUp = (e: PointerEvent) => {
      isDragging = false;
      track.releasePointerCapture(e.pointerId);
    };

    track.addEventListener('pointerdown', handlePointerDown);
    track.addEventListener('pointermove', handlePointerMove);
    track.addEventListener('pointerup', handlePointerUp);
    track.addEventListener('pointercancel', handlePointerUp);

    return () => {
      cancelAnimationFrame(animationId);
      track.removeEventListener('pointerdown', handlePointerDown);
      track.removeEventListener('pointermove', handlePointerMove);
      track.removeEventListener('pointerup', handlePointerUp);
      track.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const containerVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } },
  };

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
      <motion.div className="hero-background" style={{ y: backgroundY, opacity }}>
        <div className="wave wave1" />
        <div className="wave wave2" />
        <div className="wave wave3" />

        <canvas ref={canvasRef} className="hero-mesh-canvas" />

        <motion.div className="mouse-gradient" style={{ left: gradientLeft, top: gradientTop }} />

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

      <motion.div className="container hero-content" style={{ y: contentY }}>
        <motion.div
          className="hero-marquee-wrapper"
          ref={scrollRef}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          onDragStart={(e) => e.preventDefault()} 
        >
          <div className="hero-marquee-content" ref={trackRef}>
            <div className="hero-marquee-group">
              {services.map((svc, i) => (
                <span key={`svc1-${i}`} className="hero-marquee-item" draggable={false}>
                  <span className="hero-marquee-dot" />
                  {svc}
                </span>
              ))}
            </div>
            <div className="hero-marquee-group">
              {services.map((svc, i) => (
                <span key={`svc2-${i}`} className="hero-marquee-item" draggable={false}>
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