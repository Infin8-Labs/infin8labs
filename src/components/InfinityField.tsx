import { useEffect, useRef } from 'react';

/**
 * The hero's living logo: data particles flowing around an infinity loop
 * drawn as circuit traces. Particles repel from the pointer, a tap sends a
 * shockwave, and a few break away at the top right like the logo's arrow.
 */

const LUT = 1024; // samples around the loop
const LANES = [-0.08, -0.04, 0, 0.04, 0.08];
const PADS = [
  { t: 0.035, lane: 0.08 },
  { t: 0.075, lane: -0.08 },
  { t: 0.12, lane: 0.08 },
  { t: 0.885, lane: -0.08 },
  { t: 0.925, lane: 0.08 },
  { t: 0.38, lane: -0.08 },
  { t: 0.6, lane: 0.08 },
  { t: 0.66, lane: -0.04 },
];
const TILT = -0.11; // radians; leans the loop up to the right like the logo

type Particle = {
  t: number;
  v: number;
  off: number;
  size: number;
  alpha: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  u: number; // colour position along the loop, 0 (left) to 1 (right)
  kind: 0 | 1 | 2; // 0 normal, 1 can spark, 2 fast packet
  free: boolean;
  life: number;
  maxLife: number;
};

type Palette = {
  from: [number, number, number];
  mid: [number, number, number];
  to: [number, number, number];
  pad: string;
  traceAlpha: number;
  particleAlpha: number;
  composite: GlobalCompositeOperation;
};

const hex = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const PALETTES: Record<'dark' | 'light', Palette> = {
  dark: {
    from: hex('#2a9ee0'),
    mid: hex('#2ec4d2'),
    to: hex('#62d39b'),
    pad: '#62d39b',
    traceAlpha: 0.32,
    particleAlpha: 1,
    composite: 'lighter',
  },
  light: {
    from: hex('#0c5d8c'),
    mid: hex('#0a7f8c'),
    to: hex('#1f8a57'),
    pad: '#1f8a57',
    traceAlpha: 0.34,
    particleAlpha: 0.95,
    composite: 'source-over',
  },
};

const COLOR_BUCKETS = 18;
const ALPHA_BUCKETS = 4;

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

function gauss() {
  // Box-Muller, clipped to keep the band tidy
  const u = 1 - Math.random();
  const v = Math.random();
  const g = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  return Math.max(-2.6, Math.min(2.6, g));
}

export default function InfinityField({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let a = 0;
    let cx = 0;
    let cy = 0;
    let palette = PALETTES[document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'];
    let styles: string[] = [];
    let traceGradient: CanvasGradient | null = null;

    const lx = new Float32Array(LUT);
    const ly = new Float32Array(LUT);
    const lnx = new Float32Array(LUT);
    const lny = new Float32Array(LUT);
    const lth = new Float32Array(LUT);
    const lu = new Float32Array(LUT);

    let particles: Particle[] = [];
    const buckets: number[][] = Array.from({ length: COLOR_BUCKETS * ALPHA_BUCKETS }, () => []);

    const pointer = { x: -9999, y: -9999 };
    const shocks: { x: number; y: number; age: number }[] = [];

    let raf = 0;
    let running = false;
    let visible = true;
    let last = 0;
    let elapsed = reduced ? 10 : 0;

    const buildStyles = () => {
      styles = [];
      for (let c = 0; c < COLOR_BUCKETS; c++) {
        const u = c / (COLOR_BUCKETS - 1);
        const [s, e, k] = u < 0.5 ? [palette.from, palette.mid, u / 0.5] : [palette.mid, palette.to, (u - 0.5) / 0.5];
        const r = Math.round(s[0] + (e[0] - s[0]) * k);
        const g = Math.round(s[1] + (e[1] - s[1]) * k);
        const b = Math.round(s[2] + (e[2] - s[2]) * k);
        for (let al = 0; al < ALPHA_BUCKETS; al++) {
          const alpha = ((al + 1) / ALPHA_BUCKETS) * palette.particleAlpha;
          styles[c * ALPHA_BUCKETS + al] = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
        }
      }
    };

    const buildGradient = () => {
      const g = ctx.createLinearGradient(cx - a, 0, cx + a, 0);
      const rgb = (c: [number, number, number]) => `rgb(${c[0]},${c[1]},${c[2]})`;
      g.addColorStop(0, rgb(palette.from));
      g.addColorStop(0.5, rgb(palette.mid));
      g.addColorStop(1, rgb(palette.to));
      traceGradient = g;
    };

    const buildLUT = () => {
      const cr = Math.cos(TILT);
      const sr = Math.sin(TILT);
      for (let i = 0; i < LUT; i++) {
        const t = (i / LUT) * Math.PI * 2;
        const s = Math.sin(t);
        const c = Math.cos(t);
        const d = 1 + s * s;
        const ux = c / d;
        const uy = (s * c) / d;
        const t2 = t + 0.001;
        const s2 = Math.sin(t2);
        const c2 = Math.cos(t2);
        const d2 = 1 + s2 * s2;
        const tx = c2 / d2 - ux;
        const ty = (s2 * c2) / d2 - uy;
        const len = Math.hypot(tx, ty) || 1;
        const nxu = -ty / len;
        const nyu = tx / len;
        lx[i] = cx + a * (ux * cr - uy * sr);
        ly[i] = cy + a * (ux * sr + uy * cr);
        lnx[i] = nxu * cr - nyu * sr;
        lny[i] = nxu * sr + nyu * cr;
        lth[i] = 0.3 + 0.7 * Math.abs(c); // pinch where the loop crosses
        lu[i] = (ux + 1) / 2;
      }
    };

    // Sample the loop with linear interpolation.
    const sample = (tFrac: number, off: number, out: { x: number; y: number; u: number }) => {
      const f = tFrac * LUT;
      const i0 = Math.floor(f) % LUT;
      const i1 = (i0 + 1) % LUT;
      const k = f - Math.floor(f);
      const th = lth[i0] + (lth[i1] - lth[i0]) * k;
      const o = off * a * th;
      out.x = lx[i0] + (lx[i1] - lx[i0]) * k + (lnx[i0] + (lnx[i1] - lnx[i0]) * k) * o;
      out.y = ly[i0] + (ly[i1] - ly[i0]) * k + (lny[i0] + (lny[i1] - lny[i0]) * k) * o;
      out.u = lu[i0];
    };

    const tmp = { x: 0, y: 0, u: 0 };

    const makeParticles = (count: number) => {
      particles = [];
      for (let i = 0; i < count; i++) {
        const r = Math.random();
        const kind: Particle['kind'] = r < 0.04 ? 2 : r < 0.3 ? 1 : 0;
        const p: Particle = {
          t: Math.random(),
          v: (kind === 2 ? 0.075 : 0.032) + Math.random() * 0.022,
          off: gauss() * 0.038,
          size: kind === 2 ? 2.8 : 1 + Math.random() * Math.random() * 2.3,
          alpha: kind === 2 ? 1 : 0.45 + Math.random() * 0.55,
          x: Math.random() * W,
          y: Math.random() * H,
          vx: 0,
          vy: 0,
          u: 0.5,
          kind,
          free: false,
          life: 0,
          maxLife: 1,
        };
        if (reduced) {
          sample(p.t, p.off, tmp);
          p.x = tmp.x;
          p.y = tmp.y;
        }
        particles.push(p);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      // The field bleeds to the viewport edge, so keep the lobes (plus lane spread) clear of it.
      a = Math.min(W * 0.44, H * 0.8);
      cx = W * 0.5;
      cy = H * 0.52;
      buildLUT();
      buildGradient();
      const target = Math.round(Math.min(coarse ? 950 : 1600, Math.max(420, a * 4.8)));
      if (Math.abs(target - particles.length) > particles.length * 0.25 || particles.length === 0) {
        makeParticles(target);
      }
      if (reduced) draw(0);
    };

    const drawTraces = (progress: number) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1;
      ctx.strokeStyle = traceGradient ?? '#2ec4d2';
      const end = Math.max(2, Math.floor(LUT * progress));
      for (let l = 0; l < LANES.length; l++) {
        const o = LANES[l];
        ctx.globalAlpha = palette.traceAlpha * (o === 0 ? 1 : 0.65);
        ctx.beginPath();
        for (let i = 0; i <= end; i += 2) {
          const j = i % LUT;
          const off = o * a * lth[j];
          const x = lx[j] + lnx[j] * off;
          const y = ly[j] + lny[j] * off;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const drawPads = (intro: number, time: number) => {
      if (intro <= 0) return;
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < PADS.length; i++) {
        const pad = PADS[i];
        sample(pad.t, pad.lane, tmp);
        const pulse = 1 + Math.sin(time * 2 + i * 1.7) * 0.18;
        ctx.globalAlpha = intro;
        ctx.fillStyle = palette.pad;
        ctx.beginPath();
        ctx.arc(tmp.x, tmp.y, 2.6 * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = intro * 0.35;
        ctx.strokeStyle = palette.pad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(tmp.x, tmp.y, 6 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const draw = (dt: number) => {
      elapsed += dt;
      const f = Math.min(3, dt * 60);
      const intro = reduced ? 1 : easeOutCubic(Math.min(1, elapsed / 2));
      const traceProgress = reduced ? 1 : easeOutCubic(Math.min(1, elapsed / 1.6));
      const k = 0.01 + 0.055 * intro;
      const damp = Math.pow(0.8, f);
      const R = Math.min(140, a * 0.4);
      const R2 = R * R;

      for (const b of buckets) b.length = 0;

      // Age shockwaves and apply their one-off push.
      for (let s = shocks.length - 1; s >= 0; s--) {
        const sh = shocks[s];
        if (sh.age === 0) {
          for (const p of particles) {
            const dx = p.x - sh.x;
            const dy = p.y - sh.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 260) {
              const push = (1 - d / 260) * 11;
              p.vx += (dx / d) * push;
              p.vy += (dy / d) * push;
            }
          }
        }
        sh.age += dt;
        if (sh.age > 0.9) shocks.splice(s, 1);
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!p.free) {
          if (!reduced) p.t = (p.t + p.v * dt) % 1;
          sample(p.t, p.off, tmp);
          p.u = tmp.u;
          if (reduced) {
            p.x = tmp.x;
            p.y = tmp.y;
          } else {
            p.vx += (tmp.x - p.x) * k * f;
            p.vy += (tmp.y - p.y) * k * f;

            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              const d = Math.sqrt(d2) || 1;
              const force = (1 - d / R) * (1 - d / R) * 2.4;
              p.vx += (dx / d) * force * f;
              p.vy += (dy / d) * force * f;
            }

            p.vx *= damp;
            p.vy *= damp;
            p.x += p.vx * f;
            p.y += p.vy * f;

            // Break away near the top-right of the loop, like the logo's arrow.
            if (p.kind === 1 && intro > 0.98 && p.t > 0.945 && p.t < 0.975 && Math.random() < 0.07 * f) {
              p.free = true;
              p.maxLife = 1.1 + Math.random() * 1.5;
              p.life = p.maxLife;
              const ang = -0.8 + (Math.random() - 0.5) * 0.7;
              const sp = 0.7 + Math.random() * 1.6;
              p.vx = Math.cos(ang) * sp;
              p.vy = Math.sin(ang) * sp;
            }
          }
        } else {
          p.life -= dt;
          p.x += p.vx * f;
          p.y += p.vy * f;
          p.vy -= 0.006 * f;
          if (p.life <= 0) {
            p.free = false;
            p.t = Math.random();
            sample(p.t, p.off, tmp);
            p.x = tmp.x;
            p.y = tmp.y;
            p.vx = 0;
            p.vy = 0;
          }
        }

        const lifeK = p.free ? p.life / p.maxLife : 1;
        const alpha = p.alpha * lifeK * intro;
        if (alpha < 0.04) continue;
        const c = Math.min(COLOR_BUCKETS - 1, Math.max(0, Math.floor(p.u * COLOR_BUCKETS)));
        const al = Math.min(ALPHA_BUCKETS - 1, Math.floor(alpha * ALPHA_BUCKETS));
        const size = p.free ? p.size * (0.5 + 0.5 * lifeK) : p.size;
        const bucket = buckets[c * ALPHA_BUCKETS + al];
        bucket.push(p.x, p.y, size);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      drawTraces(traceProgress);

      ctx.globalCompositeOperation = palette.composite;
      for (let b = 0; b < buckets.length; b++) {
        const arr = buckets[b];
        if (!arr.length) continue;
        ctx.fillStyle = styles[b];
        for (let j = 0; j < arr.length; j += 3) {
          const s = arr[j + 2];
          ctx.fillRect(arr[j] - s / 2, arr[j + 1] - s / 2, s, s);
        }
      }

      // Shockwave rings
      ctx.globalCompositeOperation = 'source-over';
      for (const sh of shocks) {
        const k2 = sh.age / 0.9;
        ctx.globalAlpha = (1 - k2) * 0.5;
        ctx.strokeStyle = traceGradient ?? palette.pad;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 20 + easeOutCubic(k2) * 240, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      drawPads(intro, elapsed);
    };

    const loop = (now: number) => {
      if (!running) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      draw(dt);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (running || reduced || !visible || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // ---- Events ----
    const toLocal = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, inside: e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const p = toLocal(e);
      pointer.x = p.x;
      pointer.y = p.y;
    };
    const onLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      if (!p.inside || reduced) return;
      shocks.push({ x: p.x, y: p.y, age: 0 });
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    const mo = new MutationObserver(() => {
      palette = PALETTES[document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'];
      buildStyles();
      buildGradient();
      if (reduced) draw(0);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    buildStyles();
    resize();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className={`infinity-field ${className}`} aria-hidden="true" data-testid="infinity-field" />;
}
