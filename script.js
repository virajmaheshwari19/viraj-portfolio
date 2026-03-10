/* ============================================================
   VIRAJ MAHESHWARI — PORTFOLIO JAVASCRIPT
   Sections: Loader · Cursor · Nav · Hero Canvas · Typed Text
             Scroll Reveal · Stats Counter · Timeline · Galaxy
             Magnetic Buttons · Terminal · Contact Form
   ============================================================ */

'use strict';

/* ══════════════════════════════════════════
   0. UTILITIES
══════════════════════════════════════════ */
const $ = (s, ctx = document) => ctx.querySelector(s);
const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const map = (v, a, b, c, d) => c + ((v - a) / (b - a)) * (d - c);

/* ══════════════════════════════════════════
   1. LOADING SCREEN
══════════════════════════════════════════ */
(function initLoader() {
  const loader = $('#loader');
  const pct    = $('.loader-percent');
  let n = 0;

  const tick = setInterval(() => {
    n += Math.random() * 18;
    if (n >= 100) { n = 100; clearInterval(tick); }
    pct.textContent = Math.floor(n) + '%';

    if (n === 100) {
      setTimeout(() => {
        loader.classList.add('done');
        // trigger hero reveals
        $$('.reveal-up').forEach(el => el.classList.add('visible'));
        startTyped();
      }, 300);
    }
  }, 80);
})();

/* ══════════════════════════════════════════
   2. CUSTOM CURSOR
══════════════════════════════════════════ */
(function initCursor() {
  const dot  = $('#cursor-dot');
  const ring = $('#cursor-ring');
  let rx = 0, ry = 0;
  let mx = 0, my = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
  });

  // Smooth ring follow
  const trackRing = () => {
    rx = lerp(rx, mx, 0.12);
    ry = lerp(ry, my, 0.12);
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(trackRing);
  };
  trackRing();

  // Hover states
  document.addEventListener('mouseover', e => {
    if (e.target.closest('a, button, .magnetic, .skill-card, .project-card, .tech-tag, .social-link')) {
      document.body.classList.add('cursor-hover');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest('a, button, .magnetic, .skill-card, .project-card, .tech-tag, .social-link')) {
      document.body.classList.remove('cursor-hover');
    }
  });
})();

/* ══════════════════════════════════════════
   3. NAV: SCROLL + MOBILE
══════════════════════════════════════════ */
(function initNav() {
  const nav  = $('#nav');
  const ham  = $('#hamburger');
  const menu = $('#mobileMenu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  ham.addEventListener('click', () => {
    ham.classList.toggle('open');
    menu.classList.toggle('open');
  });

  $$('.mobile-link').forEach(a => {
    a.addEventListener('click', () => {
      ham.classList.remove('open');
      menu.classList.remove('open');
    });
  });
})();

/* ══════════════════════════════════════════
   4. SCROLL PROGRESS BAR
══════════════════════════════════════════ */
(function initScrollProgress() {
  const bar = $('#scroll-bar');
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = clamp(window.scrollY / max * 100, 0, 100) + '%';
  }, { passive: true });
})();

/* ══════════════════════════════════════════
   5. HERO CANVAS — PARTICLE FIELD
══════════════════════════════════════════ */
(function initHeroCanvas() {
  const canvas = $('#hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], mouse = { x: -9999, y: -9999 };
  const COUNT = 90;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.6 + 0.2);
      this.r  = Math.random() * 1.5 + 0.3;
      this.alpha = Math.random() * 0.6 + 0.1;
      this.life = 0;
      this.maxLife = Math.random() * 400 + 200;
    }
    update() {
      // Mouse repel
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120 * 0.8;
        this.vx += (dx / dist) * force;
        this.vy += (dy / dist) * force;
      }
      this.vx *= 0.98;
      this.vy *= 0.98;
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.life > this.maxLife || this.y < -10) this.reset();
    }
    draw() {
      const t = this.life / this.maxLife;
      const a = this.alpha * Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,245,160,${a})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  // Connection lines between nearby particles
  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 100) {
          const t = a.life / a.maxLife;
          const alpha = (1 - d / 100) * 0.12 * Math.sin(t * Math.PI);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0,200,255,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(frame);
  }
  frame();
})();

/* ══════════════════════════════════════════
   6. TYPED TEXT EFFECT
══════════════════════════════════════════ */
function startTyped() {
  const el = $('#typed-text');
  if (!el) return;
  const phrases = [
    'Young AI/ML Engineer.',
    'Focused on practical systems.',
    'Building the future in C, Python & Java.',
    'Turning data into decisions.',
  ];
  let pi = 0, ci = 0, deleting = false;
  const SPEED_TYPE = 55, SPEED_DEL = 28, PAUSE = 2000;

  function tick() {
    const phrase = phrases[pi];
    if (!deleting) {
      el.textContent = phrase.slice(0, ++ci);
      if (ci === phrase.length) { deleting = true; setTimeout(tick, PAUSE); return; }
    } else {
      el.textContent = phrase.slice(0, --ci);
      if (ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; }
    }
    setTimeout(tick, deleting ? SPEED_DEL : SPEED_TYPE);
  }
  tick();
}

/* ══════════════════════════════════════════
   7. INTERSECTION OBSERVER — SCROLL REVEALS
══════════════════════════════════════════ */
(function initScrollReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');

        // Trigger skill bars
        if (e.target.classList.contains('skill-card')) {
          e.target.classList.add('animated');
        }

        // Trigger stat counters
        $$('.stat-num', e.target.parentElement || document).forEach(n => {
          if (!n.dataset.counted) animateCount(n);
        });

        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  $$('.scroll-reveal, .skill-card, .timeline-item, .project-card').forEach(el => {
    el.classList.add('scroll-reveal');
    io.observe(el);
  });

  // Also handle existing .timeline-item
  const tio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        tio.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  $$('.timeline-item').forEach(el => tio.observe(el));

  // Skill cards
  const sio = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible', 'animated');
        sio.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  $$('.skill-card').forEach(el => sio.observe(el));
})();

/* ══════════════════════════════════════════
   8. STAT COUNTER ANIMATION
══════════════════════════════════════════ */
(function initStats() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        $$('.stat-num').forEach(n => {
          if (!n.dataset.counted) animateCount(n);
        });
        io.disconnect();
      }
    });
  }, { threshold: 0.3 });
  const statsEl = $('.about-stats');
  if (statsEl) io.observe(statsEl);
})();

function animateCount(el) {
  el.dataset.counted = '1';
  const target = parseInt(el.dataset.target, 10);
  const dur = 1400;
  const start = performance.now();
  const update = (now) => {
    const t = clamp((now - start) / dur, 0, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.floor(ease * target);
    if (t < 1) requestAnimationFrame(update);
    else el.textContent = target;
  };
  requestAnimationFrame(update);
}

/* ══════════════════════════════════════════
   9. GALAXY CANVAS
══════════════════════════════════════════ */
(function initGalaxy() {
  const canvas = $('#galaxy-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  let mouse = { x: 0, y: 0, active: false };
  let t = 0;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    mouse.x = W / 2; mouse.y = H / 2;
  }
  resize();

  const resObs = new ResizeObserver(resize);
  resObs.observe(canvas.parentElement);

  canvas.parentElement.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  });
  canvas.parentElement.addEventListener('mouseleave', () => { mouse.active = false; });

  // Generate orbiting points
  const RINGS = [
    { r: 80,  count: 8,  speed: 0.004, color: 'rgba(0,245,160,0.5)',   size: 2 },
    { r: 140, count: 14, speed: -0.003, color: 'rgba(0,200,255,0.35)', size: 1.5 },
    { r: 200, count: 20, speed: 0.002,  color: 'rgba(0,245,160,0.2)',  size: 1 },
  ];

  function frame() {
    ctx.clearRect(0, 0, W, H);
    t += 1;

    const cx = W / 2 + (mouse.active ? (mouse.x - W / 2) * 0.04 : 0);
    const cy = H / 2 + (mouse.active ? (mouse.y - H / 2) * 0.04 : 0);

    // Center glow
    const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 60);
    grd.addColorStop(0, 'rgba(0,245,160,0.12)');
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(cx, cy, 60, 0, Math.PI * 2);
    ctx.fill();

    // Center dot
    ctx.beginPath();
    ctx.arc(cx, cy, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,245,160,0.9)';
    ctx.fill();

    RINGS.forEach(ring => {
      // Ring circle
      ctx.beginPath();
      ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Orbiting dots
      for (let i = 0; i < ring.count; i++) {
        const angle = (i / ring.count) * Math.PI * 2 + t * ring.speed;
        const px = cx + Math.cos(angle) * ring.r;
        const py = cy + Math.sin(angle) * ring.r;

        // Connection to center
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.strokeStyle = 'rgba(0,245,160,0.04)';
        ctx.lineWidth = 0.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(px, py, ring.size, 0, Math.PI * 2);
        ctx.fillStyle = ring.color;
        ctx.fill();
      }
    });

    // Floating dust
    for (let i = 0; i < 30; i++) {
      const angle = (i / 30) * Math.PI * 2 + t * 0.001 * (i % 3 === 0 ? 1 : -1);
      const radius = 40 + Math.sin(t * 0.02 + i) * 180;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;
      const a = (Math.sin(t * 0.03 + i) + 1) * 0.5 * 0.15;
      ctx.beginPath();
      ctx.arc(px, py, 0.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,200,255,${a})`;
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }
  frame();
})();

/* ══════════════════════════════════════════
   10. MAGNETIC BUTTONS
══════════════════════════════════════════ */
(function initMagnetic() {
  $$('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width  / 2;
      const y = e.clientY - rect.top  - rect.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0, 0)';
    });
  });
})();

/* ══════════════════════════════════════════
   11. PARALLAX ON HERO
══════════════════════════════════════════ */
(function initParallax() {
  const heroContent = $('.hero-content');
  if (!heroContent) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroContent.style.transform = `translateY(${y * 0.2}px)`;
    heroContent.style.opacity   = 1 - y / (window.innerHeight * 0.8);
  }, { passive: true });
})();

/* ══════════════════════════════════════════
   12. TERMINAL EASTER EGG
══════════════════════════════════════════ */
(function initTerminal() {
  const overlay   = $('#terminalOverlay');
  const openBtn   = $('#openTerminal');
  const closeBtn  = $('#closeTerminal');
  const input     = $('#terminalInput');
  const output    = $('#terminalOutput');

  const COMMANDS = {
    help: () => [
      '┌─ Available Commands ──────────────────┐',
      '│  about      — Who is Viraj?            │',
      '│  skills     — List tech skills         │',
      '│  contact    — Contact info             │',
      '│  projects   — Current projects         │',
      '│  clear      — Clear terminal           │',
      '│  matrix     — ???                      │',
      '│  exit       — Close terminal           │',
      '└────────────────────────────────────────┘',
    ],
    about: () => [
      '> Viraj Maheshwari',
      '> AIML Software Engineer',
      '> "Young AI and Machine Learning Engineer',
      '>  focused on practical systems."',
      '> Location: India',
    ],
    skills: () => [
      '> Programming Languages:',
      '  · Python   ████████████░░  92%',
      '  · Java     █████████████░  82%',
      '  · C        ████████████░░  78%',
      '  · ML / AI  █████████████░  88%',
    ],
    contact: () => [
      '> Email:    viraj@example.com',
      '> GitHub:   github.com/viraj',
      '> LinkedIn: linkedin.com/in/viraj',
      '> Twitter:  @virajml',
    ],
    projects: () => [
      '> [In Dev]    AI Inference Engine',
      '> [Research]  Neural Architecture Search',
      '> [Proto]     Data Pipeline Framework',
      '> Stay tuned — more coming soon.',
    ],
    matrix: () => {
      startMatrixEaster();
      return ['Initiating matrix sequence...'];
    },
    clear: () => {
      output.innerHTML = '';
      return [];
    },
    exit: () => {
      overlay.classList.remove('open');
      return [];
    },
  };

  function addLines(lines, isCmd = false) {
    lines.forEach(line => {
      const p = document.createElement('p');
      p.className = 't-line' + (isCmd ? ' t-cmd' : '');
      p.textContent = line;
      output.appendChild(p);
    });
    output.scrollTop = output.scrollHeight;
  }

  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const cmd = input.value.trim().toLowerCase();
    input.value = '';
    addLines(['$ ' + cmd], true);

    if (COMMANDS[cmd]) {
      const result = COMMANDS[cmd]();
      if (result.length) addLines(result);
    } else if (cmd) {
      addLines([`Command not found: ${cmd}. Type 'help'.`]);
    }
  });

  openBtn.addEventListener('click', () => {
    overlay.classList.add('open');
    setTimeout(() => input.focus(), 300);
  });
  closeBtn.addEventListener('click', () => overlay.classList.remove('open'));
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') overlay.classList.remove('open');
    // Secret: press ` to open terminal
    if (e.key === '`' && !overlay.classList.contains('open')) {
      overlay.classList.add('open');
      setTimeout(() => input.focus(), 300);
    }
  });
})();

/* ══════════════════════════════════════════
   13. MATRIX EASTER EGG
══════════════════════════════════════════ */
function startMatrixEaster() {
  const el = document.createElement('canvas');
  el.style.cssText = `
    position:fixed;inset:0;z-index:8999;
    pointer-events:none;opacity:0;
    transition:opacity 0.5s;
  `;
  document.body.appendChild(el);
  setTimeout(() => el.style.opacity = '0.18', 10);

  const ctx = el.getContext('2d');
  el.width  = window.innerWidth;
  el.height = window.innerHeight;

  const cols = Math.floor(el.width / 16);
  const drops = Array(cols).fill(1);
  const chars = 'AIMLPYTHONCJAVANEURALNETWORK01101001';

  const id = setInterval(() => {
    ctx.fillStyle = 'rgba(5,5,7,0.1)';
    ctx.fillRect(0, 0, el.width, el.height);
    ctx.fillStyle = '#00f5a0';
    ctx.font = '13px Fira Code';
    drops.forEach((y, i) => {
      const c = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(c, i * 16, y * 16);
      if (y * 16 > el.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }, 50);

  setTimeout(() => {
    clearInterval(id);
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 500);
  }, 4000);
}

/* ══════════════════════════════════════════
   14. CONTACT FORM
══════════════════════════════════════════ */
(function initContactForm() {
  const form    = $('#contactForm');
  const btn     = $('#submitBtn');
  const success = $('#formSuccess');
  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name    = $('#name').value.trim();
    const email   = $('#email').value.trim();
    const message = $('#message').value.trim();

    if (!name || !email || !message) {
      shakeForm();
      return;
    }

    btn.querySelector('.btn-text').hidden = true;
    btn.querySelector('.btn-loader').hidden = false;
    btn.disabled = true;

    // Simulate send
    await new Promise(r => setTimeout(r, 1600));

    btn.hidden = true;
    success.hidden = false;

    // Reset after 5s
    setTimeout(() => {
      form.reset();
      btn.hidden = false;
      btn.disabled = false;
      btn.querySelector('.btn-text').hidden = false;
      btn.querySelector('.btn-loader').hidden = true;
      success.hidden = true;
    }, 5000);
  });

  function shakeForm() {
    form.style.animation = 'none';
    form.style.transform = 'translateX(0)';
    form.animate([
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(6px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(4px)' },
      { transform: 'translateX(0)' },
    ], { duration: 400, easing: 'ease-out' });
  }
})();

/* ══════════════════════════════════════════
   15. SMOOTH ANCHOR SCROLLING
══════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

/* ══════════════════════════════════════════
   16. DEVELOPER CONSOLE EASTER EGG
══════════════════════════════════════════ */
(function consoleEasterEgg() {
  const s = [
    'color: #00f5a0; font-size: 24px; font-weight: bold;',
    'color: #6b6b85; font-size: 13px;',
    'color: #00c8ff; font-size: 13px; font-style: italic;',
  ];
  console.log('%c VM.', s[0]);
  console.log('%c Viraj Maheshwari — AIML Engineer', s[1]);
  console.log('%c "If you\'re reading this, you\'re probably a developer. Hi! 👋"', s[2]);
  console.log('%c Press backtick (`) to open the secret terminal.', 'color: #2e2e42; font-size: 11px;');
})();
