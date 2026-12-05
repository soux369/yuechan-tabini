(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Image fade-in on load
  document.querySelectorAll('.fade-img').forEach((img) => {
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add('is-loaded');
    } else {
      img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
      img.addEventListener('error', () => img.classList.add('is-loaded'), { once: true });
    }
  });

  // Scroll reveal for key elements
  const reveals = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => revObs.observe(el));
  }

  // Route simulation
  const board = document.getElementById('sim-board');
  const route = document.getElementById('sim-route');
  const pinsWrap = document.getElementById('sim-pins');
  if (!board || !route || !pinsWrap) return;

  const stops = [
    { x: 10, y: 76, city: 'Tokyo', img: 'assets/screenshot_create.jpg', cardUp: true, right: false },
    { x: 40, y: 50, city: 'Taipei', img: 'assets/screenshot_design.jpg', cardUp: false, right: false },
    { x: 74, y: 39, city: 'Da Nang', img: 'assets/screenshot_danang.jpg', cardUp: false, right: true },
    { x: 92, y: 24, city: 'Lisbon', img: 'assets/screenshot_history.jpg', cardUp: false, right: true }
  ];

  const pinNodes = stops.map((stop) => {
    const pin = document.createElement('div');
    pin.className = 'sim-pin';
    if (stop.cardUp) pin.classList.add('is-card-up');
    if (stop.right) pin.classList.add('is-right');
    pin.style.left = stop.x + '%';
    pin.style.top = stop.y + '%';

    const dot = document.createElement('div');
    dot.className = 'sim-dot';

    const card = document.createElement('div');
    card.className = 'sim-card';

    const thumb = document.createElement('img');
    thumb.className = 'sim-thumb';
    thumb.src = stop.img;
    thumb.alt = stop.city;

    const label = document.createElement('span');
    label.className = 'sim-city';
    label.textContent = stop.city;

    card.appendChild(thumb);
    card.appendChild(label);
    pin.appendChild(dot);
    pin.appendChild(card);
    pinsWrap.appendChild(pin);
    return pin;
  });

  const totalLen = route.getTotalLength();
  route.style.strokeDasharray = String(totalLen);

  function showCompleted() {
    route.style.strokeDashoffset = '0';
    pinNodes.forEach((p) => p.classList.add('is-active', 'is-open'));
  }

  if (reduced) {
    showCompleted();
    return;
  }

  let progress = 0;
  let inView = false;
  let timer = 0;
  let pauseTicks = 0;

  function renderFrame() {
    if (!inView || document.hidden) return;
    if (pauseTicks > 0) {
      pauseTicks -= 1;
      if (pauseTicks === 0) {
        progress = 0;
        pinNodes.forEach((p) => p.classList.remove('is-active', 'is-open'));
      }
      return;
    }

    progress += 0.025;
    if (progress >= 1) {
      progress = 1;
      pauseTicks = 28;
    }

    route.style.strokeDashoffset = String(totalLen * (1 - progress));
    const thresholds = [0.08, 0.38, 0.7, 0.94];
    pinNodes.forEach((pin, idx) => {
      const t = thresholds[idx];
      if (progress >= t) pin.classList.add('is-active');
      if (progress >= t + 0.06) pin.classList.add('is-open');
    });
  }

  function startLoop() {
    if (!timer) {
      timer = window.setInterval(renderFrame, 75);
    }
  }

  function stopLoop() {
    if (timer) {
      window.clearInterval(timer);
      timer = 0;
    }
  }

  if ('IntersectionObserver' in window) {
    const simObs = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView && !document.hidden) startLoop();
        else stopLoop();
      },
      { threshold: 0.2 }
    );
    simObs.observe(board);
  } else {
    inView = true;
    startLoop();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else if (inView) startLoop();
  });
})();
