/**
 * Navegación: menú lateral desplegable (móvil/tablet), resaltado de la sección
 * activa con IntersectionObserver y botón "volver arriba".
 */

const DESKTOP = window.matchMedia('(min-width: 1200px)');

function initDrawer() {
  const sidebar = document.getElementById('sidebar');
  const openBtn = document.querySelector('.topbar__menu');
  const closeBtn = document.querySelector('.sidebar__close');
  const scrim = document.querySelector('.scrim');
  if (!sidebar || !openBtn) return;

  const open = () => {
    sidebar.classList.add('is-open');
    scrim.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => closeBtn?.focus());
  };
  const close = ({ restoreFocus = true } = {}) => {
    if (!sidebar.classList.contains('is-open')) return;
    sidebar.classList.remove('is-open');
    scrim.hidden = true;
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (restoreFocus) openBtn.focus();
  };

  openBtn.addEventListener('click', open);
  closeBtn?.addEventListener('click', () => close());
  scrim.addEventListener('click', () => close());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  sidebar.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => close({ restoreFocus: false })));
  DESKTOP.addEventListener('change', (e) => { if (e.matches) close({ restoreFocus: false }); });

  // Mantener el foco dentro del menú abierto (móvil)
  sidebar.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || DESKTOP.matches || !sidebar.classList.contains('is-open')) return;
    const items = [...sidebar.querySelectorAll('a[href], button:not([disabled])')].filter((el) => el.offsetParent !== null);
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}

function initScrollSpy() {
  const links = new Map();
  document.querySelectorAll('.nav a[href^="#"]').forEach((a) => {
    const section = document.querySelector(a.getAttribute('href'));
    if (section) links.set(section, a);
  });
  if (!links.size) return;

  // Banda fina al 40% de la altura de la ventana: la sección que la cruza es la activa
  // (independiente de lo larga que sea cada sección).
  const active = new Set();
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) active.add(entry.target); else active.delete(entry.target);
    });
    const current = [...links.keys()].find((s) => active.has(s));
    if (!current) return;
    links.forEach((a, section) => {
      if (section === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }, { rootMargin: '-40% 0px -59% 0px', threshold: 0 });

  links.forEach((_, section) => observer.observe(section));
}

function initBackToTop() {
  const btn = document.querySelector('.fab--top');
  const hero = document.getElementById('inicio');
  if (!btn || !hero) return;
  new IntersectionObserver(([entry]) => {
    btn.classList.toggle('is-visible', !entry.isIntersecting);
  }, { threshold: 0 }).observe(hero);
}

export function initNav() {
  initDrawer();
  initScrollSpy();
  initBackToTop();
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}
