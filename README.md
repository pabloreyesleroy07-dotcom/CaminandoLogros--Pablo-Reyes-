# Diseño de Interfaces Web - Proyecto Órbita 1, 2 y 3

- **Aplicación publicada:** https://pabloreyesleroy07-dotcom.github.io/CaminandoLogros--Pablo-Reyes-/
- **Página de componentes:** https://pabloreyesleroy07-dotcom.github.io/CaminandoLogros--Pablo-Reyes-/componentes.html
- **Documentación de la Órbita 3:** [ORBITA3.md](./ORBITA3.md)

Aplicación web orientada a la planificación de runs y seguimiento de logros en videojuegos, permitiendo a los jugadores filtrar retos según las recompensas reales que aportan dentro del juego (objetos, armas, elementos cosméticos) y consultar guías directas sin saturación de contenidos ni vídeos innecesarios.

Este repositorio actúa como centro de documentación y base para las siguientes fases de desarrollo del módulo de Diseño de Interfaces Web.

---

## Documentación del Proyecto

Los documentos principales de especificación técnica, diseño y trazabilidad del proyecto se encuentran en:

- **[Documento BRIEF del proyecto (Órbita 1)](./BRIEF.md)**: recoge el problema validado con datos de la investigación, el alcance del MVP, los arquetipos de usuario, los criterios de éxito comprobables y las restricciones técnicas y ambientales (WSG 2.4).
- **[Documentación de la Órbita 2 (Orbita2.md)](./Orbita2.md)**: recoge los enlaces de entrega, la ubicación en Figma, la lista de comprobación y el resumen de decisiones del sistema visual (color, tipografía, espaciado, retícula, componentes y prototipo).
- **[Documentación de la Órbita 3 (ORBITA3.md)](./ORBITA3.md)**: recoge los enlaces de despliegue, las decisiones de maquetación en HTML y Sass (ITCSS, tokens, componentes, diseño adaptable y modo oscuro) y los pendientes.
- **[Registro de uso de IA (CHANGELOG.md)](./CHANGELOG.md)**: documenta cada sesión de trabajo asistida por herramientas de IA con fecha, modelo, prompt, resultado y cambios aplicados.

---

## Ecosistema de Diseño y Entregables

El proyecto vincula la investigación, la arquitectura, el sistema visual y los prototipos a través de los siguientes entornos:

- **Tablero de FigJam:** Contiene la hipótesis inicial, el análisis de referentes (PowerPyx y TrueAchievements), los datos de la encuesta de validación, las fichas de personas (Abraham y Alejandro), la matriz de MVP, el diagrama de flujo de usuario (*user flow*) y el árbol de contenidos (*sitemap*).
- **[Figma Design — Archivo completo (Órbitas 1 y 2)](https://www.figma.com/design/aLJ3mo94Ou8ULd9bTwfr4K/PABLO-REYES---DIW?node-id=0-1&t=dPbGHYCynFpLV3sY-1):** Incluye la portada, la guía de estilos documentada, la librería de iconos y componentes con Auto layout, los wireframes (originales y rediseñados) y los mockups del flujo principal con variables y modo oscuro (`Entrega Órbita 2`).
- **[Prototipo interactivo — CaminandoLogros](https://www.figma.com/proto/aLJ3mo94Ou8ULd9bTwfr4K/PABLO-REYES---DIW?node-id=656-472&p=f&t=KNdrS52t4GOSMG82-1&scaling=min-zoom&content-scaling=fixed&page-id=635%3A302&starting-point-node-id=656%3A472&show-proto-sidebar=1):** Recorrido navegable del flujo principal (*happy path*) que conecta la búsqueda de títulos con la ficha de juego, la creación de una *run* y el cambio de tema claro/oscuro.

---

## Estructura del Repositorio

- `README.md`: Presentación general del proyecto y enlaces al ecosistema de diseño.
- `BRIEF.md`: Brief técnico cerrado de la Órbita 1.
- `Orbita2.md`: Enlaces a Figma/Prototipo, lista de comprobación y decisiones del sistema visual de la Órbita 2.
- `ORBITA3.md`: Enlaces de despliegue, decisiones de maquetación en HTML y Sass y pendientes de la Órbita 3.
- `CHANGELOG.md`: Registro de trazabilidad y documentación del uso de herramientas de IA durante las sesiones de trabajo.

---

## Desarrollo Web en Entorno Cliente (DWEC)

En esta parte del repositorio se desarrolla la aplicación funcional de **CaminandoLogros** con HTML, CSS y JavaScript modular (`ES Modules`), partiendo de los tokens y vistas definidas en DIW y respetando la restricción WSG 2.4 (peso inicial inferior a 500 KB por página).

### Cómo arrancar el proyecto

1. Instalar las dependencias del proyecto:
   ```bash
   npm install
   ```
2. En una terminal, levantar la API falsa con `json-server` (escucha en `http://localhost:3000` usando `db.json`):
   ```bash
   npm run api
   ```
3. En otra terminal o desde VS Code (por ejemplo con Live Server), abrir la web empezando por `index.html`. El archivo `.vscode/settings.json` ignora `db.json` para evitar recargas automáticas al guardar datos.

### Estructura de código

- `index.html` y `componentes.html`: `index.html` es el único punto de entrada de la SPA; `componentes.html` conserva el catálogo de componentes de DIW.
- `scss/` y `css/main.css`: estilos organizados en Sass (ITCSS) y compilados a `css/main.css` con tokens de color, modo claro/oscuro y componentes BEM.
- `db.json`: base de datos de `json-server` con las colecciones `juegos`, `logros`, `usuarios`, `mensajes` y `runs`.
- `ayuda.txt`: fichero de texto plano con la guía rápida que se carga mediante `fetch`.
- `js/app.js`, `js/router.js` y `js/sesion.js`: arranque de la SPA, enrutador por hash con rutas protegidas y gestión de sesión en `sessionStorage`.
- `js/modelos/run.js`: clase `Run` con cálculo de progreso, marcado de logros completados y serialización.
- `js/vistas/`: clase base `Vista` y vistas de la SPA (`vistaExplorar.js`, `vistaJuego.js`, `vistaLogros.js`, `vistaUsuarios.js`, `vistaContacto.js`, `vistaCrearRun.js`, `vistaMisRuns.js`, `vistaNoEncontrada.js`).
- `js/almacen.js`: capa de acceso a la API REST (`http://localhost:3000`) mediante `fetch` con `async/await` (`obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar`).
- `js/validacion.js`: funciones puras de validación reutilizables para los formularios.
- `js/ui.js`: funciones encargadas de construir y pintar los elementos en el DOM (juegos, logros, resumen por categoría, usuarios, mensajes y runs).
- `DECISIONES.md`: registro de decisiones tomadas con `opencode` y características de POO aplicadas.
- `img/`: iconos SVG y portadas de los juegos.

### Backlog

Ordenado por prioridad y dividido en tareas pequeñas para probar cada pieza por separado:

- [x] **Estructura base y datos de ejemplo (Hito 1):** organizar las carpetas (`css/`, `js/`, `img/`), configurar ESLint y definir las entidades `juegos` y `logros`.
- [x] **Menú de navegación (Hito 1, 2 y 3):** barra superior común en todas las vistas con enlaces a `Explorar`, `Mis Runs`, `Crear Run`, `Usuarios`, `Contacto` y estado de sesión.
- [x] **Listado principal de juegos (Hito 1 y Hito 3):** generar desde JavaScript la cuadrícula de tarjetas de juegos en `index.html` cargando los datos desde la API.
- [x] **Ficha detalle de juego y vista de logros (Hito 1 y Hito 3):** cargar en `juego.html` la información del título seleccionado, resumen por categoría, logros destacados y perdibles, y mostrar el listado completo en `logros.html`.
- [x] **Capa de datos en `localStorage` (Hito 2) y migración a API falsa (Hito 3):** sustituir `datos.js` y `localStorage` por `db.json` y `json-server` manteniendo la interfaz de `almacen.js` con `fetch` y `async/await`.
- [x] **Módulo de validación (Hito 2):** implementar `validacion.js` con comprobaciones de obligatoriedad, longitud, correo, contraseña, edad mínima y teléfono.
- [x] **Registro y gestión de usuarios (Hito 2 y Hito 3):** formulario con validación en tiempo real (`blur` e `input`) y listado conectado al servidor con edición precargada y borrado en `usuarios.html`.
- [x] **Formulario de contacto y recordatorio en `localStorage` (Hito 2 y Hito 3):** validación entre campos, contador de caracteres, listado de mensajes en servidor y persistencia de nombre y correo en `localStorage`.
- [x] **Buscador, filtro y ordenación de juegos (Hito 3):** filtrar en `index.html` por texto en tiempo real, género y ordenación combinables en servidor mediante `URLSearchParams`.
- [x] **Carga de texto externo y estados de red (Hito 3):** mostrar avisos de carga, lista vacía y error en cada vista y cargar `ayuda.txt` con `response.text()`.
- [x] **Inicio de sesión simulado (Hito 3):** formulario de acceso en `usuarios.html` con `sessionStorage`, cabecera dinámica sin recarga y permisos de borrado condicionales.
- [x] **Cambio de tema claro/oscuro:** conectar el botón de la cabecera con `data-theme` y guardar la preferencia del usuario en `localStorage`.
- [x] **Filtro de logros por categoría (Hito 4):** filtrar los logros dentro de un juego por `Todos`, `Perdibles`, `Dificultad` y `Recompensas`.
- [x] **Alta de run con validación (Hito 4):** formulario en `#/crear-run` para crear una run personalizada eligiendo juego, nombre, dificultad y logros objetivo, guardándola en `POST /runs`.
- [x] **Seguimiento en Mis Runs (Hito 4):** mostrar en `#/mis-runs` las partidas del usuario conectado, permitir marcar logros completados con barra de progreso y borrar runs.
- [x] **Conversión a SPA (Hito 4):** gestionar las rutas con hash routing (`#/...`), protección de rutas y cambio de vistas desde JavaScript sin recargar la página.

### Mapa de pantallas

**Secciones principales (enlazadas en el menú de navegación):**
- **Explorar (`index.html`):** vista principal con el buscador y el listado en cuadrícula de los juegos disponibles. Muestra la portada, el título, el total de logros, los logros perdibles y la etiqueta de género de cada juego.
- **Mis Runs (`mis-runs.html`):** vista con el listado de runs guardadas agrupadas por juego y el porcentaje de logros completados en cada una. *(Enlazada en el menú para próximos hitos).*
- **Crear Run (`crear-run.html`):** vista con formulario para configurar una nueva run seleccionando el juego, un nombre de partida y los logros objetivo. *(Enlazada en el menú para próximos hitos).*
- **Usuarios (`usuarios.html`):** vista con el formulario de inicio de sesión simulado, el formulario de alta y edición de cuentas de usuario y el listado de usuarios registrados con opciones para editar y borrar.
- **Contacto (`contacto.html`):** vista con el formulario de soporte o sugerencias sobre juegos y logros, autorrelleno de nombre y correo desde `localStorage` y listado de mensajes enviados con opciones para editar y borrar.

**Vistas de detalle (enlazadas desde cada ficha de juego):**
- **Detalle de juego (`juego.html?id=...`):** ficha individual a la que se accede al pulsar cualquier tarjeta desde Explorar. Muestra la portada, el título, el género, la sinopsis, los indicadores de nota, total de logros y duración estimada, los botones de acción (`Crear Run` y `Ver Logros`) y el listado de logros asociados al juego.
- **Ver logros (`logros.html?juegoId=...`):** vista extendida de los logros de un juego concreto con su etiqueta de categoría, la recompensa que desbloquea dentro del juego y los pasos para conseguirlo.

---

## Hito 2

### Mapa de validación

#### Formulario de registro (`usuarios.html`)

| Campo | Regla de validación | Mensaje de error |
| :--- | :--- | :--- |
| Nombre de usuario (`reg-usuario`) | Obligatorio. Longitud entre 3 y 20 caracteres (leída de `minLength` y `maxLength`). | `Este campo es obligatorio.` / `Debe tener al menos 3 caracteres.` / `No puede superar los 20 caracteres.` |
| Correo electrónico (`reg-correo`) | Obligatorio. Formato de correo válido (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`). | `Este campo es obligatorio.` / `Introduce un correo electrónico válido.` |
| Contraseña (`reg-password`) | Obligatoria al crear (opcional al editar). Mínimo 8 caracteres, al menos una mayúscula (`/[A-Z]/`) y al menos un número (`/[0-9]/`). | `Este campo es obligatorio.` / `La contraseña debe tener al menos 8 caracteres.` / `La contraseña debe incluir al menos una letra mayúscula.` / `La contraseña debe incluir al menos un número.` |
| Repetir contraseña (`reg-repetir`) | Obligatoria al crear. Debe coincidir exactamente con el campo contraseña. | `Este campo es obligatorio.` / `Las contraseñas no coinciden.` |
| Fecha de nacimiento (`reg-fecha`) | Obligatoria. Fecha válida, no posterior a la fecha actual y edad mínima de 12 años. | `Este campo es obligatorio.` / `Introduce una fecha válida.` / `La fecha de nacimiento no puede ser futura.` / `Debes tener al menos 12 años para registrarte.` |
| Condiciones de uso (`reg-condiciones`) | Casilla marcada obligatoria (`checked === true`). | `Debes aceptar las condiciones de uso.` |

#### Formulario de contacto (`contacto.html`)

| Campo | Regla de validación | Mensaje de error |
| :--- | :--- | :--- |
| Nombre (`con-nombre`) | Obligatorio. Longitud entre 2 y 50 caracteres (leída de `minLength` y `maxLength`). | `Este campo es obligatorio.` / `Debe tener al menos 2 caracteres.` / `No puede superar los 50 caracteres.` |
| Correo electrónico (`con-correo`) | Obligatorio. Formato de correo válido (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`). | `Este campo es obligatorio.` / `Introduce un correo electrónico válido.` |
| Teléfono (`con-telefono`) | Opcional salvo que se marque «Prefiero que me llaméis». Si tiene contenido, debe tener 9 dígitos empezando por 6, 7, 8 o 9 (`/^[6789]\d{8}$/`). | `El teléfono es obligatorio si prefieres que te llamemos.` / `Introduce un teléfono válido de 9 dígitos (empezando por 6, 7, 8 o 9).` |
| Prefiero que me llaméis (`con-llamar`) | Casilla booleana opcional. Al activarla cambia `required` en el campo teléfono y lanza su validación. | No genera error propio; condiciona la obligatoriedad de `Teléfono`. |
| Motivo (`con-motivo`) | Obligatorio. Debe seleccionarse una opción distinta al valor vacío inicial. | `Este campo es obligatorio.` |
| Mensaje (`con-mensaje`) | Obligatorio. Longitud entre 15 y 300 caracteres con contador en tiempo real. | `Este campo es obligatorio.` / `Debe tener al menos 15 caracteres.` / `No puede superar los 300 caracteres.` |

### Qué se ha hecho

- **Capa de datos (`js/almacen.js`):** implementadas las funciones `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar` y `borrar` serializando colecciones en `localStorage` para `usuarios` y `mensajes`.
- **Validación accesible (`js/validacion.js` y `js/main.js`):** validación en `blur` y en `input` una vez tocado el campo (`tocados`), leyendo las restricciones desde los atributos HTML (`required`, `minLength`, `maxLength`), actualizando `aria-invalid` y enlazando los mensajes mediante `aria-describedby`.
- **CRUD completo de usuarios (`usuarios.html`):** alta sin almacenar contraseñas, listado dinámico en `js/ui.js`, edición reutilizando el mismo formulario con modo edición y borrado con confirmación previa mediante delegación de eventos.
- **Contacto y recordatorio en `localStorage` (`contacto.html`):** validación condicional entre la preferencia de llamada y el teléfono, contador de caracteres en el `textarea`, persistencia del nombre y correo en `localStorage` para autorrellenar el formulario y listado de mensajes enviados con edición y borrado confirmado.
- **Estilos de formularios y estados (`css/styles.css`):** estilos coherentes con los tokens de `variables.css` para campos, bordes de error con `[aria-invalid="true"]` y tarjetas de registros.

### Qué falta

- Conectar el buscador de `index.html` para filtrar el catálogo de juegos en tiempo real.
- Implementar el filtrado de logros por categoría en `juego.html` y `logros.html`.
- Desarrollar la creación y seguimiento de *runs* personalizadas en `crear-run.html` y `mis-runs.html` apoyándose en `almacen.js`.
- Activar el cambio de tema claro/oscuro desde el botón de la cabecera y la navegación SPA.

### Qué ha costado más

- **Reutilizar los formularios para crear y editar registros:** gestionar el estado `idEditando` en ambos formularios (manteniendo las contraseñas obligatorias al registrar pero opcionales al editar un usuario, y sincronizando la obligatoriedad del teléfono al editar un mensaje), además de restaurar textos, botones y errores al cancelar o terminar la edición.
- **Coordinar las validaciones cruzadas y los eventos en tiempo real:** lograr que los errores no salten antes de que el usuario salga del campo (`blur`), que desaparezcan al corregir (`input`) y que marcar o desmarcar la casilla de llamada actualice al momento el estado del campo teléfono.

---

## Hito 3

### Ventajas e inconvenientes de la carga asíncrona

Tener los datos en una API (`db.json` servido por `json-server`) en lugar de dentro de `datos.js` o `localStorage` separa el código de los datos: puedo añadir o editar juegos, usuarios o mensajes sin tocar el JavaScript y sin bloquear la página mientras llegan las respuestas.

La contrapartida es que la app pasa a depender de que el servidor esté encendido y responda bien. Ahora hay un tiempo de espera y pueden fallar las peticiones por caída del servidor o por un código de error como 404. Por eso en CaminandoLogros he tenido que eliminar `datos.js`, pasar todas las operaciones de `almacen.js` y `main.js` a funciones `async` con `await`, envolver cada llamada en `try/catch` y añadir mensajes visibles de «Cargando...», lista vacía y error en los contenedores de estado de cada vista. También he cambiado el envío de formularios para que solo se vacíen si el `POST` o `PUT` termina bien; si el servidor falla, el usuario no pierde lo que había escrito.

### Por qué `fetch` con `async/await`

Frente a `XMLHttpRequest`, `fetch` es más directo y no obliga a montar escuchadores para eventos de estado ni a gestionar manualmente la lectura de la respuesta. Frente a encadenar `.then()`, usar `async/await` hace que el flujo se lea en orden normal, especialmente cuando una vista necesita varias peticiones seguidas (como `juego.html`, que primero pide el juego con `obtenerPorId` y luego sus logros con `obtenerTodos`) y cuando hay que recoger tanto errores de red como respuestas con `!respuesta.ok` en un único `try/catch`.

Por ejemplo, así queda el envío de un nuevo registro en `js/almacen.js`:

```js
export async function crear(coleccion, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al crear en ${coleccion}`);
  }

  return respuesta.json();
}
```

### Qué protege y qué no el inicio de sesión simulado

El login de `usuarios.html` comprueba contra `/usuarios` si existe un registro con ese nombre de usuario y correo, guarda los datos básicos en `sessionStorage` y actualiza la cabecera (`#nav-sesion`) y los botones de borrado en `usuarios.html` y `contacto.html` sin recargar la página.

Esto solo sirve para adaptar la interfaz y simular el comportamiento de una sesión, pero no ofrece seguridad real. Ocultar el botón de borrar en el DOM no impide que cualquiera modifique `sessionStorage` en las herramientas del navegador o envíe una petición `DELETE` directa a `http://localhost:3000/usuarios/1`. Además no se comprueba contraseña porque no se guarda en `db.json`. En una app real haría falta un backend que guarde contraseñas con hash seguro, valide las credenciales en el servidor, genere una cookie de sesión (`HttpOnly`) o un token firmado y compruebe permisos en el servidor en cada petición antes de modificar o borrar datos.

### Petición JSON frente a la carga de `ayuda.txt`

Cuando un usuario se registra desde `usuarios.html`, la app lanza una petición `POST` a `http://localhost:3000/usuarios`. En la URL va la colección destino (`/usuarios`), en las cabeceras va `Content-Type: application/json` y en el cuerpo (`body`) viaja el objeto serializado con `JSON.stringify` (`nombreUsuario`, `correo`, `fechaNacimiento` y `condiciones`). El servidor responde en formato JSON con el usuario guardado y el `id` que ha generado, y `almacen.js` lo convierte a objeto con `respuesta.json()`. En el buscador de `index.html`, en cambio, la petición es `GET` sin cuerpo y los filtros viajan en la URL mediante `URLSearchParams` (por ejemplo, `/juegos?q=Resident&genero=Survival+Horror&_sort=nota&_order=desc`), recibiendo también un array en JSON.

En cambio, para cargar el bloque de ayuda en `index.html` se hace un `GET` simple a `ayuda.txt` sin parámetros ni cuerpo. La respuesta llega en texto plano, así que en lugar de `respuesta.json()` se lee con `respuesta.text()` y se escribe tal cual en `#texto-ayuda` con `textContent`.

---

## Hito 4

### Qué hace ahora CaminandoLogros como SPA

La aplicación funciona desde un único `index.html` que actúa como contenedor común (cabecera, menú, botón de tema, estado de sesión y `<main id="app">`). Al navegar por los enlaces, cambiar de juego o usar los botones de atrás/adelante del navegador, el enrutador propio (`js/router.js`) lee el hash de la URL (`#/...`), desmonta la vista anterior y monta la nueva sin recargar la página. Si se recarga el navegador o se pega una URL directa (por ejemplo `#/juego/2` o `#/crear-run?juegoId=2`), la app mantiene exactamente esa vista.

Además quedan implementadas y conectadas a `json-server` todas las pantallas del mapa:
- El filtro de logros por categoría (`Todos`, `Perdibles`, `Dificultad`, `Recompensas`) en `#/logros/:juegoId`.
- La creación de runs personalizadas en `#/crear-run` (eligiendo juego, cargando sus logros desde la API, validando los campos y guardando con `POST /runs` asociado al `usuarioId` conectado).
- El seguimiento en `#/mis-runs` (listado filtrado por usuario, barra de progreso calculada con la clase `Run`, marcado de logros con `PUT /runs/:id` y borrado confirmado con `DELETE /runs/:id`).
- La protección centralizada de rutas en `Router`: entrar sin sesión a `#/mis-runs` o `#/crear-run` redirige automáticamente a `#/usuarios?destino=...`, y tras iniciar sesión vuelve a la ruta original (validada contra la tabla de rutas para evitar destinos externos o inexistentes). Al cerrar sesión dentro de una ruta protegida, saca al usuario de nuevo al login.

El detalle del trabajo con `opencode` (registrado en Langfuse), las decisiones tomadas y las características de POO aplicadas está documentado en [`DECISIONES.md`](./DECISIONES.md).

### Mapa de rutas

| Ruta | Vista | ¿Requiere sesión? | Qué muestra |
| :--- | :--- | :--- | :--- |
| `#/` o `#/explorar` | `VistaExplorar` | No | Catálogo de juegos con buscador en vivo, filtro por género, ordenación y `ayuda.txt`. |
| `#/juego/:id` | `VistaJuego` | No | Ficha del juego, resumen por categoría, logros destacados, perdibles y enlaces a Crear Run y Ver Logros. |
| `#/logros/:juegoId` | `VistaLogros` | No | Listado completo de logros del juego con filtro por categoría. |
| `#/usuarios` | `VistaUsuarios` | No | Inicio de sesión simulado (con vuelta a `?destino=`), registro/edición y listado con borrado condicional. |
| `#/contacto` | `VistaContacto` | No | Formulario de contacto validado, autorrelleno en `localStorage` y listado de mensajes con edición y borrado condicional. |
| `#/crear-run` (y `?juegoId=N`) | `VistaCrearRun` | **Sí** | Formulario para elegir juego, filtrar/seleccionar logros objetivo y guardar una nueva run (`POST /runs`). |
| `#/mis-runs` | `VistaMisRuns` | **Sí** | Runs del usuario conectado con barra de progreso, checkboxes para completar logros (`PUT /runs/:id`) y borrado (`DELETE /runs/:id`). |
| Cualquier otra | `VistaNoEncontrada` | No | Aviso de página no encontrada (404) con enlace de vuelta a `#/explorar`. |