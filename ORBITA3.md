# Órbita 3: maquetación de CaminandoLogros

## Enlaces

| Qué | Enlace |
|---|---|
| Aplicación publicada | https://pabloreyesleroy07-dotcom.github.io/CaminandoLogros--Pablo-Reyes-/ |
| Página de componentes | https://pabloreyesleroy07-dotcom.github.io/CaminandoLogros--Pablo-Reyes-/componentes.html |
| Archivo de Figma (versión "Entrega Órbita 2") | https://www.figma.com/design/aLJ3mo94Ou8ULd9bTwfr4K/PABLO-REYES---DIW?node-id=0-1&t=dPbGHYCynFpLV3sY-1 |

## Decisiones

**Sass.** Además de los parciales tengo una estructura ITCSS en la carpeta `scss/`, dentro hay 7 carpetas más que se llaman: `settings`, `tools`, `generic`, `elements`, `objects`, `components` y `utilities`. Se cargan en orden con `@use` desde `main.scss` y se compilan a `main.css` con `npm run build`.

Dentro de `settings` está `_breakpoints.scss` con un mapa Sass `$breakpoints` que lleva: `sm: 36rem`, `md: 48rem`, `lg: 64rem`.

Dentro de `tools` está `_mixins.scss` con 2 mixins, el primero es `from($bp)` para los breakpoints con `min-width` y el segundo es `focus-ring()` para el contorno del foco. No he necesitado bucles ni funciones extra.

**Del sistema al código.** De Figma cogí los siguientes tokens, primitivos: `blue-50..900`, `orange-50..900`, `gray-50..900`. Estados: `red`/`green`/`amber`. Semánticos: `light-dark()`. De tipografía `Inter` con pesos 400 y 700, espacios `--space-0` hasta `--space-64`, radios `--radius-sm`/`md`/`full` y la elevación `--elevation-1..3`.

Como ajuste me fijé bien en poner todo tal cual está en Figma y cambié `gray-800` a `gray-700` en `--color-surface-variant` porque no se distinguían bien en el modo oscuro los bloques de dentro de las tarjetas. Los tokens que por ahora han sobrado son `--color-success`, `--color-warning` y `--elevation-3`.

**Componentes.** Todos los componentes están en `scss/components/` y los componentes reutilizables están puestos en `componentes.html` en modo claro y modo oscuro.
Están `site-header` y `main-nav`: la cabecera en común, los enlaces con `:hover`, `:focus-visible` y `aria-current="page"`. También `hero` y `search-form` con portada y barra de búsqueda con `.search-form__group`, `.search-form__input` y `.search-form__select`. Un `button` con: primario, `--accent` (naranja), `--secondary` (borde), estados `:hover`, `:focus-visible` y `:disabled`.
`badge`: base, `--active` (azul) y `--missable` (naranja perdible), y `alert`: base, `--warning` y `--error`.

Ya solo quedan los demás: `field` (`.input`, `.select`, `.textarea`, `.checkbox`, `.field--checkbox`) con estados `:focus-visible`, `:disabled` y error `[aria-invalid="true"]`, `panel` (y `--narrow`), `game-card` (`:hover`, `:focus-visible`), `game-detail`, `achievement-card` y `record-card`.

**Diseño adaptable.** Todo está montado en Flexbox y Grid, sin alturas fijas en los bloques ni tarjetas y sin márgenes donde está el `gap`.
Los breakpoints están en `rem` y guardados en `scss/settings/_breakpoints.scss`, usados con `@include from()`:

- `sm` (`36rem` / 576 px): pasando `.grid` a 2 columnas en pantallas pequeñas.
- `md` (`48rem` / 768 px): `game-detail` pasa a 2 columnas, `.grid--two` en `crear-run.html` pone los campos en paralelo y amplía el espacio del `nav`.
- `lg` (`64rem` / 1024 px): aquí `.grid` pasa a 4 columnas, está más pensado para un monitor de PC (como el que usan Abraham y Alejandro).

Container query: en `.achievement-card` (`container-type: inline-size` y `@container (min-width: 36rem)`). Cuando la tarjeta tiene `36rem` de ancho `.achievement-card__extra` pasa a 2 columnas; si está en un contenedor más estrecho, se queda en 1 columna.

**Modo oscuro.** Puse `light-dark()` y `data-theme="light"` / `data-theme="dark"`, sin ningún negro puro, con fondos grises y tarjetas más claras aún. Corregí el contraste de `badge` que estaba muy oscuro y no se leía bien. También ajusté los filtros de los iconos porque se quedaban muy oscuros y desaparecían, y puse `prefers-reduced-motion` para las transiciones.

## Uso de IA y pendientes

La IA me ha ayudado a entender los apuntes de la Órbita 3, ver qué faltaba según la rúbrica, comparar las capturas de Figma con la maquetación, corregir faltas de ortografía y resolver dudas sobre por dónde tirar con el Sass, la validación W3C y el modo oscuro. El detalle de cada consulta está en [`CHANGELOG.md`](./CHANGELOG.md).

Como pendientes queda la parte de JavaScript para crear y seguir runs en `crear-run.html` y `mis-runs.html`, que corresponde a los próximos hitos de DWEC (en esta órbita quedan maquetadas con los componentes). Además, como la web publicada es estática y no tiene `json-server`, `almacen.js` lee `db.json` en solo lectura cuando no está en `localhost` para que se vean las carátulas, fichas y logros al abrir el enlace.
