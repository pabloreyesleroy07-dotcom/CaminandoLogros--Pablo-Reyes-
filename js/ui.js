// genera las tarjetas del catalogo principal en index.html
export function pintarJuegos(juegos, contenedor) {
  contenedor.innerHTML = '';

  juegos.forEach((juego) => {
    const item = document.createElement('li');

    item.innerHTML = `
      <article class="game-card">
        <a href="juego.html?id=${juego.id}" class="game-card__link">
          <img
            class="game-card__media"
            src="${juego.portada}"
            alt="Carátula de ${juego.titulo}"
            width="300"
            height="400"
            loading="lazy"
          >
          <h3 class="game-card__title">${juego.titulo}</h3>
          <p class="game-card__meta">${juego.totalLogros} logros · ${juego.perdibles} perdibles</p>
          <div class="game-card__footer">
            <span class="badge">${juego.genero}</span>
          </div>
        </a>
      </article>
    `;

    contenedor.appendChild(item);
  });
}

// construye el elemento <li> de un logro
export function crearItemLogro(logro) {
  const item = document.createElement('li');
  const claseBadge = logro.perdible ? ' badge--missable' : '';

  item.innerHTML = `
    <article class="achievement-card">
      <header class="achievement-card__header">
        <h3 class="achievement-card__title">${logro.titulo}</h3>
        <span class="badge${claseBadge}">${logro.categoria}</span>
      </header>
      <p class="achievement-card__description">${logro.descripcion}</p>
      <div class="achievement-card__extra">
        <p><strong>Recompensa:</strong> ${logro.recompensa}</p>
        <p><strong>Guía:</strong> ${logro.guia}</p>
      </div>
    </article>
  `;

  return item;
}

// pinta la ficha completa de un juego y su lista de logros asociados
export function pintarDetalleJuego(juego, logrosJuego, contenedorDetalle, contenedorLogros) {
  if (!juego) {
    contenedorDetalle.innerHTML = `
      <div class="panel">
        <h1>Juego no encontrado</h1>
        <p>No existe ningún título con ese identificador.</p>
        <div>
          <a href="index.html" class="button button--secondary">Volver a explorar</a>
        </div>
      </div>
    `;
    contenedorLogros.innerHTML = '';
    return;
  }

  contenedorDetalle.innerHTML = `
    <img
      class="game-detail__media"
      src="${juego.portada}"
      alt="Carátula de ${juego.titulo}"
      width="300"
      height="400"
    >
    <div class="game-detail__info">
      <h1 class="game-detail__title">${juego.titulo}</h1>
      <p class="game-detail__subtitle">${juego.genero} · ${juego.totalLogros} logros · ${juego.perdibles} perdibles</p>
      <p class="game-detail__synopsis">${juego.sinopsis}</p>

      <div class="game-detail__pills">
        <span class="badge">NOTA: ${juego.nota}</span>
        <span class="badge">LOGROS: ${juego.totalLogros}</span>
        <span class="badge">DURACIÓN: ${juego.duracion}</span>
      </div>

      <div class="game-detail__actions">
        <a href="crear-run.html?juegoId=${juego.id}" class="button">
          <img class="button__icon" src="img/plus.svg" alt="" width="16" height="16" aria-hidden="true">
          <span>Crear Run</span>
        </a>
        <a href="logros.html?juegoId=${juego.id}" class="button button--secondary">
          <img class="button__icon" src="img/plus.svg" alt="" width="16" height="16" aria-hidden="true">
          <span>Ver Logros</span>
        </a>
      </div>
    </div>
  `;

  contenedorLogros.innerHTML = '';

  if (logrosJuego.length === 0) {
    contenedorLogros.innerHTML = '<p>No hay logros registrados para este juego todavía.</p>';
    return;
  }

  logrosJuego.forEach((logro) => {
    contenedorLogros.appendChild(crearItemLogro(logro));
  });
}

// pinta el resumen y el listado filtrado de logros perdibles en juego.html
export function pintarLogrosPerdibles(logrosPerdibles, contenedor) {
  contenedor.innerHTML = '';

  if (logrosPerdibles.length === 0) {
    contenedor.innerHTML = '<p role="status">Este juego no tiene logros perdibles.</p>';
    return;
  }

  const resumen = document.createElement('p');
  resumen.setAttribute('role', 'status');
  resumen.textContent = `Logros perdibles encontrados: ${logrosPerdibles.length}`;
  contenedor.appendChild(resumen);

  const lista = document.createElement('ul');
  lista.className = 'stack';

  logrosPerdibles.forEach((logro) => {
    lista.appendChild(crearItemLogro(logro));
  });

  contenedor.appendChild(lista);
}

// pinta el listado de logros filtrados en logros.html
export function pintaContenedorLogros(listaLogros, contenedor) {
  contenedor.innerHTML = '';

  if (listaLogros.length === 0) {
    const aviso = document.createElement('p');
    aviso.textContent = 'No hay logros registrados para este juego.';
    contenedor.appendChild(aviso);
    return;
  }

  listaLogros.forEach((logro) => {
    contenedor.appendChild(crearItemLogro(logro));
  });
}

// agrupa y cuenta los logros por categoria
export function contarLogrosPorCategoria(listaLogros) {
  return listaLogros.reduce((acumulador, logro) => {
    const categoria = logro.categoria;
    acumulador[categoria] = (acumulador[categoria] || 0) + 1;
    return acumulador;
  }, {});
}

// pinta el resumen numerico de logros agrupados por categoria en juego.html
export function pintarResumenCategorias(conteo, contenedor) {
  contenedor.innerHTML = '';

  const categorias = Object.entries(conteo);

  if (categorias.length === 0) {
    const aviso = document.createElement('p');
    aviso.textContent = 'No hay logros registrados para este juego.';
    contenedor.appendChild(aviso);
    return;
  }

  const lista = document.createElement('ul');
  lista.className = 'stack';

  categorias.forEach(([categoria, cantidad]) => {
    const item = document.createElement('li');
    const nombre = document.createElement('strong');
    nombre.textContent = `${categoria}: `;
    item.appendChild(nombre);
    item.appendChild(document.createTextNode(cantidad));
    lista.appendChild(item);
  });

  contenedor.appendChild(lista);
}

// dibuja la lista de usuarios guardados con botones segun el estado de sesion
export function pintarUsuarios(usuarios, contenedor, haySesion = false) {
  contenedor.innerHTML = '';

  if (usuarios.length === 0) {
    contenedor.innerHTML = '<p>No hay usuarios registrados todavía.</p>';
    return;
  }

  usuarios.forEach((usuario) => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'record-card';

    const botonBorrar = haySesion
      ? `<button type="button" class="button button--secondary" data-accion="borrar" data-id="${usuario.id}">Borrar</button>`
      : '';

    tarjeta.innerHTML = `
      <div class="record-card__info">
        <h3 class="record-card__title">${usuario.nombreUsuario}</h3>
        <p class="record-card__meta"><strong>Correo:</strong> ${usuario.correo}</p>
        <p class="record-card__meta"><strong>Fecha de nacimiento:</strong> ${usuario.fechaNacimiento}</p>
      </div>
      <div class="record-card__actions">
        <button type="button" class="button button--secondary" data-accion="editar" data-id="${usuario.id}">
          Editar
        </button>
        ${botonBorrar}
      </div>
    `;

    contenedor.appendChild(tarjeta);
  });
}

// dibuja la lista de mensajes de contacto guardados con botones segun el estado de sesion
export function pintarMensajes(mensajes, contenedor, haySesion = false) {
  contenedor.innerHTML = '';

  if (mensajes.length === 0) {
    contenedor.innerHTML = '<p>No hay mensajes enviados todavía.</p>';
    return;
  }

  mensajes.forEach((mensaje) => {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'record-card';

    const telefonoTexto = mensaje.telefono ? mensaje.telefono : 'No indicado';
    const llamadaTexto = mensaje.prefieroLlamada ? 'Sí' : 'No';
    const botonBorrar = haySesion
      ? `<button type="button" class="button button--secondary" data-accion="borrar" data-id="${mensaje.id}">Borrar</button>`
      : '';

    tarjeta.innerHTML = `
      <div class="record-card__info">
        <h3 class="record-card__title">${mensaje.nombre} · ${mensaje.motivo}</h3>
        <p class="record-card__meta"><strong>Correo:</strong> ${mensaje.correo}</p>
        <p class="record-card__meta"><strong>Teléfono:</strong> ${telefonoTexto} (Prefiere llamada: ${llamadaTexto})</p>
        <p>${mensaje.mensaje}</p>
      </div>
      <div class="record-card__actions">
        <button type="button" class="button button--secondary" data-accion="editar" data-id="${mensaje.id}">
          Editar
        </button>
        ${botonBorrar}
      </div>
    `;

    contenedor.appendChild(tarjeta);
  });
}