/* ================================================================
   main.js — Lahiru Lakshan | Cybersecurity Portfolio
   Handles: boot sequence, matrix rain, typing effect, scroll
   reveals, skill bars, nav, custom cursor, contact form
================================================================ */

'use strict';

/* ── Helpers ──────────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ================================================================
   1. SIMPLE LOADER — fills bar in 1.5s then fades out
================================================================ */
function runBootSequence() {
  const overlay = qs('#boot-overlay');
  const bar     = qs('#boot-progress-bar');
  if (!overlay) return;

  const finish = () => {
    overlay.classList.add('hidden');
    setTimeout(triggerReveal, 650);
  };

  // Animate bar to 100% over ~1.2s then close
  requestAnimationFrame(() => {
    bar.style.width = '100%';
  });

  setTimeout(finish, 1500);

  // Also allow click/key to skip
  const skip = () => finish();
  document.addEventListener('keydown', skip, { once: true });
  overlay.addEventListener('click',    skip, { once: true });
}

/* ================================================================
   2. MATRIX RAIN CANVAS
================================================================ */
function initMatrixCanvas() {
  const canvas = qs('#matrix-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Cybersecurity chars: hex digits + binary + symbols
  const chars = '0123456789ABCDEFabcdef!@#$%^&*()_+-=[]{}|;:,./<>?01';

  let W, H, cols, drops;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    cols  = Math.floor(W / 16);
    drops = Array(cols).fill(1);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  function drawFrame() {
    ctx.fillStyle = 'rgba(10,15,28,.08)';
    ctx.fillRect(0, 0, W, H);

    ctx.font = '13px JetBrains Mono, monospace';

    drops.forEach((y, i) => {
      const char  = chars[Math.floor(Math.random() * chars.length)];
      const green = Math.random() > 0.92;
      ctx.fillStyle = green ? 'rgba(0,255,136,.9)' : 'rgba(0,217,255,.25)';
      ctx.fillText(char, i * 16, y * 16);

      if (y * 16 > H && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }

  let raf;
  const loop = () => { drawFrame(); raf = requestAnimationFrame(loop); };

  // Pause when tab is hidden (performance)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else loop();
  });

  loop();
}

/* ================================================================
   3. TYPING EFFECT
================================================================ */
function initTypingEffect() {
  const el = qs('#typing-text');
  if (!el) return;

  const titles = [
    'Major In Cybersecurity',
    'Cybersecurity Analyst Aspirant',
    'Ethical Hacking Enthusiast',
    'Network Security Researcher',
    'Vulnerability Assessment Learner',
    'Threat Detection Engineer',
  ];

  let titleIdx  = 0;
  let charIdx   = 0;
  let deleting  = false;
  const typeSpeed   = 75;
  const deleteSpeed = 38;
  const pauseEnd    = 2200;
  const pauseStart  = 400;

  function tick() {
    const current = titles[titleIdx];

    if (!deleting) {
      el.textContent = current.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === current.length) {
        deleting = true;
        setTimeout(tick, pauseEnd);
        return;
      }
      setTimeout(tick, typeSpeed);
    } else {
      el.textContent = current.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        deleting   = false;
        titleIdx   = (titleIdx + 1) % titles.length;
        setTimeout(tick, pauseStart);
        return;
      }
      setTimeout(tick, deleteSpeed);
    }
  }

  setTimeout(tick, 1200);
}

/* ================================================================
   4. SCROLL REVEAL (Intersection Observer)
================================================================ */
function initScrollReveal() {
  const elements = qsa('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
}

function triggerReveal() {
  // Trigger for elements already in viewport on load
  initScrollReveal();
}

/* ================================================================
   5. SKILL BAR ANIMATION
================================================================ */
function initSkillBars() {
  const bars = qsa('.skill-bar[data-pct]');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const pct = bar.dataset.pct;
        // Small delay for staggered feel
        setTimeout(() => {
          bar.style.width = pct + '%';
          bar.classList.add('animated');
        }, 100 + Math.random() * 200);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.3 });

  bars.forEach(bar => observer.observe(bar));
}

/* ================================================================
   6. LAB PROGRESS BARS
================================================================ */
function initLabBars() {
  const bars = qsa('.lab-progress-bar[data-pct]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        const pct = bar.dataset.pct;
        setTimeout(() => { bar.style.width = pct + '%'; }, 300);
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.4 });
  bars.forEach(b => observer.observe(b));
}

/* ================================================================
   7. SKILLS TABS
================================================================ */
function initSkillsTabs() {
  const tabs   = qsa('.skills-tab');
  const panels = qsa('.skills-panel');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const panel = qs(`#tab-${target}`);
      if (panel) {
        panel.classList.add('active');
        // Animate bars in newly shown panel
        qsa('.skill-bar[data-pct]', panel).forEach(bar => {
          if (!bar.classList.contains('animated')) {
            bar.style.width = bar.dataset.pct + '%';
            bar.classList.add('animated');
          }
        });
      }
    });
  });

  // Keyboard nav on tabs
  tabs.forEach((tab, i) => {
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { tabs[(i + 1) % tabs.length].click(); tabs[(i + 1) % tabs.length].focus(); }
      if (e.key === 'ArrowLeft')  { tabs[(i - 1 + tabs.length) % tabs.length].click(); tabs[(i - 1 + tabs.length) % tabs.length].focus(); }
    });
  });
}

/* ================================================================
   8. NAVIGATION
================================================================ */
function initNavigation() {
  const navbar  = qs('#navbar');
  const toggle  = qs('#nav-toggle');
  const menu    = qs('#nav-menu');
  const links   = qsa('.nav-link');
  if (!navbar) return;

  // Scroll class
  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // Mobile toggle
  toggle?.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.classList.toggle('open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu on link click (mobile)
  links.forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle?.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // Active link on scroll
  const sections = qsa('section[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
}

/* ================================================================
   9. CUSTOM CURSOR
================================================================ */
function initCustomCursor() {
  // Skip on touch devices
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const dot  = qs('#cursor-dot');
  const ring = qs('#cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform  = `translate(calc(-50% + ${mx}px), calc(-50% + ${my}px))`;
  }, { passive: true });

  // Smooth ring lag
  const animateRing = () => {
    rx += (mx - rx) * 0.12;
    ry += (my - ry) * 0.12;
    ring.style.transform = `translate(calc(-50% + ${rx}px), calc(-50% + ${ry}px))`;
    requestAnimationFrame(animateRing);
  };
  animateRing();

  // Hover effect on interactive elements
  const hoverTargets = qsa('a, button, .skills-tab, .tool-card, .project-card, .cert-card, .lab-card, .contact-item');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hovering'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hovering'));
  });
}

/* ================================================================
   10. STAT COUNTER ANIMATION
================================================================ */
function initCounters() {
  const statVals = qsa('.stat__val[data-count]');
  if (!statVals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.count, 10);
      const dur    = 1400;
      const start  = performance.now();

      const update = (now) => {
        const prog = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - prog, 3); // ease-out-cubic
        el.textContent = Math.round(ease * target);
        if (prog < 1) requestAnimationFrame(update);
        else el.textContent = target;
      };

      requestAnimationFrame(update);
      observer.unobserve(el);
    });
  }, { threshold: 0.8 });

  statVals.forEach(el => observer.observe(el));
}

/* ================================================================
   11. CONTACT FORM
================================================================ */
function initContactForm() {
  const form     = qs('#contact-form');
  const feedback = qs('#form-feedback');
  const submitBtn= qs('#form-submit');
  const submitTxt= qs('#form-submit-text');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = qs('#cf-name',   form).value.trim();
    const email   = qs('#cf-email',  form).value.trim();
    const message = qs('#cf-message',form).value.trim();

    // Basic validation
    if (!name || !email || !message) {
      showFeedback('⚠️ Please fill in all required fields.', 'error');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback('⚠️ Please enter a valid email address.', 'error');
      return;
    }

    // Simulate sending (replace with real endpoint)
    submitBtn.disabled = true;
    submitTxt.textContent = 'Sending...';

    await new Promise(r => setTimeout(r, 1500));

    submitBtn.disabled = false;
    submitTxt.textContent = 'Send Message 🚀';
    showFeedback('✓ Message sent! I\'ll get back to you soon.', 'success');
    form.reset();
  });

  function showFeedback(msg, type) {
    feedback.textContent = msg;
    feedback.className   = `form-feedback ${type}`;
    setTimeout(() => { feedback.textContent = ''; feedback.className = 'form-feedback'; }, 5000);
  }
}

/* ================================================================
   12. SMOOTH ANCHOR SCROLL
================================================================ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = qs(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ================================================================
   13. PARTICLES (lightweight dot particles in hero BG)
================================================================ */
function initParticles() {
  // Handled by matrix canvas. Additional particle effect omitted
  // to keep GPU usage low on mobile. Matrix canvas already provides
  // the animated background.
}

/* ================================================================
   INIT — Wait for DOM
================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Boot sequence first (it calls triggerReveal on exit)
  runBootSequence();

  // Canvas effects
  initMatrixCanvas();

  // Typography / UI
  initTypingEffect();
  initSkillsTabs();
  initNavigation();
  initSmoothScroll();
  initCustomCursor();
  initContactForm();

  // Scroll-driven
  initScrollReveal();
  initSkillBars();
  initLabBars();
  initCounters();


});

/* ── Re-observe after tab switch (skill bars in hidden panels) ─── */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) initSkillBars();
});



