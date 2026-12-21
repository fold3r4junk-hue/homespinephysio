/**
 * Generative Cosmic Starfield + Golden Solar Eclipse Horizon Arc
 * Matches Meraia's #notte midnight section & footer aesthetic.
 */
export function initStarfield(canvas) {
  if (!canvas) return { setPaused() {} };
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setPaused() {} };

  let width = 0;
  let height = 0;
  let stars = [];
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rafId = null;
  let t = 0;

  function buildStars() {
    const count = Math.min(Math.floor((width * height) / 7500), 180);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.3 + 0.3,
      a: Math.random() * 0.65 + 0.18,
      speed: Math.random() * 0.8 + 0.25,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() > 0.65,
    }));
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(rect.width, 1);
    height = Math.max(rect.height, 1);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Subtle twinkling stars
    for (const s of stars) {
      const alpha = s.a * (0.65 + 0.35 * Math.sin(t * s.speed + s.phase));
      ctx.fillStyle = s.warm
        ? `rgba(255, 210, 158, ${alpha.toFixed(3)})`
        : `rgba(244, 231, 210, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing golden eclipse horizon arc at the bottom of #notte
    const cx = width * 0.5;
    const radius = Math.max(width * 0.72, 560);
    const cy = height + radius - 64;

    const glow = ctx.createRadialGradient(cx, cy, radius - 90, cx, cy, radius + 110);
    glow.addColorStop(0, 'rgba(255, 138, 31, 0)');
    glow.addColorStop(0.55, 'rgba(255, 138, 31, 0.14)');
    glow.addColorStop(0.75, 'rgba(255, 180, 105, 0.28)');
    glow.addColorStop(0.84, 'rgba(255, 226, 184, 0.08)');
    glow.addColorStop(1, 'rgba(2, 4, 17, 0)');

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 110, Math.PI, Math.PI * 2);
    ctx.fill();

    // Crisp luminous rim
    ctx.strokeStyle = 'rgba(255, 214, 165, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }

  function tick() {
    t += 0.016;
    draw();
    if (!paused) {
      rafId = requestAnimationFrame(tick);
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  if (!paused) {
    rafId = requestAnimationFrame(tick);
  }

  return {
    setPaused(nextPaused) {
      paused = nextPaused;
      if (paused && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!paused && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    },
  };
}
