(function () {
  const doc = document.documentElement;
  const header = document.querySelector('.header');
  const toTop = document.querySelector('.totop');

  /* ---------- Header & to-top on scroll ---------- */
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > 900);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.querySelector('.menu-btn');
  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  document.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* ---------- Active nav link ---------- */
  const links = [...document.querySelectorAll('.nav__list a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navIO.observe(s));
  }

  /* ---------- Career tabs ---------- */
  const tabs = [...document.querySelectorAll('.tab')];
  const activate = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('active', on);
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activate(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus(); activate(next);
      }
    });
  });

  /* ---------- Language toggle (KO / EN) ---------- */
  const nodes = [...document.querySelectorAll('[data-i18n]')];
  nodes.forEach((n) => { n.dataset.ko = n.innerHTML; });
  const meta = {
    ko: { title: document.title, desc: document.querySelector('meta[name="description"]').content },
    en: {
      title: 'Julie Seo | Director, ELIOR MGE Institute',
      desc: 'Julie Seo, Director of ELIOR MGE Institute in Seoul. Ten years in education consulting, English teaching, conference interpreting, and Gottman emotion coaching, now supporting children, parents and a new wellness community.'
    }
  };
  const setLang = (lang) => {
    const en = lang === 'en';
    const dict = window.I18N_EN || {};
    nodes.forEach((n) => {
      const key = n.dataset.i18n;
      n.innerHTML = en && dict[key] !== undefined ? dict[key] : n.dataset.ko;
    });
    doc.lang = en ? 'en' : 'ko';
    document.title = meta[lang].title;
    document.querySelector('meta[name="description"]').content = meta[lang].desc;
    document.querySelectorAll('.lang button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    try { localStorage.setItem('lang', lang); } catch (e) {}
  };
  document.querySelectorAll('.lang button').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));

  let initial = 'ko';
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'en' || q === 'ko') initial = q;
  else {
    try { initial = localStorage.getItem('lang') || initial; } catch (e) {}
  }
  if (initial === 'en') setLang('en');
})();
