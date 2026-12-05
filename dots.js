/* yuechan.moe apps — dot field background. Quiet: dim dots, a few slow twinkles, soft pointer glow. */
(() => {
  const cv = document.createElement('canvas');
  cv.id = 'dotfield';
  document.body.prepend(cv);
  const ctx = cv.getContext('2d');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, cols = 0, rows = 0, stars = [], raf = 0, last = 0;
  const PITCH = 15;
  const px = { x: -9999, y: -9999 };
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / PITCH) + 1; rows = Math.ceil(H / PITCH) + 1;
    stars = [];
    const n = Math.round((cols * rows) / 260);
    for (let i = 0; i < n; i++) {
      stars.push({ c: (Math.random() * cols) | 0, r: (Math.random() * rows) | 0, ph: Math.random() * 6.283, sp: 0.4 + Math.random() * 0.8 });
    }
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    const ox = (W - (cols - 1) * PITCH) / 2, oy = (H - (rows - 1) * PITCH) / 2;
    ctx.fillStyle = 'rgba(201,199,214,0.13)';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = ox + c * PITCH, y = oy + r * PITCH;
        const dx = x - px.x, dy = y - px.y;
        const d2 = dx * dx + dy * dy;
        const glow = d2 < 12100 ? (1 - d2 / 12100) * 0.30 : 0;
        if (glow > 0.01) {
          ctx.fillStyle = 'rgba(201,199,214,' + (0.13 + glow).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(x, y, 1.1 + glow * 1.6, 0, 6.2832); ctx.fill();
          ctx.fillStyle = 'rgba(201,199,214,0.13)';
        } else {
          ctx.beginPath(); ctx.arc(x, y, 1.1, 0, 6.2832); ctx.fill();
        }
      }
    }
    if (!reduced) {
      for (const s of stars) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t / 1000 * s.sp + s.ph));
        ctx.fillStyle = 'rgba(236,234,244,' + a.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(ox + s.c * PITCH, oy + s.r * PITCH, 1.5, 0, 6.2832); ctx.fill();
      }
    }
  }
  function loop(t) {
    if (t - last >= 50) { draw(t); last = t; }
    raf = requestAnimationFrame(loop);
  }
  window.addEventListener('pointermove', (e) => { px.x = e.clientX; px.y = e.clientY; }, { passive: true });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
    else if (!raf) raf = requestAnimationFrame(loop);
  });
  resize();
  if (reduced) draw(0); else raf = requestAnimationFrame(loop);
})();
