/**
 * Punto de entrada. Cada funcionalidad vive en su módulo y se inicializa de forma
 * independiente: si una falla, el resto del sitio sigue funcionando.
 */
import { initI18n } from './i18n.js';
import { initTheme } from './theme.js';
import { initNav } from './nav.js';
import { initTyped } from './typed.js';
import { initReveal } from './reveal.js';
import { initLottie } from './lottie.js';
import { initLab } from './lab.js';
import { initImmersive } from './immersive.js';

const steps = [
  ['i18n', initI18n],      // primero: el resto usa los textos traducidos
  ['theme', initTheme],
  ['nav', initNav],
  ['typed', initTyped],
  ['reveal', initReveal],
  ['lottie', initLottie],
  ['lab', initLab],
  ['immersive', initImmersive]
];

for (const [name, init] of steps) {
  try {
    init();
  } catch (err) {
    console.error(`[init:${name}]`, err);
  }
}
