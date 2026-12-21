/**
 * Sección 3D y realidad aumentada.
 *
 * Visor (model-viewer 4.4.0, alojado localmente):
 * - El script (~1 MB, ~290 KB comprimido) se importa solo cuando la sección se acerca a la vista.
 * - Antes se muestra un póster estático; si no hay WebGL o falla la carga, queda el póster + aviso.
 * - Con "ahorro de datos" activo, el modelo se carga solo si el usuario lo pide.
 * - AR: WebXR (Android/Chrome), Scene Viewer (Android) y Quick Look (iOS; model-viewer genera el USDZ).
 *   El botón AR aparece solo si el dispositivo lo admite (canActivateAR).
 * - touch-action="pan-y": en celulares se puede seguir haciendo scroll vertical sobre el modelo.
 *
 * Tarjeta de profundidad: CSS 3D, activable con mouse, teclado o toque.
 */
import { t } from './i18n.js';

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const MV_URL = new URL('../vendor/model-viewer-4.4.0/model-viewer.min.js', import.meta.url).href;
const MESHOPT_URL = new URL('../vendor/model-viewer-4.4.0/meshopt_decoder.js', import.meta.url).href;
const MODEL_URL = new URL('../models/helicopter.glb', import.meta.url).href;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function initViewer() {
  const card = document.getElementById('viewer-card');
  const stage = document.getElementById('viewer-stage');
  if (!card || !stage) return;

  const msg = stage.querySelector('.viewer__msg');
  const progress = stage.querySelector('.viewer__progress');
  const bar = progress.querySelector('span');
  const btnLoad = document.getElementById('viewer-load');
  const btnAnim = document.getElementById('viewer-anim');
  const btnRotate = document.getElementById('viewer-rotate');
  const btnReset = document.getElementById('viewer-reset');
  const btnAR = document.getElementById('viewer-ar');
  const hint = document.getElementById('ar-hint');

  let state = 'idle'; // idle | loading | ready | error
  let msgKey = null;
  let mv = null;

  const say = (key, isError = false) => {
    msgKey = key;
    msg.textContent = key ? t(key) : '';
    msg.classList.toggle('is-error', isError);
  };

  document.addEventListener('langchange', () => {
    if (msgKey) msg.textContent = t(msgKey);
    if (mv?.canActivateAR) hint.textContent = t('xr.hintAR');
  });

  if (!hasWebGL()) {
    say('xr.noWebgl', true);
    return;
  }

  async function load() {
    if (state !== 'idle') return;
    state = 'loading';
    btnLoad.hidden = true;
    say('xr.loading');
    progress.hidden = false;

    try {
      // Debe definirse antes de importar model-viewer: decodificador meshopt local (sin CDN).
      window.ModelViewerElement = Object.assign(window.ModelViewerElement || {}, { meshoptDecoderLocation: MESHOPT_URL });
      await import(MV_URL);
      await customElements.whenDefined('model-viewer');
    } catch (err) {
      console.warn('[3D] No se pudo cargar model-viewer:', err);
      state = 'error';
      progress.hidden = true;
      say('xr.error', true);
      return;
    }

    mv = document.createElement('model-viewer');
    mv.setAttribute('src', MODEL_URL);
    mv.setAttribute('alt', t('xr.posterAlt'));
    mv.setAttribute('camera-controls', '');
    mv.setAttribute('touch-action', 'pan-y');
    mv.setAttribute('shadow-intensity', '1');
    mv.setAttribute('exposure', '1');
    mv.setAttribute('interaction-prompt', 'none');
    mv.setAttribute('ar', '');
    mv.setAttribute('ar-modes', 'webxr scene-viewer quick-look');
    mv.setAttribute('ar-scale', 'auto');
    mv.setAttribute('loading', 'eager');
    if (!REDUCED) {
      mv.setAttribute('auto-rotate', '');
      mv.setAttribute('autoplay', '');
    }
    // Botón AR propio (model-viewer muestra el slot solo si el AR es posible); se oculta el predeterminado.
    const arSlot = document.createElement('span');
    arSlot.slot = 'ar-button';
    arSlot.hidden = true;
    mv.append(arSlot);

    mv.addEventListener('progress', (e) => {
      bar.style.width = `${Math.round((e.detail.totalProgress || 0) * 100)}%`;
    });

    mv.addEventListener('load', () => {
      state = 'ready';
      card.classList.add('is-loaded');
      progress.hidden = true;
      say(null);
      [btnAnim, btnRotate, btnReset].forEach((b) => { b.disabled = false; });
      btnAnim.setAttribute('aria-pressed', String(!mv.paused));
      btnRotate.setAttribute('aria-pressed', String(mv.autoRotate));
      if (mv.canActivateAR) {
        btnAR.hidden = false;
        hint.textContent = t('xr.hintAR');
      }
    });

    mv.addEventListener('error', (e) => {
      console.warn('[3D] Error de model-viewer:', e.detail);
      state = 'error';
      progress.hidden = true;
      mv.remove();
      say('xr.error', true);
    });

    mv.addEventListener('ar-status', (e) => {
      if (e.detail.status === 'failed') say('xr.arFailed', true);
    });

    stage.prepend(mv);
  }

  btnAnim.addEventListener('click', () => {
    if (!mv) return;
    if (mv.paused) mv.play(); else mv.pause();
    btnAnim.setAttribute('aria-pressed', String(!mv.paused));
  });
  btnRotate.addEventListener('click', () => {
    if (!mv) return;
    mv.autoRotate = !mv.autoRotate;
    btnRotate.setAttribute('aria-pressed', String(mv.autoRotate));
  });
  btnReset.addEventListener('click', () => {
    if (!mv) return;
    mv.cameraOrbit = 'auto auto auto';
    mv.cameraTarget = 'auto auto auto';
    mv.fieldOfView = 'auto';
    mv.jumpCameraToGoal?.();
  });
  btnAR.addEventListener('click', () => {
    mv?.activateAR().catch(() => say('xr.arFailed', true));
  });
  btnLoad.addEventListener('click', load);

  // Ahorro de datos: no se descarga nada pesado sin pedirlo.
  if (navigator.connection?.saveData) {
    btnLoad.hidden = false;
    say('xr.saveData');
    return;
  }

  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      load();
    }
  }, { rootMargin: '400px 0px' });
  io.observe(card);
}

function initDepthCard() {
  const btn = document.querySelector('.depth');
  btn?.addEventListener('click', () => {
    btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
  });
}

export function initImmersive() {
  initViewer();
  initDepthCard();
}
