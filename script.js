// script.js — small UI enhancements for the portfolio

// Helpers
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

// Mobile nav toggle
const toggleBtn = $('.togglebtn');
const navLinks = $('.navlinks');

if (toggleBtn && navLinks) {
  toggleBtn.addEventListener('click', () => {
    const expanded = toggleBtn.getAttribute('aria-expanded') === 'true';
    toggleBtn.setAttribute('aria-expanded', String(!expanded));
    navLinks.classList.toggle('open');
  });

  // Auto-close on nav link click (mobile)
  navLinks.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    if (window.innerWidth <= 720) {
      navLinks.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// Smooth scrolling for internal hashes
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (!href || href === '#') return;
  const target = document.querySelector(href);
  if (target) {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // close mobile nav if open
    if (navLinks && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      toggleBtn && toggleBtn.setAttribute('aria-expanded', 'false');
    }

    // update URL without default jump
    history.pushState(null, '', href);
  }
});

// Scrollspy: highlight active nav link
const sections = $$('main, section');
const navAnchors = $$('.navlinks a');

if ('IntersectionObserver' in window && sections.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
      }
    });
  }, { threshold: 0.5 });

  sections.forEach(s => spy.observe(s));
}

// Reveal on scroll for sections and cards (enhanced)
const revealEls = $$('.reveal, section, .card, .hero-text, .hero-pic, .about-left, .hero-pic-right, .big-name, .stagger, h2');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;

      el.classList.add('revealed', 'reveal', 'in-view');

      // Stagger container support: reveal children with incremental delays
      if (el.classList.contains('stagger')) {
        const items = Array.from(el.querySelectorAll('.stagger-item'));
        items.forEach((it, i) => {
          it.style.transitionDelay = (i * 80) + 'ms';
          it.classList.add('in-view');
        });
      }

      // Headings: underline animation
      if (el.matches('h2')) {
        el.classList.add('heading-underline', 'in-view');
      }

      // Section specific animations
      if (el.id === 'services') {
        const cards = Array.from(el.querySelectorAll('.card'));
        cards.forEach((c, i) => { c.classList.add('anim-slide-left'); c.style.transitionDelay = (i * 90) + 'ms'; c.classList.add('in-view'); });
      }

      if (el.id === 'education') {
        const items = Array.from(el.querySelectorAll('.edu-item'));
        items.forEach((it, i) => { it.classList.add('anim-slide-right'); it.style.transitionDelay = (i * 80) + 'ms'; it.classList.add('in-view'); });
      }

      if (el.id === 'about') {
        const left = el.querySelector('.about-left');
        const pic = el.querySelector('.hero-pic-right img');
        if (left) { left.classList.add('anim-fade-up', 'in-view'); }
        if (pic) { pic.classList.add('pulse-glow'); }
      }

      // Hero area: make headline and pic animate in
      if (el.id === 'home' || el.classList.contains('hero')) {
        const big = el.querySelector('.big-name') || document.querySelector('.name');
        const pic = el.querySelector('.hero-pic img');
        big && big.classList.add('in-view');
        pic && pic.classList.add('pulse-glow');
      }

      // mark active section on body for page-wide hooks
      if (el.id) document.body.dataset.activeSection = el.id;

      obs.unobserve(el);
    });
  }, { threshold: 0.16 });

  revealEls.forEach(el => { el.classList.add('reveal'); revealObserver.observe(el); });
}

// Back-to-top button
const backToTop = document.createElement('button');
backToTop.id = 'backToTop';
backToTop.type = 'button';
backToTop.title = 'Back to top';
backToTop.innerHTML = '<i class="fa-solid fa-chevron-up"></i>';
document.body.appendChild(backToTop);

window.addEventListener('scroll', () => {
  if (window.scrollY > 400) backToTop.classList.add('show');
  else backToTop.classList.remove('show');
}  );

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Footer year update
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Ensure contact link uses mailto: if it looks like an email
$$('a').forEach(a => {
  const href = a.getAttribute('href') || '';
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailPattern.test(href) && !href.startsWith('mailto:')) {
    a.setAttribute('href', `mailto:${href}`);
  }
});

function copyText(text, msg) {
  if (!navigator.clipboard) return;
  navigator.clipboard.writeText(text).then(() => {
    const el = document.getElementById('copyFeedback');
    if (!el) return;
    el.textContent = msg || 'Copied!';
    el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 2200);
  }).catch(() => {
    // Clipboard write failed or unsupported
  });
}

/* ====== Typing effect for hero roles ====== */
(function(){
  const typed = document.querySelector('.typed');
  if (!typed) return;
  const roles = (typed.dataset.roles || '').split('|').map(r => r.trim()).filter(Boolean);
  let idx = 0, char = 0, deleting = false;
  const typeSpeed = 80, deleteSpeed = 40, wait = 1200;

  function tick(){
    const full = roles[idx % roles.length];
    if (!deleting) {
      char++;
      typed.textContent = full.slice(0,char);
      if (char === full.length) { deleting = true; setTimeout(tick, wait); return; }
    } else {
      char--;
      typed.textContent = full.slice(0,char);
      if (char === 0) { deleting = false; idx++; }
    }
    setTimeout(tick, deleting ? deleteSpeed : typeSpeed);
  }
  tick();
})();

/* ====== Skill counters animation trigger when skills reveal ====== */
function animateSkills(){
  const skillsSection = document.getElementById('skills');
  if (!skillsSection || skillsSection.dataset.animated === 'true') return;
  skillsSection.dataset.animated = 'true';
  $$('.skill').forEach(skill => {
    const fill = skill.querySelector('.skill-fill');
    const percentEl = skill.querySelector('.skill-percent');
    const target = parseInt((percentEl.textContent || '0').replace('%',''),10) || 0;
    // set width from CSS var
    const w = getComputedStyle(fill).getPropertyValue('--w') || (target + '%');
    fill.style.width = w;
    // animate number
    let startTime = null;
    const duration = 900;
    function step(time){
      if (!startTime) startTime = time;
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      percentEl.textContent = Math.round(progress * target) + '%';
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

/* ====== Integrate with existing reveal observer: call animateSkills when #skills appears ====== */
// Re-create a small observer for the skills container
if ('IntersectionObserver' in window) {
  const skillsObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateSkills();
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  const skillsEl = document.getElementById('skills');
  if (skillsEl) skillsObs.observe(skillsEl);
}

/* ====== Card tilt interaction ====== */
$$('.card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; const y = e.clientY - rect.top;
    const cx = rect.width/2; const cy = rect.height/2;
    const dx = (x - cx) / cx; const dy = (y - cy) / cy;
    const tiltX = (dy * 6).toFixed(2); const tiltY = (-dx * 6).toFixed(2);
    card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(0) scale(1.02)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

/* ====== Subtle hero parallax based on mouse move (throttled) ====== */
(function(){
  const hero = document.querySelector('.hero-header');
  if (!hero) return;
  let raf = null;
  hero.addEventListener('mousemove', e => {
    const x = (e.clientX / window.innerWidth - 0.5) * 6; // range -3 to 3
    const y = (e.clientY / window.innerHeight - 0.5) * 6;
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(()=>{
      hero.style.backgroundPosition = `${50 - x}% ${50 - y}%`;
    });
  });
  hero.addEventListener('mouseleave',()=>{ hero.style.backgroundPosition = 'center'; });
})();

/* ====== Personal gallery modal behavior ====== */
(function(){
  const modal = document.getElementById('gallery-modal');
  if (!modal) return;
  const imgEl = modal.querySelector('.modal-image');
  const thumbs = Array.from(modal.querySelectorAll('.thumb'));
  const btnOpen = document.getElementById('open-gallery');
  const btnClose = modal.querySelector('.modal-close');
  const btnNext = modal.querySelector('.modal-next');
  const btnPrev = modal.querySelector('.modal-prev');
  let current = 0;
  // Build images array (prefer local assets, fall back to data-fallback if local missing)
  const images = thumbs.map(t => t.getAttribute('src'));
  const fallbacks = thumbs.map(t => t.dataset.fallback);

  function show(index){
    current = (index + images.length) % images.length;
    // attempt to load local image, if it fails the onerror will switch to fallback
    imgEl.src = images[current];
    imgEl.onerror = () => { if (fallbacks[current]) imgEl.src = fallbacks[current]; };
    thumbs.forEach((t,i)=> t.setAttribute('aria-selected', i===current ? 'true' : 'false'));
  }

  function open(){ modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; show(0); }
  function close(){ modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  btnOpen && btnOpen.addEventListener('click', open);
  btnClose && btnClose.addEventListener('click', close);
  modal.querySelector('[data-close]')?.addEventListener('click', close);
  btnNext && btnNext.addEventListener('click', ()=> show(current+1));
  btnPrev && btnPrev.addEventListener('click', ()=> show(current-1));
  thumbs.forEach((t,i)=> t.addEventListener('click', ()=> show(i)));

  // keyboard support
  document.addEventListener('keydown', (e)=>{
    if (modal.getAttribute('aria-hidden') === 'false'){
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(current+1);
      if (e.key === 'ArrowLeft') show(current-1);
    }
  });

  // close on resize small devices when opened
  window.addEventListener('resize', ()=>{ if (modal.getAttribute('aria-hidden') === 'false') show(current); });
})();

// Scroll progress bar
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  window.addEventListener('scroll', () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = window.scrollY;
    const progress = (scrolled / scrollable) * 100;
    scrollProgress.style.width = progress + '%';
  });
}
