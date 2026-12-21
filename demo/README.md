# Portfolio Leandro Nieto — DEMO

Versión rediseñada y optimizada del portfolio, construida como entorno **independiente** dentro de `/demo`.
**No modifica el sitio original** (nada fuera de esta carpeta fue tocado) y **no está publicada**.

> Estado: lista para revisión. Pruebas automatizadas en Chrome: **47/47 OK** (escritorio, tablet, móvil, modo claro/oscuro, ES/EN, movimiento reducido y sin JavaScript).

---

## 1. Cómo ejecutarla localmente

Necesita un servidor HTTP: los módulos ES, el WASM de Lottie y el modelo 3D **no funcionan** abriendo `index.html` con doble clic (`file://`).

```powershell
# Desde la raíz del repositorio (C:\MyWebSites\Portfolio)
python -m http.server 5173 --bind 127.0.0.1 --directory demo
# Abrir http://127.0.0.1:5173/
```

Alternativas: la extensión **Live Server** de VS Code abriendo `demo/index.html` (el proyecto ya la usa en el puerto 5001), o `npx serve demo`.

URLs útiles:
- `http://127.0.0.1:5173/?lang=en`: fuerza inglés.
- Para restablecer preferencias guardadas (tema, idioma, color): DevTools → Application → Local Storage → borrar las claves `ln-*`.

**Probar en el celular (misma red Wi-Fi):** `python -m http.server 5173 --bind 0.0.0.0 --directory demo` y abrir `http://IP-DE-LA-PC:5173/`.
La realidad aumentada **requiere HTTPS** (ver §6), así que por HTTP local se puede probar todo menos el AR.

---

## 2. Estructura

```text
demo/
├─ index.html              HTML semántico; el español es el contenido real (SEO / sin JS)
├─ robots.txt · sitemap.xml · _headers   (para producción; ver §8)
├─ README.md
└─ assets/
   ├─ css/   tokens.css (paleta, tipografía, espaciado; modo claro solo con variables)
   │         base.css · layout.css · components.css · sections.css
   ├─ js/    main.js (entrada) → i18n · theme · nav · typed · reveal · lottie · lab · immersive
   ├─ img/   WebP optimizadas, logos, icons.svg (sprite), póster 3D, og-image.jpg
   ├─ lottie/   9 animaciones recomprimidas
   ├─ models/   helicopter.glb optimizado (487 KB)
   ├─ fonts/    Roboto (variable) + Ubuntu 500/700, woff2 subconjunto latino
   └─ vendor/   model-viewer-4.4.0/ (+ decodificador meshopt) · dotlottie-web-0.84.0/ (JS + WASM)
```

Sin frameworks, sin build, sin dependencias de npm en tiempo de ejecución. Todas las librerías están **alojadas localmente con versión fija**: no hay CDN.

---

## 3. Mejoras implementadas

### Contenido e identidad
- Identidad personal: **Leandro Nieto — Tecnología, Sistemas e Integración de Soluciones**, con `<h1>` real. Commstore aparece como espacio de trabajo.
- Nueva sección **Especialidades** con las 8 áreas pedidas. Cada una indica **dónde se aplicó**, tomado solo de la trayectoria ya publicada.
- **Trayectoria** en línea de tiempo, con las fechas corregidas: Medinilla 2010–2018 y Posnet 2007–2009 (el sitio original mostraba 2018–2022 en ambas). Link de Fiserv corregido. Bullets completos.
- **Proyectos** con contexto, rol, tecnologías y link: JPH Lions, Mar del Plata Bursátil (desde Commstore), sistemas de seguridad electrónica (Medinilla) y este portfolio. **TeAcompañamos** queda como tarjeta marcada "Contenido pendiente": no se inventó nada (ver §5).
- Skills agrupadas en etiquetas, **sin porcentajes del 100%**.
- Bloque final de **contacto** y footer con créditos.
- Erratas corregidas ("Estrategic", "inmersive-tittle", dobles puntos, alt equivocados, `<li>` sin `<ul>`).
- Se quitaron las GIF de reconocimiento facial de un tercero (hotlink a GitHub) y el popup del demo AdminLTE ("Sistemas de gestión").
- Los modelos de Sketchfab ahora están **acreditados correctamente** (no eran "Room aquarium"): *High Definition City 2017* de Giimann y *The Class For The Late Night Trick or Treaters* de Imad Hassan (CC BY 4.0, que exige atribución).

### Diseño
- Se conserva la identidad: fondo oscuro, barra lateral, animaciones Lottie, componentes 3D, línea de acento en los títulos y el halo cálido del hero.
- Paleta coherente con **un solo acento** (arena/dorado, derivado del beige del sitio original) en lugar de 45 colores sueltos. Escala tipográfica fluida (`clamp`), 2 familias (antes 3), espaciado en escala de 4 px y componentes unificados (botones, tarjetas, etiquetas).
- **Modo claro** reescrito con variables: 0 `!important` de tema (antes 62). Se aplica antes del primer render, sin parpadeo, y el ícono es correcto.
- Responsive revisado en 390, 820 y 1440 px, sin scroll horizontal. Menú lateral desplegable en móvil y tablet.

### Interactividad, 3D y AR
- **Modelo 3D**: 2,5 MB → **487 KB** (texturas WebP ≤1024 px + geometría meshopt; animación conservada). La animación ahora **sí se reproduce** (faltaba `autoplay`).
- **model-viewer** se descarga solo al acercarse a la sección. Muestra póster, barra de progreso y mensaje alternativo si falla o si no hay WebGL. Tiene controles de animación, auto-rotación y centrado, y `touch-action="pan-y"` para que el scroll en el celular no quede atrapado.
- **Realidad aumentada activada**: WebXR, Scene Viewer (Android) y Quick Look (iOS). El botón aparece **solo si el dispositivo lo admite**.
- **Sketchfab** con fachada: el visor se carga solo al hacer clic, hay uno activo a la vez y se destruye al cerrar, al filtrar o al salir de la vista.
- **Lottie**: un solo motor (antes dos), que se carga al acercarse. Cada animación se congela fuera de pantalla y tiene botón de pausa. Archivos recomprimidos: `responsive-1` 2,76 MB → 168 KB y `3DInteractiveCar` 1,53 MB → 783 KB.
- **Selector de color**: ahora cambia el **acento de todo el sitio** en vivo, con colores predefinidos accesibles por teclado, ajuste automático de contraste y persistencia.
- Tarjeta de profundidad CSS 3D: funciona con mouse, teclado y toque.

### Rendimiento
- Carga inicial ≈ **0,7 MB comprimidos** (antes ≈ 5 MB más dos visores de Sketchfab con arranque automático).
- Se eliminaron Bootstrap (CSS y JS), Bootstrap Icons (fuente), AOS, Typed.js, Isotope, imagesLoaded, GLightbox, Swiper, Waypoints, GSAP y lottie-web. Se reemplazaron por unas 600 líneas de JS propio en módulos.
- Imágenes en WebP al tamaño real de uso, con `loading="lazy"`, `width`/`height` (sin saltos de layout) y fuentes autoalojadas con `preload`.
- Con **ahorro de datos** activo (`Save-Data`) no se descargan el motor Lottie ni el modelo 3D salvo que se pidan.

### Accesibilidad y SEO
- Enlace "Saltar al contenido", foco visible, un `<h1>` y jerarquía de títulos correcta, `aria-label` en todos los íconos, `aria-pressed`/`aria-expanded`/`aria-current`, filtros como `<button>`, anuncio del resultado del filtro y foco atrapado en el menú móvil (se cierra con Esc).
- `prefers-reduced-motion` respetado en CSS y JS (rol fijo, Lottie en pausa, modelo quieto).
- Sin JavaScript, todo el contenido se ve.
- `<html lang>` dinámico, título y descripción traducidos, idioma inicial según preferencia guardada, `?lang=` o navegador.
- Open Graph y Twitter con imagen 1200×630, `canonical`, JSON-LD `Person`, `robots.txt` y `sitemap.xml` con `hreflang`.

---

## 4. Comparación: sitio original vs. DEMO

| Aspecto | Original | DEMO |
|---|---|---|
| Carga inicial (transferida) | ≈ 5 MB + 2 visores Sketchfab con arranque automático | ≈ 0,7 MB; Sketchfab solo al hacer clic |
| Librerías JS/CSS | 14 (7 por CDN sin versión fijada) | 2, locales y con versión fija |
| Modelo 3D | 2,5 MB, animación sin reproducir, sin AR | 487 KB, animación, AR, póster y alternativa |
| Lottie (todas) | ≈ 5,5 MB, 2 motores, 1 roto | ≈ 1,8 MB sin comprimir (≈ 0,75 MB con gzip), 1 motor, pausa |
| Imágenes Mario | 2,3 MB (PNG/JPG 4096 px) | 165 KB (WebP) |
| CSS | 3.804 líneas, 62 `!important`, ~40 % muerto | 5 archivos por responsabilidad, sin CSS muerto |
| Fechas del CV | 2 incorrectas | Corregidas |
| `<h1>`, OG, JSON-LD, robots, sitemap | No | Sí |
| Teclado / lector de pantalla | Filtros, menú y selector inaccesibles | Accesibles |
| Errores de consola conocidos | Loader Lottie roto, fondo 404, avisos | 0 en las pruebas (ver §6) |
| Peso de la carpeta | `assets/` 193 MB (+ ~230 MB de espejos publicados) | `demo/` 5,1 MB |

---

## 5. Pendientes de contenido (necesitan confirmación de Leandro)

1. **TeAcompañamos**: completar descripción, rol, tecnologías y link reales. Hoy es una tarjeta "Contenido pendiente", a propósito.
2. **Mar del Plata Bursátil / Bolsa de Comercio de Mar del Plata**: confirmar que el trabajo (incluida la integración con Stockdio) corresponde a esas organizaciones. Se infirió porque el sitio original mostraba sus logos en las tarjetas de Commstore.
3. **Posnet / Fiserv**: confirmar el nombre de la organización y si corresponde mostrar el logo de Fiserv.
4. **Fortress Argentina**: no tiene link porque el original apuntaba a `fortress.com`, que es otra empresa. Agregar el sitio correcto si existe.
5. **"Más de 20 años"**: la trayectoria publicada empieza en 2007 (≈ 19 años). Agregar experiencia previa o ajustar la cifra.
6. **Imágenes de Mario** (propiedad de Nintendo): decidir si se mantienen o se reemplazan por arte propio. El efecto CSS 3D funciona con cualquier imagen.
7. **Helicóptero 3D**: la licencia y el autor originales son desconocidos (fue exportado de Sketchfab). Conviene averiguarlos y acreditarlo.
8. **Foto de perfil**: se usa la misma del sitio actual (200 px). Si hay una de mayor resolución, mejora la tarjeta de perfil.
9. Las animaciones Lottie se presentan como ilustraciones, no como trabajos propios. Si alguna corresponde a un desarrollo real, se puede convertir en proyecto.

---

## 6. Requiere prueba manual

| Qué | Cómo |
|---|---|
| **AR en Android** (WebXR / Scene Viewer) | Necesita **HTTPS** y una URL pública: Scene Viewer descarga el `.glb` desde Google. Probar en un deploy de preview (ver §8). |
| **AR en iPhone/iPad** (Quick Look) | model-viewer genera el USDZ al vuelo a partir del `.glb`. Verificar en Safari iOS que abre, que la escala es razonable y las texturas se ven. Si falla: exportar un `.usdz` y agregar `ios-src`. |
| Rendimiento real en un celular de gama media | Recorrer la página completa; abrir y cerrar Sketchfab; girar el modelo. |
| Lighthouse / PageSpeed | Medir sobre el deploy de preview (el servidor local no comprime). |
| Safari macOS / Firefox | Las pruebas automatizadas se hicieron en Chrome. `color-mix()` requiere Safari 16.2+ y Firefox 113+. |
| Lector de pantalla (NVDA / VoiceOver) | Navegar menú, filtros, botones de pausa, selector de color y visor. |
| Visores Sketchfab | Requieren conexión; verificar carga y pantalla completa. |
| Textos en inglés | Revisión de estilo por parte de Leandro. |

**Avisos conocidos (no son errores de la demo):**
- `rAF timed out in updateSource` (model-viewer): aparece de forma intermitente solo en Chrome headless con render por software, cuando el modelo termina de cargar fuera de pantalla. No afecta el funcionamiento.
- `GPU stall due to ReadPixels`: ruido del renderizador por software de las pruebas.

---

## 7. Limitaciones técnicas

- **AR**: depende del dispositivo (ARCore en Android, iOS 12+ con Quick Look) y de HTTPS. En escritorio el botón no aparece y se muestra una indicación.
- **Sketchfab y sus miniaturas** son servicios externos: sin conexión se muestra un fondo neutro y el botón de carga.
- El motor Lottie usa **WebAssembly** (~476 KB comprimido). Es la parte más pesada de la carga inicial. Si no carga, se ven íconos alternativos.
- El servidor local de Python no comprime: los pesos medidos en local son mayores que los que servirá Netlify (brotli/gzip).
- Sin JavaScript se ve todo el contenido, pero no las animaciones ni el 3D (comportamiento esperado).

---

## 8. Plan de migración a producción (solo con autorización explícita)

1. **Aprobar la demo** y completar los pendientes de §5.
2. **Preview sin tocar producción**: hacer el deploy de la demo en un sitio Netlify *separado* (por ejemplo, arrastrando la carpeta `demo` a Netlify Drop) para probar AR, HTTPS y Lighthouse. Esto es una decisión de Leandro: implica publicar en una URL aparte.
3. **Rama de migración** (`git switch -c rediseño-portfolio`); nunca directo sobre `main`.
4. **Reestructurar** con la opción recomendada: crear `public/` con el contenido de `demo/` y cambiar `netlify.toml` a `publish = "public"`. Así **deja de publicarse** todo lo demás (`admin-io`, `dashboard`, `dash-2`, `themes`, `forms`, `Readme.txt` y los assets sin uso).
   - Alternativa sin mover archivos: reemplazar `index.html` y `assets/` por los de la demo y bloquear las carpetas viejas con reglas 404 en `_redirects`. Es más frágil.
5. **Antes de publicar**:
   - Quitar de `index.html` la línea `<meta name="robots" content="noindex, nofollow">`.
   - Verificar que `og-image.jpg`, `canonical` y `sitemap.xml` apunten al dominio final.
   - Eliminar `[[headers]]` de `netlify.toml` y el `_headers` de la raíz vieja (el nuevo `_headers` ya incluye el `Content-Type` de `.glb`).
6. **Git LFS**: `.gitattributes` manda `*.png`, `*.jpg` y `*.glb` a LFS; el `.glb` nuevo también irá a LFS (Netlify lo sirve bien, ya verificado). Los `.webp`, `.woff2` y `.wasm` no están en LFS (son livianos).
7. **Limpieza (opcional, posterior)**: retirar del repositorio los espejos y assets no usados (~400 MB) en un commit separado, una vez confirmado que nada los referencia.
8. **Verificación post-deploy**: consola limpia, Lighthouse, OG en el depurador de LinkedIn/Facebook, AR en Android e iPhone.
9. **Reversión**: si algo falla, revertir el commit de migración o volver a publicar el deploy anterior desde el panel de Netlify.

---

## 9. Licencias y créditos de terceros

- model-viewer 4.4.0: Apache-2.0 (`vendor/model-viewer-4.4.0/LICENSE`). Decodificador meshoptimizer: MIT.
- dotlottie-web 0.84.0: MIT (`vendor/dotlottie-web-0.84.0/LICENSE`).
- Bootstrap Icons 1.11.3 (sprite SVG con 43 íconos): MIT (`img/icons-LICENSE.txt`).
- Fuentes Roboto (OFL 1.1) y Ubuntu (Ubuntu Font Licence): `fonts/LICENSES.txt`.
- Modelos de Sketchfab: acreditados en la página con link al autor y a la licencia.
- El diseño original partía de la plantilla SnapFolio (BootstrapMade). La demo no reutiliza su código CSS/JS: está reescrita.

## 10. Herramientas usadas para optimizar y probar (no forman parte del sitio)

Instaladas solo en una carpeta temporal, fuera del proyecto: `@gltf-transform/cli` (modelo 3D), Pillow (imágenes y Lottie) y `puppeteer-core` con el Chrome instalado (pruebas y capturas).
