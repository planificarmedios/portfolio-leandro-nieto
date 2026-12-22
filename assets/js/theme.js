/**
 * Modo claro/oscuro.
 * El tema inicial se aplica con un script mínimo en el <head> (sin parpadeo).
 * Por identidad del sitio, el modo por defecto es oscuro; la elección se recuerda.
 */
import { t } from './i18n.js';

const KEY = 'ln-theme';

function current() {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function sync() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isLight = current() === 'light';
  btn.setAttribute('aria-pressed', String(isLight));
  btn.setAttribute('aria-label', isLight ? t('theme.toDark') : t('theme.toLight'));
}

export function initTheme() {
  const btn = document.getElementById('theme-toggle');
  btn?.addEventListener('click', () => {
    const next = current() === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch { /* sin almacenamiento */ }
    sync();
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
  });
  document.addEventListener('langchange', sync);
  sync();
}
