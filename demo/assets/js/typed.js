/**
 * Texto rotativo del hero (reemplaza a Typed.js, ~60 líneas sin dependencias).
 * - Solo decorativo: la lista completa está en un texto oculto accesible.
 * - Con movimiento reducido muestra el primer rol sin animar.
 * - Se pausa cuando el hero no está visible o la pestaña está oculta.
 */
import { t } from './i18n.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initTyped() {
  const el = document.getElementById('typed');
  if (!el) return;

  let roles = t('hero.roles');
  let i = 0;
  let pos = 0;
  let deleting = false;
  let timer = null;
  let visible = true;

  const stop = () => { clearTimeout(timer); timer = null; };
  const schedule = (ms) => { stop(); timer = setTimeout(tick, ms); };

  function tick() {
    if (!visible || document.hidden) { timer = null; return; }
    const word = roles[i];
    if (!deleting) {
      pos++;
      el.textContent = word.slice(0, pos);
      if (pos === word.length) { deleting = true; return schedule(1900); }
      return schedule(45);
    }
    pos--;
    el.textContent = word.slice(0, pos);
    if (pos === 0) { deleting = false; i = (i + 1) % roles.length; return schedule(350); }
    schedule(22);
  }

  function restart() {
    stop();
    roles = t('hero.roles');
    i = 0; pos = 0; deleting = false;
    if (REDUCED.matches) { el.textContent = roles[0]; return; }
    el.textContent = '';
    schedule(400);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !timer && !REDUCED.matches) schedule(200);
  }).observe(el);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && visible && !timer && !REDUCED.matches) schedule(200);
  });
  document.addEventListener('langchange', restart);
  REDUCED.addEventListener('change', restart);
  restart();
}
