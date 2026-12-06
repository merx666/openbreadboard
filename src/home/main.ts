// OpenBreadboard homepage: fonts, brand mark, icons, the power-up log, i18n, analytics & 3D board viewer.
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './home.css';
import { markSvg } from '../ui/logo';
import { icon } from '../ui/icons';
import { getLang, onLangChange, type Lang } from '../i18n';
import { bindDeclarativeAnalytics } from '../lib/analytics';
import { LANDING_PL, LANDING_EN } from './translations';
import { Hero3DViewer } from './hero3d';

// Share links made before the homepage existed pointed at "/#s=…": hand them to the app.
if (location.hash.startsWith('#s=')) location.replace(`/app.html${location.hash}`);

// Inject inline SVG brand mark & icons.
for (const el of document.querySelectorAll('[data-mark]')) el.innerHTML = markSvg(26);
for (const el of document.querySelectorAll<HTMLElement>('[data-icon]')) el.innerHTML = icon(el.dataset.icon!, 20);
for (const el of document.querySelectorAll('[data-year]')) el.textContent = String(new Date().getFullYear());

/** Synchronizes static page sections cleanly when landing language switches dynamically. */
function renderLandingText(lang: Lang): void {
  const dict = lang === 'en' ? LANDING_EN : LANDING_PL;
  document.documentElement.lang = lang;

  const setTxt = (selector: string, text: string) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = text;
  };

  setTxt('.skip', dict.skip);

  // Header nav
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.nav nav a');
  if (navLinks[0]) navLinks[0].textContent = dict.nav.bench;
  if (navLinks[1]) navLinks[1].textContent = dict.nav.faults;
  if (navLinks[2]) navLinks[2].textContent = dict.nav.boards;
  if (navLinks[3]) navLinks[3].textContent = dict.nav.challenges;
  if (navLinks[4]) navLinks[4].textContent = dict.nav.docs;
  if (navLinks[5]) navLinks[5].textContent = dict.nav.mods;
  setTxt('#nav-open-bench', dict.nav.cta);

  // Hero copy & CTAs
  setTxt('.hero-copy .eyebrow', dict.hero.eyebrow);
  setTxt('.hero-copy h1', dict.hero.title);
  setTxt('.hero-copy .lede', dict.hero.lede);

  const heroPrimary = document.querySelector<HTMLAnchorElement>('#hero-cta-primary');
  if (heroPrimary) heroPrimary.innerHTML = `${dict.hero.ctaPrimary} <span aria-hidden="true">→</span>`;
  setTxt('#hero-cta-secondary', dict.hero.ctaSecondary);
  setTxt('#hero-cta-github-lbl', dict.hero.ctaGithub);
  setTxt('#hero-micro', dict.hero.micro);
  setTxt('.hero-copy .req', dict.hero.req);

  setTxt('#quick-label', dict.hero.quickLabel);
  setTxt('#quick-kicad', dict.hero.quickKicad);
  setTxt('#quick-gerber', dict.hero.quickGerber);
  setTxt('#quick-create', dict.hero.quickCreate);
  setTxt('#quick-mod', dict.hero.quickMod);

  setTxt('#hero-frame-title', dict.hero.frameTitle);
  setTxt('#hero-btn-orbit', dict.hero.btnOrbit);
  setTxt('#hero-btn-top', dict.hero.btnTop);
  setTxt('#hero-btn-bottom', dict.hero.btnBottom);
  setTxt('#hero-btn-reset', dict.hero.btnReset);
  setTxt('#hero-open-board-link', dict.hero.btnOpen);
  setTxt('#hero-3d-hint-text', dict.hero.hint);
  setTxt('#hero-figcaption', dict.hero.figcaption);

  setTxt('.bootlog .term-note', dict.bootlog.note);

  // How it works
  const howSec = document.querySelector('#how-it-works');
  if (howSec) {
    const eye = howSec.querySelector('.eyebrow');
    if (eye) eye.textContent = dict.howItWorks.eyebrow;
    const h2 = howSec.querySelector('h2');
    if (h2) h2.textContent = dict.howItWorks.title;
    const stepCards = howSec.querySelectorAll('.step-card');
    dict.howItWorks.steps.forEach((step, idx) => {
      const card = stepCards[idx];
      if (!card) return;
      const num = card.querySelector('.step-num');
      const h3 = card.querySelector('h3');
      const p = card.querySelector('p');
      if (num) num.textContent = step.num;
      if (h3) h3.textContent = step.title;
      if (p) p.textContent = step.desc;
    });
  }

  // Bench section
  const bench = document.querySelector('#bench');
  if (bench) {
    const bEye = bench.querySelector('.eyebrow');
    if (bEye) bEye.textContent = dict.bench.eyebrow;
    const bH2 = bench.querySelector('h2');
    if (bH2) bH2.textContent = dict.bench.title;
    const bLede = bench.querySelector('.section-lede');
    if (bLede) bLede.textContent = dict.bench.lede;
    const cards = bench.querySelectorAll('.card');
    dict.bench.cards.forEach((item, idx) => {
      const card = cards[idx];
      if (!card) return;
      const h3 = card.querySelector('h3');
      const p = card.querySelector('p');
      if (h3) h3.textContent = item.title;
      if (p) p.textContent = item.desc;
    });
  }

  // Faults section
  const faults = document.querySelector('#faults');
  if (faults) {
    const fEye = faults.querySelector('.eyebrow');
    if (fEye) fEye.textContent = dict.faults.eyebrow;
    const fH2 = faults.querySelector('h2');
    if (fH2) fH2.textContent = dict.faults.title;
    const fLede = faults.querySelector('.section-lede');
    if (fLede) fLede.textContent = dict.faults.lede;
    const tags = faults.querySelectorAll('.tags li');
    dict.faults.tags.forEach((tag, idx) => {
      if (tags[idx]) tags[idx].textContent = tag;
    });
  }

  // Boards section
  const boards = document.querySelector('#boards');
  if (boards) {
    const bEye = boards.querySelector('.eyebrow');
    if (bEye) bEye.textContent = dict.boards.eyebrow;
    const bH2 = boards.querySelector('h2');
    if (bH2) bH2.textContent = dict.boards.title;
    const ledes = boards.querySelectorAll('.section-lede');
    if (ledes[0]) ledes[0].textContent = dict.boards.lede1;
    if (ledes[1]) {
      ledes[1].innerHTML = `${dict.boards.lede2Prefix} <a href="/modding.html">${dict.nav.mods}</a>.`;
    }
    const honest = boards.querySelector('.honest');
    if (honest) {
      const hEye = honest.querySelector('.eyebrow');
      if (hEye) hEye.textContent = dict.boards.honestEyebrow;
      const h3 = honest.querySelector('h3');
      if (h3) h3.textContent = dict.boards.honestTitle;
      const p = honest.querySelector('p:not(.eyebrow)');
      if (p) p.textContent = dict.boards.honestDesc;
    }
  }

  // Audience section
  const audience = document.querySelector('#audience');
  if (audience) {
    const aEye = audience.querySelector('.eyebrow');
    if (aEye) aEye.textContent = dict.audience.eyebrow;
    const aH2 = audience.querySelector('h2');
    if (aH2) aH2.textContent = dict.audience.title;
    const cards = audience.querySelectorAll('.persona-card');
    dict.audience.cards.forEach((item, idx) => {
      const card = cards[idx];
      if (!card) return;
      const tag = card.querySelector('.persona-tag');
      const h3 = card.querySelector('h3');
      const p = card.querySelector('p');
      if (tag) tag.textContent = item.tag;
      if (h3) h3.textContent = item.title;
      if (p) p.textContent = item.desc;
    });
  }

  // Comparison table
  const compare = document.querySelector('#comparison');
  if (compare) {
    const cEye = compare.querySelector('.eyebrow');
    if (cEye) cEye.textContent = dict.comparison.eyebrow;
    const cH2 = compare.querySelector('h2');
    if (cH2) cH2.textContent = dict.comparison.title;
    const cLede = compare.querySelector('.section-lede');
    if (cLede) cLede.textContent = dict.comparison.lede;
    const ths = compare.querySelectorAll('thead th');
    if (ths[0]) ths[0].textContent = dict.comparison.colFeature;
    if (ths[1]) ths[1].textContent = dict.comparison.colOb;
    if (ths[2]) ths[2].textContent = dict.comparison.colDesktop;
    if (ths[3]) ths[3].textContent = dict.comparison.colPassive;
    const rows = compare.querySelectorAll('tbody tr');
    dict.comparison.rows.forEach((r, idx) => {
      const row = rows[idx];
      if (!row) return;
      const tds = row.querySelectorAll('td');
      if (tds[0]) tds[0].textContent = r.criterion;
      if (tds[1]) tds[1].textContent = r.openBreadboard;
      if (tds[2]) tds[2].textContent = r.desktopEdas;
      if (tds[3]) tds[3].textContent = r.videoCourses;
    });
  }

  // Challenges
  const challenges = document.querySelector('#challenges');
  if (challenges) {
    const cEye = challenges.querySelector('.eyebrow');
    if (cEye) cEye.textContent = dict.challenges.eyebrow;
    const cH2 = challenges.querySelector('h2');
    if (cH2) cH2.textContent = dict.challenges.title;
    const cLede = challenges.querySelector('.section-lede');
    if (cLede) cLede.textContent = dict.challenges.lede;
  }

  // FAQ
  const faq = document.querySelector('#faq');
  if (faq) {
    const eye = faq.querySelector('.eyebrow');
    if (eye) eye.textContent = dict.faq.eyebrow;
    const h2 = faq.querySelector('h2');
    if (h2) h2.textContent = dict.faq.title;
    const items = faq.querySelectorAll('.faq-item');
    dict.faq.items.forEach((entry, idx) => {
      const el = items[idx];
      if (!el) return;
      const sum = el.querySelector('summary');
      const p = el.querySelector('p');
      if (sum) sum.textContent = entry.q;
      if (p) p.textContent = entry.a;
    });
  }

  // Final CTA
  const finalSec = document.querySelector('.final');
  if (finalSec) {
    const fH2 = finalSec.querySelector('h2');
    if (fH2) fH2.textContent = dict.final.title;
    const fCta = finalSec.querySelector<HTMLAnchorElement>('.btn.primary');
    if (fCta) fCta.innerHTML = `${dict.final.cta} <span aria-hidden="true">→</span>`;
    setTxt('#final-github-cta', dict.final.ctaGithub);
  }
}

// Power-up log animation respecting prefers-reduced-motion
const log = document.querySelector<HTMLElement>('[data-bootlog] code');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (log && !reduce && 'IntersectionObserver' in window) {
  const lines = log.textContent!.split('\n');
  log.textContent = '';
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    let i = 0;
    const next = () => {
      if (i >= lines.length) {
        log.classList.add('done');
        return;
      }
      const line = document.createElement('span');
      line.className = i === lines.length - 1 ? 'ok' : i === 0 ? 'cmd' : '';
      line.textContent = lines[i] + '\n';
      log.appendChild(line);
      i++;
      setTimeout(next, i === 1 ? 500 : 380);
    };
    next();
  }, { threshold: 0.4 });
  io.observe(log);
}

// Initialize 3D Interactive Hero Viewer
const heroCanvas = document.querySelector<HTMLCanvasElement>('#hero-3d-canvas');
const heroLoader = document.querySelector<HTMLElement>('#hero-3d-loader');
let heroViewer: Hero3DViewer | null = null;
if (heroCanvas) {
  heroViewer = new Hero3DViewer(heroCanvas, {
    onLoadingChange: (loading, text) => {
      if (heroLoader) {
        heroLoader.textContent = text || '';
        heroLoader.classList.toggle('active', loading);
      }
    },
  });
  void heroViewer.init();

  const btnOrbit = document.querySelector<HTMLButtonElement>('#hero-btn-orbit');
  btnOrbit?.addEventListener('click', () => {
    if (!heroViewer) return;
    const active = heroViewer.toggleAutoOrbit();
    btnOrbit.classList.toggle('active', active);
  });

  const btnTop = document.querySelector<HTMLButtonElement>('#hero-btn-top');
  btnTop?.addEventListener('click', () => {
    heroViewer?.setSide('F');
    btnOrbit?.classList.remove('active');
  });

  const btnBottom = document.querySelector<HTMLButtonElement>('#hero-btn-bottom');
  btnBottom?.addEventListener('click', () => {
    heroViewer?.setSide('B');
    btnOrbit?.classList.remove('active');
  });

  const btnReset = document.querySelector<HTMLButtonElement>('#hero-btn-reset');
  btnReset?.addEventListener('click', () => {
    heroViewer?.resetCamera();
    btnOrbit?.classList.add('active');
  });

  const selectBoard = document.querySelector<HTMLSelectElement>('#hero-board-select');
  const openBoardLink = document.querySelector<HTMLAnchorElement>('#hero-open-board-link');
  const syncBoardHref = (boardKey: string) => {
    if (openBoardLink) {
      openBoardLink.href = `/app.html?board=${encodeURIComponent(boardKey)}`;
    }
  };
  if (selectBoard) {
    syncBoardHref(selectBoard.value);
    selectBoard.addEventListener('change', () => {
      if (heroViewer && selectBoard.value) {
        void heroViewer.loadDemoBoard(selectBoard.value);
        syncBoardHref(selectBoard.value);
      }
    });
  }
}

// Keep SSR language on /en/ aligned without overriding user toggle elsewhere
const initialPageLang: Lang =
  document.documentElement.lang === 'en' || location.pathname.startsWith('/en') ? 'en' : getLang();
if (document.querySelector('#hero-open-board-link')) {
  renderLandingText(initialPageLang);
}
onLangChange((lang) => {
  if (document.querySelector('#hero-open-board-link')) renderLandingText(lang);
});
bindDeclarativeAnalytics();
