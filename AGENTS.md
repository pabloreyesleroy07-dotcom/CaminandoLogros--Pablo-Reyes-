# AGENTS.md — CaminandoLogros

## Método

Carga y aplica siempre la skill `metodo-dawfs` de `.opencode/skills/metodo-dawfs/SKILL.md`
antes de diseñar, implementar, dividir trabajo en issues o depurar en este proyecto.
Si no puedes cargarla, avisa al estudio y espera a que esté disponible antes de
continuar con esa tarea.

Habla en español, trabaja por trozos con **[PLAN]** aprobado y no edites nada sin él.
Registra en `DECISIONES.md` cada decisión con consecuencias al cerrar su trozo
(entrada breve: fecha, trozo, decisión de la persona y ayuda de la IA), sin esperar
a que nadie te lo recuerde.

## Proyecto y stack

- **Proyecto:** CaminandoLogros (SPA en Vanilla JS para planificar runs y seguir logros de la saga *Resident Evil*).
- **Stack:** HTML5, Sass (`scss/` compilado a `css/main.css` con BEM e ITCSS), JavaScript nativo con ES Modules (`"type": "module"`), ESLint y `json-server@0.17.4` (`db.json` en `http://localhost:3000`).
- **Sin frameworks:** no instalar ni usar React, Vue, Bootstrap ni Tailwind.

## Comandos

- `npm run api` — levanta `json-server --watch db.json` en `http://localhost:3000`.
- `npm run lint` — comprueba ESLint (`eslint .`, debe quedar en 0 errores y 0 avisos).
- `npm run build` — compila `scss/main.scss` a `css/main.css` si se toca CSS.

## Convenciones del código

- **Separación de responsabilidades en `js/`:**
  - `js/almacen.js`: único módulo que hace `fetch` contra `http://localhost:3000` (o lectura estática de `db.json` fuera de `localhost`) y lanza `Error` si `!respuesta.ok`.
  - `js/validacion.js`: funciones puras de validación (devuelven texto de error o `null`).
  - `js/ui.js`: renderizado DOM reutilizando las clases BEM de `css/main.css`.
  - `js/modelos/`, `js/sesion.js`, `js/router.js`, `js/vistas/`, `js/main.js`: clases POO, enrutador SPA con hash routing (`#/...`) y vistas separadas.
- **Estilo:** indentación de 2 espacios, comillas simples, código claro de nivel 2º DAW, sin comentarios superfluos.
- **Formularios y accesibilidad:** `novalidate`, validación en `blur` e `input` con `tocados`, `aria-invalid="true"`, mensajes en `<span class="field__error">` y estados visibles en `role="status" aria-live="polite"`.
- **No tocar ni borrar:** `componentes.html` (entregable de DIW Órbita 3) ni `CHANGELOG.md`/`ORBITA3.md`/`Orbita2.md`/`BRIEF.md`.
- **Git:** no hacer commits, tags ni `git push` sin confirmación explícita del estudiante.
