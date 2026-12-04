// My Journey in Software Testing — interactions and scroll animations
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // hero entrance
  requestAnimationFrame(() => document.body.classList.add('loaded'));

  // typing effect for the outlined word
  const typeEl = $('[data-type]');
  if (typeEl) {
    const word = typeEl.dataset.type;
    if (reduce) { typeEl.textContent = word; }
    else {
      typeEl.textContent = '';
      let i = 0;
      setTimeout(function tick() {
        typeEl.textContent = word.slice(0, ++i);
        if (i < word.length) setTimeout(tick, 120);
      }, 900);
    }
  }

  // staggered children get their delays
  $$('.stagger').forEach(group => {
    [...group.children].forEach((c, i) => { c.style.transitionDelay = `${i * 70}ms`; });
  });

  // count-up numbers
  const countUp = el => {
    const end = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split('.')[1] || '').length;
    if (reduce) { el.textContent = end.toFixed(dec); return; }
    const dur = 1300, t0 = performance.now();
    const step = now => {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (end * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('[data-count]', e.target).forEach(countUp);
      if (e.target.matches('[data-count]')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.rv, .stagger, .lists .card').forEach(el => io.observe(el));

  // timeline rail + cycle nodes fill as you scroll
  const tl = $('.timeline');
  const rail = $('.timeline .rail i');
  const cycles = $$('.cyc');
  // quote words light up as you scroll
  const words = $$('.quote .w');

  const nav = $('.nav');
  const bar = $('.progress');
  const top = $('.to-top');
  const links = $$('.nav ul a');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY, vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('scrolled', y > 10);
    top.classList.toggle('show', y > vh);

    if (tl && rail) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(Math.max((vh * 0.7 - r.top) / r.height, 0), 1);
      rail.style.transform = `scaleY(${reduce ? 1 : p})`;
      cycles.forEach(c => {
        const cr = c.getBoundingClientRect();
        c.classList.toggle('on', reduce || cr.top < vh * 0.7);
      });
    }
    if (words.length && !reduce) {
      const q = $('.quote').getBoundingClientRect();
      const p = Math.min(Math.max((vh * 0.85 - q.top) / (q.height + vh * 0.35), 0), 1);
      const lit = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < lit));
    }
    let current = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top < vh * 0.4) current = '#' + s.id; });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // mobile menu
  const menuBtn = $('.menu-btn');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  links.forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));

  // evidence lightbox
  const lb = $('.lightbox');
  const lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let lastFocus = null;
  $$('.shot button').forEach(b => b.addEventListener('click', () => {
    const img = $('img', b);
    lbImg.src = img.src; lbImg.alt = img.alt; lbCap.textContent = img.alt;
    lastFocus = b;
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    $('.close', lb).focus();
  }));
  const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); if (lastFocus) lastFocus.focus(); };
  $('.close', lb).addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('open')) close(); });
})();
