/**
 * Animaciones Lottie con dotlottie-web (alojado localmente, versión fija 0.84.0).
 * - La librería y su WASM se descargan solo cuando la primera animación se acerca a la vista.
 * - Cada animación se crea al acercarse (200 px de margen) y se congela fuera de pantalla
 *   (freezeOnOffscreen), incluidas las ocultas por los filtros.
 * - Botón de pausa en cada animación (WCAG 2.2.2) y respeto de prefers-reduced-motion.
 * - Si la librería o el archivo fallan, se muestra un ícono alternativo.
 */
import { t } from './i18n.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LIB_URL = new URL('../vendor/dotlottie-web-0.84.0/dotlottie-web.js', import.meta.url).href;
const WASM_URL = new URL('../vendor/dotlottie-web-0.84.0/dotlottie-player.wasm', import.meta.url).href;

let libPromise = null;
function loadLib() {
  if (!libPromise) {
    libPromise = import(LIB_URL).then((mod) => {
      mod.DotLottie.setWasmUrl(WASM_URL);
      return mod.DotLottie;
    });
  }
  return libPromise;
}

function setToggleState(btn, paused) {
  btn.setAttribute('aria-pressed', String(paused));
  btn.setAttribute('aria-label', paused ? t('a11y.playAnim') : t('a11y.pauseAnim'));
}

async function mount(frame) {
  const canvas = frame.querySelector('canvas');
  const toggle = frame.querySelector('.anim-toggle');
  let DotLottie;
  try {
    DotLottie = await loadLib();
  } catch (err) {
    console.warn('[lottie] No se pudo cargar la librería:', err);
    frame.classList.add('is-failed');
    return;
  }

  const player = new DotLottie({
    canvas,
    src: frame.dataset.lottie,
    autoplay: !REDUCED,
    loop: true,
    layout: { fit: 'contain', align: [0.5, 0.5] },
    renderConfig: {
      autoResize: true,
      freezeOnOffscreen: true,
      devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2)
    }
  });

  player.addEventListener('load', () => {
    frame.classList.add('is-ready');
    if (toggle) setToggleState(toggle, REDUCED);
  });
  player.addEventListener('loadError', (e) => {
    console.warn('[lottie] Error al cargar', frame.dataset.lottie, e?.error || '');
    frame.classList.add('is-failed');
  });

  toggle?.addEventListener('click', () => {
    const paused = toggle.getAttribute('aria-pressed') === 'true';
    if (paused) player.play(); else player.pause();
    setToggleState(toggle, !paused);
  });
}

export function initLottie() {
  const frames = document.querySelectorAll('.lottie-frame[data-lottie]');
  if (!frames.length) return;

  // Ahorro de datos: no se descarga el motor (~480 KB comprimido); se muestran íconos estáticos.
  if (navigator.connection?.saveData) {
    frames.forEach((f) => f.classList.add('is-failed'));
    return;
  }

  document.addEventListener('langchange', () => {
    frames.forEach((f) => {
      const btn = f.querySelector('.anim-toggle');
      if (btn) setToggleState(btn, btn.getAttribute('aria-pressed') === 'true');
    });
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      mount(entry.target);
    });
  }, { rootMargin: '200px 0px' });

  frames.forEach((f) => io.observe(f));
}
