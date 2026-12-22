/**
 * Laboratorio: filtros accesibles, selector de color de acento y visores Sketchfab
 * con fachada (el iframe solo existe mientras el usuario lo usa).
 */
import { t } from './i18n.js';

/* ---------------- Filtros ---------------- */
function initFilters() {
  const buttons = document.querySelectorAll('.filter');
  const items = document.querySelectorAll('.lab-item');
  const status = document.getElementById('filter-status');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      let shown = 0;
      items.forEach((item) => {
        const match = filter === '*' || item.dataset.cat === filter;
        if (match) {
          shown++;
          if (item.hidden) {
            item.hidden = false;
            item.classList.remove('is-entering');
            void item.offsetWidth; // reinicia la animación de entrada
            item.classList.add('is-entering');
          }
        } else {
          item.hidden = true;
          item.querySelectorAll('.embed-facade.is-live').forEach(closeEmbed);
        }
      });
      if (status) status.textContent = t('lab.status', { n: shown });
    });
  });
}

/* ---------------- Selector de acento ---------------- */
const DEFAULT_ACCENT = '#c9a96e';

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}
function luminance([r, g, b]) {
  const c = [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(l1, l2) { return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }

/** Limita la luminosidad para que el acento siga siendo legible sobre fondos oscuros. */
function clampForReadability([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  let l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  l = Math.min(0.8, Math.max(0.62, l)); // legible como texto sobre fondo oscuro (≈ 4.5:1 o más)
  s = Math.max(s, 0.35);
  const hue2rgb = (p, q, x) => {
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hue2rgb(p, q, h + 1 / 3), hue2rgb(p, q, h), hue2rgb(p, q, h - 1 / 3)].map((v) => v * 255);
}

function applyAccent(hex, { persist = true } = {}) {
  const root = document.documentElement;
  const out = document.getElementById('accent-value');
  const isDefault = !hex || hex.toLowerCase() === DEFAULT_ACCENT;
  const requested = (hex || DEFAULT_ACCENT).toLowerCase();

  if (isDefault) {
    root.style.removeProperty('--accent-custom');
    root.style.removeProperty('--on-accent-custom');
    root.classList.remove('has-custom-accent');
    if (persist) { try { localStorage.removeItem('ln-accent'); } catch { /* */ } }
    hex = DEFAULT_ACCENT;
  } else {
    const rgb = clampForReadability(hexToRgb(hex));
    hex = rgbToHex(rgb);
    const L = luminance(rgb);
    const on = contrast(L, 0) >= contrast(L, 1) ? '#141414' : '#ffffff';
    root.style.setProperty('--accent-custom', hex);
    root.style.setProperty('--on-accent-custom', on);
    root.classList.add('has-custom-accent');
    if (persist) { try { localStorage.setItem('ln-accent', JSON.stringify({ accent: hex, on, picked: requested })); } catch { /* */ } }
  }

  if (out) out.value = hex;
  document.querySelectorAll('.swatch').forEach((s) => {
    s.setAttribute('aria-pressed', String(s.dataset.color.toLowerCase() === requested));
  });
}

function drawPalette(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { width: w, height: h } = canvas;
  const gh = ctx.createLinearGradient(0, 0, w, 0);
  ['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff0000']
    .forEach((c, i, a) => gh.addColorStop(i / (a.length - 1), c));
  ctx.fillStyle = gh;
  ctx.fillRect(0, 0, w, h);
  const gv = ctx.createLinearGradient(0, 0, 0, h);
  gv.addColorStop(0, 'rgba(255,255,255,1)');
  gv.addColorStop(0.5, 'rgba(255,255,255,0)');
  gv.addColorStop(0.5, 'rgba(0,0,0,0)');
  gv.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = gv;
  ctx.fillRect(0, 0, w, h);
  return ctx;
}

function initPicker() {
  const card = document.getElementById('accent-picker');
  if (!card) return;
  const canvas = card.querySelector('.picker__canvas');
  const ctx = drawPalette(canvas);

  const pick = (e) => {
    const rect = canvas.getBoundingClientRect();
    // Corrige el escalado CSS del canvas (getImageData trabaja en píxeles del canvas)
    const x = Math.min(canvas.width - 1, Math.max(0, ((e.clientX - rect.left) / rect.width) * canvas.width));
    const y = Math.min(canvas.height - 1, Math.max(0, ((e.clientY - rect.top) / rect.height) * canvas.height));
    const [r, g, b] = ctx.getImageData(x, y, 1, 1).data;
    applyAccent(rgbToHex([r, g, b]));
  };
  let dragging = false;
  canvas.addEventListener('pointerdown', (e) => { dragging = true; canvas.setPointerCapture(e.pointerId); pick(e); });
  canvas.addEventListener('pointermove', (e) => { if (dragging) pick(e); });
  canvas.addEventListener('pointerup', () => { dragging = false; });
  canvas.addEventListener('pointercancel', () => { dragging = false; });

  card.querySelectorAll('.swatch').forEach((s) => s.addEventListener('click', () => applyAccent(s.dataset.color)));
  document.getElementById('accent-reset')?.addEventListener('click', () => applyAccent(null));

  // Estado inicial (el <head> ya aplicó el color guardado; acá se sincroniza la UI)
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('ln-accent') || 'null'); } catch { /* */ }
  applyAccent(saved?.picked || saved?.accent || null, { persist: false });
}

/* ---------------- Fachadas de Sketchfab ---------------- */
function closeEmbed(facade) {
  facade.querySelector('iframe')?.remove();
  facade.querySelector('.embed-facade__close')?.remove();
  facade.classList.remove('is-live');
  facade.querySelector('.embed-facade__play').hidden = false;
}

function openEmbed(facade) {
  // Solo un visor activo a la vez: libera memoria y GPU (importante en celulares)
  document.querySelectorAll('.embed-facade.is-live').forEach((f) => { if (f !== facade) closeEmbed(f); });

  const iframe = document.createElement('iframe');
  iframe.src = facade.dataset.embed;
  iframe.title = facade.dataset.title;
  iframe.allow = 'autoplay; fullscreen; xr-spatial-tracking';
  iframe.loading = 'eager';
  facade.append(iframe);

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'icon-btn embed-facade__close';
  close.setAttribute('aria-label', t('lab.close3d'));
  close.innerHTML = '<svg class="icon" aria-hidden="true"><use href="assets/img/icons.svg#i-x-lg"/></svg>';
  close.addEventListener('click', () => {
    closeEmbed(facade);
    facade.querySelector('.embed-facade__play').focus();
  });
  facade.append(close);

  facade.querySelector('.embed-facade__play').hidden = true;
  facade.classList.add('is-live');
  iframe.focus();
}

function initFacades() {
  const facades = document.querySelectorAll('.embed-facade');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // Al salir completamente de la vista se descarga el visor
      if (!entry.isIntersecting && entry.target.classList.contains('is-live')) closeEmbed(entry.target);
    });
  });
  facades.forEach((f) => {
    f.querySelector('img')?.addEventListener('error', (e) => e.target.classList.add('is-broken'));
    f.querySelector('.embed-facade__play').addEventListener('click', () => openEmbed(f));
    io.observe(f);
  });
}

export function initLab() {
  initFilters();
  initPicker();
  initFacades();
}
