import { sesion } from './sesion.js';

// enrutador SPA por hash: resuelve la ruta, monta la vista y actualiza la navegacion
export class Router {
  constructor({ rutas, contenedor, vistaNoEncontrada, anuncio }) {
    this.rutas = rutas;
    this.contenedor = contenedor;
    this.vistaNoEncontrada = vistaNoEncontrada;
    this.anuncio = anuncio;
    this.vistaActual = null;
    this.tokenResolucion = 0;
  }

  iniciar() {
    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      try {
        window.history.replaceState(null, '', '#/explorar');
      } catch {
        // algunos navegadores no permiten replaceState en file://
      }
    }

    window.addEventListener('hashchange', () => this.resolver());
    sesion.alCambiar(() => this.alCambiarSesion());
    this.resolver();
  }

  // reacciona al login o al cierre de sesion desde la ruta actual
  alCambiarSesion() {
    const { ruta, consulta } = this.leerHash();

    if (!sesion.haySesion()) {
      const coincidencia = this.buscarRuta(ruta);
      if (coincidencia && coincidencia.definicion.requiereSesion) {
        this.resolver();
      }
      return;
    }

    if (ruta !== '/usuarios') {
      return;
    }

    this.volverAlDestino(consulta.get('destino'));
  }

  // valida que el destino sea una ruta interna registrada en el router
  esDestinoConocido(destino) {
    if (
      typeof destino !== 'string' ||
      !destino.startsWith('/') ||
      destino.startsWith('//') ||
      destino.includes('#')
    ) {
      return false;
    }

    const [rutaDestino] = destino.split('?');
    return Boolean(this.buscarRuta(rutaDestino));
  }

  volverAlDestino(destino) {
    if (!this.esDestinoConocido(destino)) {
      return false;
    }

    this.navegar(destino);
    return true;
  }

  redirigirAUsuarios(ruta, consulta) {
    const destino = consulta && consulta.toString()
      ? `${ruta}?${consulta.toString()}`
      : ruta;

    this.navegar(`/usuarios?destino=${encodeURIComponent(destino)}`);
  }

  navegar(ruta) {
    const destino = ruta.startsWith('#') ? ruta : `#${ruta}`;
    if (window.location.hash === destino) {
      this.resolver();
      return;
    }
    window.location.hash = destino;
  }

  leerHash() {
    const hash = window.location.hash.replace(/^#/, '');
    const [rutaCruda, consultaCruda = ''] = hash.split('?');
    let ruta = rutaCruda || '/explorar';

    if (ruta === '/') {
      ruta = '/explorar';
    }
    if (!ruta.startsWith('/')) {
      ruta = `/${ruta}`;
    }

    return {
      ruta,
      consulta: new URLSearchParams(consultaCruda)
    };
  }

  buscarRuta(ruta) {
    const segmentos = ruta.split('/').filter(Boolean);

    for (const definicion of this.rutas) {
      const partes = definicion.ruta.split('/').filter(Boolean);
      if (partes.length !== segmentos.length) {
        continue;
      }

      const parametros = {};
      let coincide = true;

      for (let i = 0; i < partes.length; i++) {
        if (partes[i].startsWith(':')) {
          parametros[partes[i].slice(1)] = decodeURIComponent(segmentos[i]);
        } else if (partes[i] !== segmentos[i]) {
          coincide = false;
          break;
        }
      }

      if (coincide) {
        return { definicion, parametros };
      }
    }

    return null;
  }

  async resolver() {
    const token = ++this.tokenResolucion;
    const { ruta, consulta } = this.leerHash();
    const coincidencia = this.buscarRuta(ruta);
    const definicion = coincidencia ? coincidencia.definicion : null;
    const vista = definicion ? definicion.vista : this.vistaNoEncontrada;
    const parametros = coincidencia ? coincidencia.parametros : {};
    const seccion = definicion ? definicion.seccion || definicion.ruta : '';
    const contexto = { ruta, parametros, consulta };

    if (definicion && definicion.requiereSesion && !sesion.haySesion()) {
      this.redirigirAUsuarios(ruta, consulta);
      return;
    }

    if (this.vistaActual) {
      this.vistaActual.desmontar();
    }

    this.vistaActual = vista;
    this.actualizarNavegacion(seccion);
    await vista.montar(this.contenedor, contexto);

    if (token !== this.tokenResolucion) {
      return;
    }

    this.actualizarTitulo(vista);
    this.anunciar(vista.titulo);
    window.scrollTo({ top: 0 });
  }

  actualizarNavegacion(seccion) {
    const enlaces = document.querySelectorAll('[data-ruta]');
    enlaces.forEach((enlace) => {
      if (enlace.dataset.ruta === seccion) {
        enlace.setAttribute('aria-current', 'page');
      } else {
        enlace.removeAttribute('aria-current');
      }
    });
  }

  actualizarTitulo(vista) {
    document.title = vista.titulo ? `${vista.titulo} · CaminandoLogros` : 'CaminandoLogros';
  }

  anunciar(titulo) {
    if (this.anuncio) {
      this.anuncio.textContent = titulo || '';
    }
  }
}
