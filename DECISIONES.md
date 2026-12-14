# Decisiones

2026-12-14 · Hito 4 · Shell SPA y router
Pablo aprobó migrar la aplicación a un único index.html con router por hash y una vista por ruta, manteniendo los HTML antiguos hasta completar la migración.
Ayuda de la IA: comparó mantener varias páginas frente a una SPA y organizó el router, las vistas y la navegación sin recargas.

2026-12-14 · Hito 4 · Vista de Logros
Pablo aprobó una vista propia para los logros de cada juego con filtro en cliente por Todos, Perdibles, Dificultad y Recompensas, y enlaces SPA desde la ficha del juego.
Ayuda de la IA: revisó los datos de logros y comparó filtrar en servidor frente a hacerlo en cliente.

2026-12-14 · Hito 4 · Rutas protegidas
Pablo decidió que Mis Runs y Crear Run exijan sesión porque cada usuario tiene sus propias runs y no hay una run común; Explorar, Juego, Logros, Usuarios y Contacto quedan públicas.
Ayuda de la IA: ordenó las rutas por dependencia y separó esta decisión de la del mecanismo de vuelta tras el login.

2026-12-14 · Hito 4 · Destino tras el login
Pablo eligió llevar el destino en la URL (#/usuarios?destino=...) porque sobrevive al refresco; se validará contra las rutas conocidas antes de navegar.
Ayuda de la IA: comparó URL, sessionStorage y no recordar destino, con ventaja y coste de cada opción.

2026-12-14 · Hito 4 · Retirada de HTML antiguos
Pablo decidió retirar juego.html, logros.html, mis-runs.html, crear-run.html, usuarios.html y contacto.html al completar la migración, conservando componentes.html por ser entregable de diseño.
Ayuda de la IA: revisó los enlaces y las dependencias de js/main.js y js/ui.js antes de retirarlos.

2026-12-14 · Hito 4 · Vista de Usuarios
Pablo aprobó migrar Usuarios al shell SPA reutilizando los helpers de error de js/ui.js y dejando la lectura del destino tras el login para el trozo de protección de rutas.
Ayuda de la IA: replicó las validaciones de main.js en VistaUsuarios y comprobó el CRUD con una copia temporal de db.json.

2026-12-14 · Hito 4 · Vista de Contacto
Pablo aprobó migrar Contacto conservando las claves de localStorage y corrigiendo el guardado del correo con value.trim() solo en la vista nueva, sin tocar js/main.js.
Ayuda de la IA: replicó las validaciones y el CRUD de mensajes en VistaContacto y comprobó los errores de red con una copia temporal de db.json.

2026-12-14 · Hito 4 · Modelo de runs
Pablo eligió guardar en cada run el usuario, el juego, el nombre, la dificultad, los logros objetivo y los logros completados, sin duplicar datos del catálogo, y exigir al menos un logro objetivo para que la barra de progreso tenga sentido.
Ayuda de la IA: comparó duplicar el catálogo frente a referenciar ids y calculó el progreso cruzando la run con los logros del juego.

2026-12-14 · Hito 4 · Protección centralizada
Pablo eligió un guard en el Router con requiereSesion y el destino en la URL, para reunir la validación y la protección en un solo sitio.
Ayuda de la IA: comparó el guard centralizado con comprobaciones en cada vista o en la clase base.

2026-12-14 · Hito 4 · Vista Mis Runs
Pablo aprobó listar solo las runs del usuario en una lista con el juego en cada tarjeta, barra de progreso por run y control para marcar o desmarcar logros objetivo, con borrado confirmado.
Ayuda de la IA: reutilizó el modelo Run para calcular el progreso y comprobó que un usuario no ve las runs de otro.

---

## Paso con el agente: qué pedí, qué cambié y por qué

Durante la migración a SPA con `opencode` (registrada en Langfuse), el agente propuso ir por trozos aprobados. En el **Trozo 2 (Vista de Logros)** me propuso migrar la vista tal como estaba en `logros.html` (solo el listado), pero yo **modifiqué el plan y le pedí añadir el filtro funcional por categoría** (`Todos`, `Perdibles`, `Dificultad` y `Recompensas`) porque en el backlog estaba pendiente y no quería dejar esa pantalla a medias.

También en el **Trozo 5** y el **Trozo 7** decidí la estructura del modelo `Run` (`logrosObjetivo` + `logrosCompletados` sin duplicar datos del catálogo y exigiendo al menos 1 logro para que la barra de progreso tenga sentido) y llevar el destino de redirección en la propia URL (`#/usuarios?destino=...`) para que no se pierda al refrescar el navegador.

---

## Características de la orientación a objetos (POO) reconocidas en mis clases

Al escribir y revisar las clases de la SPA (`Run`, `Vista`, las vistas hijas, `Router` y `Sesion`) he trabajado con estas características de la POO en JavaScript:

- **Clases, `constructor` y `this`:** cada entidad o pieza principal se define con `class` y recibe su configuración inicial en el `constructor` guardándola en `this` (por ejemplo `new Run({ usuarioId, juegoId, nombre, dificultad, logrosObjetivo })` en `js/modelos/run.js`, o `new Router(...)` en `js/router.js`).
- **Encapsulación de reglas y estado:** la clase `Run` protege sus propios datos normalizando los IDs y filtrando `logrosCompletados` contra `logrosObjetivo` para que nunca se pueda marcar un logro que no sea objetivo ni pasar del 100 %. De forma parecida, `Sesion` centraliza el acceso a `sessionStorage` y notifica a las vistas suscritas cuando cambia el usuario.
- **Métodos de instancia y métodos estáticos:** `Run` tiene métodos de instancia que operan sobre cada run concreta (`contarCompletados()`, `porcentaje()`, `estaCompletado()`, `alternarCompletado()` y `aJSON()`), y un método estático (`static desdeJSON(datos)`) para reconstruir una instancia desde los datos de `json-server`.
- **Herencia (`extends`, `super`) y polimorfismo:** todas las pantallas (`VistaExplorar`, `VistaJuego`, `VistaLogros`, `VistaUsuarios`, `VistaContacto`, `VistaCrearRun`, `VistaMisRuns` y `VistaNoEncontrada`) heredan de la clase base `Vista` (`js/vistas/vista.js`) y sobrescriben `plantilla()`, `enganchar()`, `cargar()` y `desmontar()`. Gracias a esto, el `Router` llama siempre al mismo método `montar()` y `desmontar()` sin importarle qué vista concreta sea.
