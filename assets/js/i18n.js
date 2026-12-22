/**
 * Multidioma.
 * - El español vive en el HTML (lo que leen buscadores y lectores de pantalla sin JS).
 * - Al iniciar se captura ese texto como diccionario "es"; "en" se define abajo.
 * - data-i18n="clave"            → reemplaza textContent
 * - data-i18n-attr="attr:clave;…" → reemplaza atributos (aria-label, alt…)
 * - Emite el evento "langchange" en document para que otros módulos se actualicen.
 */

const STORAGE_KEY = 'ln-lang';
const SUPPORTED = ['es', 'en'];

/** Textos que no están en el HTML (generados por JS), en ambos idiomas. */
const DYNAMIC = {
  es: {
    'meta.title': 'Leandro Nieto — Tecnología, Sistemas e Integración de Soluciones',
    'meta.description': 'Leandro Nieto, Licenciado y Analista en Sistemas con más de 20 años de experiencia en desarrollo y mantenimiento de sistemas, bases de datos SQL, integración de APIs, soporte técnico, automatización de procesos y experiencias 3D y de realidad aumentada.',
    'lang.switch': 'Switch to English',
    'theme.toLight': 'Activar modo claro',
    'theme.toDark': 'Activar modo oscuro',
    'a11y.pauseAnim': 'Pausar animación',
    'a11y.playAnim': 'Reproducir animación',
    'lab.status': '{n} elementos visibles',
    'lab.close3d': 'Cerrar visor 3D',
    'lab.picked': 'Color de acento aplicado: {c}',
    'xr.loading': 'Cargando modelo 3D…',
    'xr.error': 'No se pudo cargar el modelo 3D. Se muestra una imagen de referencia.',
    'xr.noWebgl': 'Tu navegador no admite gráficos 3D (WebGL). Se muestra una imagen de referencia.',
    'xr.hintAR': 'Tu dispositivo admite realidad aumentada: tocá «Ver en tu espacio (AR)» y apuntá la cámara a una superficie.',
    'xr.arFailed': 'No se pudo iniciar la realidad aumentada en este dispositivo.',
    'xr.saveData': 'Ahorro de datos activo: el modelo 3D (487 KB) se carga solo si lo pedís.',
    'hero.roles': [
      'desarrollo y mantenimiento de sistemas',
      'SQL y bases de datos',
      'CRM y plataformas de gestión',
      'integración de sistemas y APIs',
      'soporte técnico e incidencias',
      'automatización de procesos',
      'experiencias 3D y realidad aumentada'
    ]
  },
  en: {
    'meta.title': 'Leandro Nieto — Technology, Systems & Solution Integration',
    'meta.description': 'Leandro Nieto, Systems Analyst with a bachelor’s degree in Systems and over 20 years of experience in systems development and maintenance, SQL databases, API integration, technical support, process automation and 3D / augmented reality experiences.',
    'lang.switch': 'Cambiar a español',
    'theme.toLight': 'Switch to light mode',
    'theme.toDark': 'Switch to dark mode',
    'a11y.pauseAnim': 'Pause animation',
    'a11y.playAnim': 'Play animation',
    'lab.status': '{n} items shown',
    'lab.close3d': 'Close 3D viewer',
    'lab.picked': 'Accent color applied: {c}',
    'xr.loading': 'Loading 3D model…',
    'xr.error': 'The 3D model could not be loaded. A reference image is shown instead.',
    'xr.noWebgl': 'Your browser does not support 3D graphics (WebGL). A reference image is shown instead.',
    'xr.hintAR': 'Your device supports augmented reality: tap “View in your space (AR)” and point the camera at a surface.',
    'xr.arFailed': 'Augmented reality could not be started on this device.',
    'xr.saveData': 'Data saver is on: the 3D model (487 KB) loads only when you ask for it.',
    'hero.roles': [
      'systems development and maintenance',
      'SQL and databases',
      'CRM and management platforms',
      'systems and API integration',
      'technical support and incidents',
      'process automation',
      '3D and augmented reality experiences'
    ]
  }
};

/** Traducción al inglés de los textos del HTML. */
const EN = {
  'a11y.skip': 'Skip to content',
  'a11y.openMenu': 'Open menu',
  'a11y.closeMenu': 'Close menu',
  'a11y.mainNav': 'Main navigation',
  'a11y.linkedin': 'LinkedIn (opens in a new tab)',
  'a11y.tech': 'Technologies',
  'a11y.whatsapp': 'Message on WhatsApp (opens in a new tab)',
  'a11y.top': 'Back to top',
  'brand.role': 'Technology · Systems · Integration',

  'nav.home': 'Home',
  'nav.about': 'Profile',
  'nav.expertise': 'Expertise',
  'nav.experience': 'Experience',
  'nav.projects': 'Projects',
  'nav.lab': 'Lab',
  'nav.immersive': '3D & augmented reality',
  'nav.skills': 'Skills',
  'nav.contact': 'Contact',

  'hero.eyebrow': 'Bachelor’s degree in Systems · Systems Analyst',
  'hero.tagline': 'Technology, Systems & Solution Integration',
  'hero.focus': 'Focused on',
  'hero.focusList': 'systems development, SQL and databases, API integration, technical support, process automation and 3D / augmented reality experiences.',
  'hero.lead': 'Over 20 years bringing technology, systems and operations together: custom development, databases, support and solution delivery in demanding environments.',
  'hero.cta1': 'View experience',
  'hero.cta2': 'Get in touch',
  'hero.fact1': 'years of experience',
  'hero.fact2': 'organizations',
  'hero.fact3': 'languages',
  'hero.animAlt': 'Animated illustration of a computer with interfaces',

  'about.eyebrow': 'Profile',
  'about.title': 'About me',
  'about.photoAlt': 'Portrait of Leandro Nieto',
  'about.degree': 'Bachelor’s degree in Systems and Systems Analyst',
  'about.p1': 'I have over 20 years of experience in systems development, electronic security and technology management.',
  'about.p2': 'I integrate functional and technical solutions with a focus on results, leadership and adaptability in dynamic environments.',
  'about.p3': 'I have worked in demanding environments that combine development, maintenance and the implementation of custom solutions. My profile blends technical skills with solid management capabilities, which lets me add value both in technical operations and in decision-making.',
  'about.p4': 'Today I work from Commstore, a workspace focused on IT and web solutions.',
  'about.k1': 'Education',
  'about.v1': 'Bachelor’s degree in Systems and Systems Analyst',
  'about.k2': 'Languages',
  'about.v2': 'Spanish, English and Portuguese',
  'about.k3': 'Experience',
  'about.v3': 'Over 20 years',

  'expertise.eyebrow': 'Expertise',
  'expertise.title': 'How I can help',
  'expertise.intro': 'Every area is backed by real experience: each card shows where I applied it.',
  'expertise.where': 'Applied at',
  'expertise.e1.t': 'Systems development and maintenance',
  'expertise.e1.d': 'Custom management and monitoring systems, web applications and internal tools: from analysis to maintenance.',
  'expertise.e2.t': 'SQL and databases',
  'expertise.e2.d': 'Design and maintenance of relational databases (MySQL, PostgreSQL), query optimization and technical documentation.',
  'expertise.e3.t': 'CRM and management platforms',
  'expertise.e3.d': 'Client tracking, ticket and incident management, and monitoring tools that bring order to operations and client relationships.',
  'expertise.e4.t': 'Systems and API integration',
  'expertise.e4.d': 'Integration of REST APIs, third-party services and monitoring tools into existing solutions.',
  'expertise.e5.t': 'Technical support and incident resolution',
  'expertise.e5.d': 'Remote and on-site support, incident analysis and solutions aligned with each client’s requirements.',
  'expertise.e6.t': 'Automation and process improvement',
  'expertise.e6.d': 'Optimization of operational processes and workflows; task automation with Python and the command line.',
  'expertise.e7.t': 'Operations and service management',
  'expertise.e7.d': 'General management, financial and administrative management, supplier coordination, logistics and equipment stock control.',
  'expertise.e8.t': 'Interactive technologies, 3D and augmented reality',
  'expertise.e8.d': 'Animations, 3D models on the web and augmented reality built on open standards (glTF, WebXR).',
  'expertise.e8.w': 'this portfolio',

  'career.eyebrow': 'Experience',
  'career.title': 'Professional experience',
  'career.present': 'present',
  'career.c.role': 'IT & Web Solutions Specialist',
  'career.c.note': '· workspace',
  'career.c.from': 'January 2025',
  'career.c.t1': 'Remote and on-site technical support and issue resolution.',
  'career.c.t2': 'Incident analysis and IT solutions aligned with each client’s requirements.',
  'career.c.t3': 'Development of responsive websites and digital interfaces.',
  'career.c.t4': 'Implementation of ticket management and problem-tracking systems.',
  'career.c.t5': 'Integration of third-party services (Stockdio).',
  'career.c.t6': 'Long-term client relationships through efficient service delivery.',
  'career.c.related': 'Related organizations:',
  'career.j.role': 'Full-Stack Software Engineer',
  'career.j.from': 'August 2022',
  'career.j.to': 'March 2025',
  'career.j.t1': 'Development and maintenance of web applications with JavaScript, Node.js and SQL.',
  'career.j.t2': 'REST API integration and database optimization.',
  'career.j.t3': 'Implementation of responsive interfaces.',
  'career.j.t4': 'Application scalability, maintainability and performance.',
  'career.j.t5': 'Continuous collaboration with remote teams.',
  'career.f.role': 'General Manager',
  'career.f.note': '· private safe-deposit boxes',
  'career.f.from': 'January 2018',
  'career.f.to': 'July 2022',
  'career.f.t1': 'Systems development and operational optimization.',
  'career.f.t2': 'Incident resolution and personalized customer support.',
  'career.f.t3': 'Optimization of operational processes and workflows.',
  'career.f.t4': 'Financial and administrative management: purchasing, supplier payments, check issuance, billing, bank reconciliation, collections and cash-flow monitoring.',
  'career.m.role': 'Software Engineer & IT Support',
  'career.m.note': '· monitoring and surveillance',
  'career.m.from': 'March 2010',
  'career.m.to': 'January 2018',
  'career.m.t1': 'Development of custom systems for electronic security management and monitoring.',
  'career.m.t2': 'Integration of client tracking, incident management and monitoring tools.',
  'career.m.t3': 'Design and optimization of internal applications for administrative and operational efficiency.',
  'career.m.t4': 'Collaboration in the deployment of private safe-deposit box systems with Fortress Argentina SA.',
  'career.m.t5': 'Database maintenance and technical documentation to support operations.',
  'career.p.role': 'IT Support Technician',
  'career.p.note': '· electronic payment terminals',
  'career.p.from': 'January 2007',
  'career.p.to': 'November 2009',
  'career.p.t0': 'Led operations for the Atlantic Zone.',
  'career.p.t1': 'Installed, configured and updated electronic payment terminals.',
  'career.p.t2': 'Trained clients on device use, maintenance and troubleshooting.',
  'career.p.t3': 'Kept detailed control of equipment stock, replacements and updates.',
  'career.p.t4': 'Coordinated with suppliers and logistics for equipment dispatch and repair.',

  'projects.eyebrow': 'Projects',
  'projects.title': 'Projects and real cases',
  'projects.intro': 'Work I took part in, described only with what I actually did.',
  'projects.visit': 'Visit site',
  'projects.pending': 'Content pending',
  'projects.p1.meta': 'Full-Stack Engineer',
  'projects.p1.d': 'Development and maintenance of web applications: responsive interfaces, REST API integration and database optimization, working with remote teams.',
  'projects.p2.d': 'Own project. Description, role and technologies will be completed with information confirmed by Leandro before publishing.',
  'projects.p3.meta': 'Through Commstore',
  'projects.p3.d': 'Responsive websites and interfaces, incident analysis and integration of third-party services (Stockdio).',
  'projects.tagIntegration': 'Integrations',
  'projects.p4.t': 'Electronic security systems',
  'projects.p4.d': 'Custom management and monitoring systems, integration of client and incident tracking, and collaboration in deploying private safe-deposit boxes with Fortress Argentina SA.',
  'projects.tagCustom': 'Custom development',
  'projects.tagMonitoring': 'Monitoring',
  'projects.p5.t': 'This portfolio',
  'projects.p5.meta': 'Optimized static site',
  'projects.p5.d': 'Framework-free HTML, CSS and JavaScript: Lottie animations, a 3D model with augmented reality (WebXR, Scene Viewer, Quick Look), two languages, light/dark mode and deferred loading of everything heavy.',
  'projects.see3d': 'See the 3D demo',

  'lab.eyebrow': 'Lab',
  'lab.title': 'Integrations and interactive experiences',
  'lab.intro': 'Animations and interfaces that illustrate the areas I explore. Animations are Lottie assets; third-party 3D models are credited to their authors.',
  'lab.filterLabel': 'Filter experiences',
  'lab.f.all': 'All',
  'lab.f.anim': '3D animation',
  'lab.f.responsive': 'Responsive design',
  'lab.f.ai': 'AI integrations',
  'lab.f.recognition': 'Recognition',
  'lab.f.themes': 'Multi-theme',
  'lab.f.multiverse': '3D multiverse',
  'lab.i1.t': 'Vector animation',
  'lab.i1.d': 'Smooth, lightweight motion with Lottie.',
  'lab.i2.t': 'Adaptive interfaces',
  'lab.i2.d': 'One interface for desktop, tablet and phone.',
  'lab.i3.t': 'Machine learning',
  'lab.i3.d': 'Modeling and training with TensorFlow and Teachable Machine.',
  'lab.i4.t': 'Voice interfaces',
  'lab.i4.d': 'Speech recognition as a way to interact.',
  'lab.i5.t': 'Rendered 3D sequence',
  'lab.i5.d': 'A 3D render turned into a web animation.',
  'lab.i6.t': 'Cross-platform design',
  'lab.i6.d': 'Components that rearrange to fit the available space.',
  'lab.i7.t': 'Neural networks',
  'lab.i7.d': 'Exploring AI models applied to interfaces.',
  'lab.i8.t': 'Face recognition',
  'lab.i8.d': 'Face detection as an interface input.',
  'lab.picker.canvas': 'Color palette: click to choose the accent color',
  'lab.picker.presets': 'Preset colors',
  'lab.picker.sand': 'Sand (default)',
  'lab.picker.teal': 'Teal',
  'lab.picker.magenta': 'Magenta',
  'lab.picker.blue': 'Blue',
  'lab.picker.green': 'Green',
  'lab.picker.reset': 'Reset',
  'lab.picker.t': 'Pick the site color',
  'lab.picker.d': 'The accent is applied live to the whole portfolio, text contrast is computed automatically and your choice is remembered in this browser.',
  'lab.load3d': 'Load 3D viewer',
  'lab.by': 'Model by',

  'xr.eyebrow': '3D & augmented reality',
  'xr.title': 'Immersive UX and augmented reality',
  'xr.intro': 'A real 3D model, optimized for the web, that you can rotate, animate and — on a compatible phone — place in your own space with augmented reality.',
  'xr.posterAlt': 'Preview of a 3D helicopter model',
  'xr.load': 'Load 3D model',
  'xr.anim': 'Animation',
  'xr.rotate': 'Auto-rotate',
  'xr.reset': 'Recenter',
  'xr.ar': 'View in your space (AR)',
  'xr.hintDesktop': 'Drag to rotate, scroll or pinch to zoom. To see it in augmented reality, open this page on a compatible phone or tablet.',
  'xr.specs': 'Optimized glTF model: 487 KB (was 2.5 MB) · WebP textures · compressed geometry (meshopt).',
  'xr.depthLabel': 'Show depth effect',
  'xr.depthT': 'Depth with CSS 3D',
  'xr.depthD': 'Perspective and layers without WebGL: hover, focus with the keyboard or tap the card.',

  'skills.eyebrow': 'Skills',
  'skills.title': 'Tools and technologies',
  'skills.g1': 'Data and databases',
  'skills.g2': 'Back-end and integrations',
  'skills.g3': 'Front-end',
  'skills.g4': 'Infrastructure and tools',
  'skills.g5': 'AI',
  'skills.g6': '3D and interactive',
  'skills.rest': 'REST APIs',

  'contact.eyebrow': 'Contact',
  'contact.title': 'Shall we talk about your project?',
  'contact.text': 'Systems, integrations, support or an interactive experience: tell me what you need and I’ll get back to you shortly.',

  'footer.role': 'Technology, Systems & Solution Integration',
  'footer.credits': 'Third-party 3D models are credited in the Lab. Icons: Bootstrap Icons (MIT).'
};

const dict = { es: {}, en: EN };
let current = 'es';

/** Captura el español del HTML (fuente de verdad) una sola vez. */
function captureSpanish() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (!(key in dict.es)) dict.es[key] = el.textContent.trim();
  });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    parseAttr(el).forEach(([attr, key]) => {
      if (!(key in dict.es) && el.hasAttribute(attr)) dict.es[key] = el.getAttribute(attr);
    });
  });
}

function parseAttr(el) {
  return el.dataset.i18nAttr.split(';').map((pair) => pair.split(':').map((s) => s.trim())).filter((p) => p.length === 2);
}

/** Traduce una clave al idioma actual (con interpolación {x}). */
export function t(key, vars = {}) {
  const value = DYNAMIC[current][key] ?? dict[current][key] ?? DYNAMIC.es[key] ?? dict.es[key] ?? key;
  if (typeof value !== 'string') return value;
  return value.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

export function getLang() { return current; }

export function setLang(lang, { persist = true } = {}) {
  if (!SUPPORTED.includes(lang)) lang = 'es';
  current = lang;
  const root = document.documentElement;
  root.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const v = dict[lang][el.dataset.i18n] ?? dict.es[el.dataset.i18n];
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    parseAttr(el).forEach(([attr, key]) => {
      const v = dict[lang][key] ?? dict.es[key];
      if (v != null) el.setAttribute(attr, v);
    });
  });

  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));

  const btn = document.getElementById('lang-toggle');
  if (btn) {
    const next = lang === 'es' ? 'en' : 'es';
    btn.querySelector('.pill-btn__label').textContent = next.toUpperCase();
    btn.setAttribute('lang', next);
    btn.setAttribute('aria-label', t('lang.switch'));
  }

  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* almacenamiento no disponible */ }
  }
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
}

function initialLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  if (SUPPORTED.includes(fromUrl)) return fromUrl;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) return saved;
  } catch { /* sin almacenamiento */ }
  const nav = (navigator.languages?.[0] || navigator.language || 'es').toLowerCase();
  return nav.startsWith('es') ? 'es' : 'en';
}

export function initI18n() {
  captureSpanish();
  const lang = initialLang();
  setLang(lang, { persist: false });
  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    setLang(current === 'es' ? 'en' : 'es');
  });
}
