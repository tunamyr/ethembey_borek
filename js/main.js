(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motion = reduceMotion ? 0 : 1;
  document.documentElement.style.setProperty('--eb-anim', motion === 0 ? 'paused' : 'running');

  // --- nav background on scroll ---
  const nav = document.getElementById('eb-nav');
  // --- scroll-driven timeline fill ("Tezgâhın Ritüeli") ---
  const timeline = document.getElementById('eb-timeline');
  const timelineFill = document.getElementById('eb-tl-fill');
  const timelineSteps = timeline ? Array.from(timeline.querySelectorAll('[data-tl-step]')) : [];
  function updateTimeline() {
    if (!timeline) return;
    const r = timeline.getBoundingClientRect();
    const anchor = window.innerHeight * 0.62;
    const reach = Math.max(0, Math.min(r.height, anchor - r.top));
    if (timelineFill) timelineFill.style.height = reach.toFixed(1) + 'px';
    timelineSteps.forEach((step) => {
      const dot = step.querySelector('[data-tl-dot]');
      const num = step.querySelector('[data-tl-num]');
      const on = (step.getBoundingClientRect().top - r.top) + 21 <= reach;
      if (dot) {
        dot.style.background = on ? 'var(--eb-gold)' : 'var(--eb-bg2)';
        dot.style.boxShadow = on ? '0 0 0 5px rgba(201,162,100,.18), 0 0 16px rgba(201,162,100,.55)' : 'none';
        dot.style.transform = on ? 'scale(1.15)' : 'scale(1)';
      }
      if (num) num.style.color = on ? 'var(--eb-gold)' : 'var(--eb-stroke)';
      step.style.opacity = on ? '1' : '.45';
      step.style.transition = 'opacity .6s';
    });
  }

  function onScroll() {
    updateTimeline();
    if (!nav) return;
    const on = window.scrollY > 40;
    nav.style.background = on ? 'var(--eb-navbg)' : 'transparent';
    nav.style.borderBottomColor = on ? 'var(--eb-linesoft)' : 'transparent';
    nav.style.backdropFilter = on ? 'blur(14px)' : 'none';
    nav.style.webkitBackdropFilter = on ? 'blur(14px)' : 'none';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- mobile burger menu ---
  const burger = document.getElementById('eb-burger');
  const mobileMenu = document.getElementById('eb-mobile-menu');
  if (burger && mobileMenu) {
    const setMenu = (open) => {
      burger.classList.toggle('eb-open', open);
      mobileMenu.classList.toggle('eb-open', open);
      burger.setAttribute('aria-expanded', String(open));
    };
    burger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('eb-open')));
    mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  // --- open / closed status ---
  const openStatus = document.getElementById('eb-open-status');
  const openDot = document.getElementById('eb-open-dot');
  const openPulse = document.getElementById('eb-open-pulse');
  const openLabel = document.getElementById('eb-open-label');
  function updateOpenStatus() {
    if (!openStatus) return;
    const now = new Date();
    const h = now.getHours() + now.getMinutes() / 60;
    const isOpen = h >= 7 && h < 17;
    const color = isOpen ? '#8FD6A8' : '#E0A98F';
    const border = isOpen ? 'rgba(143,214,168,.4)' : 'rgba(224,169,143,.4)';
    openStatus.style.borderColor = border;
    openStatus.style.color = color;
    if (openDot) openDot.style.background = color;
    if (openPulse) openPulse.style.borderColor = color;
    if (openLabel) openLabel.textContent = isOpen ? 'Şu an açık' : "Şu an kapalı — 07.00'de açılır";
  }
  updateOpenStatus();
  setInterval(updateOpenStatus, 60000);

  // --- reveal on scroll ---
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add('eb-in-view'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.transitionDelay = (el.dataset.revealDelay || 0) + 'ms';
          el.classList.add('eb-in-view');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  }

  if (reduceMotion) return;

  // --- mouse / scroll parallax ---
  const depthEls = Array.from(document.querySelectorAll('[data-depth]'));
  const sdepthEls = Array.from(document.querySelectorAll('[data-sdepth]'));
  const footer = document.getElementById('eb-footer');
  const footerLogo = document.getElementById('eb-footer-logo');
  const fdepthEls = footer ? Array.from(footer.querySelectorAll('[data-fdepth]')) : [];
  let mx = 0, my = 0, tx = 0, ty = 0;

  window.addEventListener('mousemove', (e) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  function loop() {
    mx += (tx - mx) * 0.055;
    my += (ty - my) * 0.055;
    for (const el of depthEls) {
      const d = parseFloat(el.dataset.depth) || 0;
      el.style.transform = `translate3d(${(-mx * d * motion * 0.5).toFixed(2)}px,${(-my * d * motion * 0.5).toFixed(2)}px,0)`;
    }
    const sy = window.scrollY;
    for (const el of sdepthEls) {
      const d = parseFloat(el.dataset.sdepth) || 0;
      el.style.transform = `translate3d(0,${(sy * d * motion).toFixed(2)}px,0)`;
    }
    if (footer) {
      const r = footer.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      for (const el of fdepthEls) {
        const d = parseFloat(el.dataset.fdepth) || 0;
        el.style.transform = `translate3d(0,${((0.5 - p) * d * 220 * motion).toFixed(2)}px,0)`;
      }
      if (footerLogo) {
        const s = 0.8 + Math.min(1, p * 2) * 0.2 * motion + (1 - motion) * 0.2;
        const rot = (0.5 - p) * 10 * motion;
        footerLogo.style.transform = `perspective(800px) rotateX(${rot.toFixed(2)}deg) scale(${Math.min(1, s).toFixed(3)})`;
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // --- card / photo tilt ---
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    if (el.parentElement) el.parentElement.style.perspective = '1000px';
    el.style.transformStyle = 'preserve-3d';
    el.style.willChange = 'transform';
    el.addEventListener('mousemove', (ev) => {
      const r = el.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width - 0.5;
      const py = (ev.clientY - r.top) / r.height - 0.5;
      const a = 7 * motion;
      el.style.transition = 'transform .08s linear';
      el.style.transform = `rotateX(${(-py * a).toFixed(2)}deg) rotateY(${(px * a).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)';
      el.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
})();
