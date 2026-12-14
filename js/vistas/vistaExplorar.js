import { Vista } from './vista.js';
import { pintarJuegos } from '../ui.js';
import { obtenerTodos } from '../almacen.js';

// vista principal con buscador, filtro, ordenacion, catalogo y texto de ayuda
export class VistaExplorar extends Vista {
  constructor() {
    super('Explorar');
    this.temporizadorBusqueda = null;
  }

  plantilla() {
    return `
      <section class="hero">
        <h1 class="hero__title">Encuentra tus juegos favoritos y prepara tus runs</h1>

        <form class="search-form" id="form-buscador" role="search">
          <label class="visually-hidden" for="input-busqueda">Buscar juego por título</label>
          <div class="search-form__group">
            <img class="search-form__icon" src="img/search.svg" alt="" width="18" height="18" aria-hidden="true">
            <input class="search-form__input" type="search" id="input-busqueda" placeholder="Buscar juego">
          </div>

          <label class="visually-hidden" for="filtro-genero">Filtrar por género</label>
          <select class="search-form__select" id="filtro-genero">
            <option value="">Todos los géneros</option>
            <option value="Survival Horror">Survival Horror</option>
            <option value="Acción y Terror">Acción y Terror</option>
          </select>

          <label class="visually-hidden" for="orden-juegos">Ordenar juegos</label>
          <select class="search-form__select" id="orden-juegos">
            <option value="">Orden por defecto</option>
            <option value="titulo-asc">Título (A - Z)</option>
            <option value="nota-desc">Mejor nota</option>
            <option value="totalLogros-desc">Más logros</option>
            <option value="perdibles-asc">Menos perdibles</option>
          </select>

          <button type="submit" class="button">
            <img class="button__icon" src="img/search.svg" alt="" width="16" height="16" aria-hidden="true">
            <span>Buscar</span>
          </button>
        </form>
      </section>

      <section class="stack" aria-labelledby="titulo-catalogo">
        <h2 id="titulo-catalogo">Juegos Populares</h2>
        <div id="estado-catalogo" role="status" aria-live="polite"></div>
        <ul id="lista-juegos" class="grid"></ul>
      </section>

      <aside class="panel" aria-labelledby="titulo-ayuda">
        <h2 id="titulo-ayuda">Cómo funciona</h2>
        <p id="texto-ayuda">Cargando guía...</p>
      </aside>
    `;
  }

  enganchar() {
    this.listaJuegos = this.contenedor.querySelector('#lista-juegos');
    this.estadoCatalogo = this.contenedor.querySelector('#estado-catalogo');
    this.formBuscador = this.contenedor.querySelector('#form-buscador');
    this.inputBusqueda = this.contenedor.querySelector('#input-busqueda');
    this.filtroGenero = this.contenedor.querySelector('#filtro-genero');
    this.ordenJuegos = this.contenedor.querySelector('#orden-juegos');
    this.textoAyuda = this.contenedor.querySelector('#texto-ayuda');

    if (this.formBuscador) {
      this.formBuscador.addEventListener('submit', (evento) => {
        evento.preventDefault();
        this.cargarCatalogo();
      });
    }

    if (this.inputBusqueda) {
      this.inputBusqueda.addEventListener('input', () => {
        clearTimeout(this.temporizadorBusqueda);
        this.temporizadorBusqueda = setTimeout(() => this.cargarCatalogo(), 200);
      });
    }

    if (this.filtroGenero) {
      this.filtroGenero.addEventListener('change', () => this.cargarCatalogo());
    }

    if (this.ordenJuegos) {
      this.ordenJuegos.addEventListener('change', () => this.cargarCatalogo());
    }
  }

  async cargar() {
    await Promise.all([this.cargarCatalogo(), this.cargarTextoAyuda()]);
  }

  async cargarTextoAyuda() {
    const textoAyuda = this.textoAyuda;
    if (!textoAyuda) {
      return;
    }

    try {
      const respuesta = await fetch('ayuda.txt');
      if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al cargar ayuda.txt`);
      }
      const contenido = await respuesta.text();
      textoAyuda.textContent = contenido;
    } catch {
      textoAyuda.textContent = 'No se pudo cargar la guía rápida en este momento.';
    }
  }

  async cargarCatalogo() {
    const listaJuegos = this.listaJuegos;
    const estadoCatalogo = this.estadoCatalogo;
    const inputBusqueda = this.inputBusqueda;
    const filtroGenero = this.filtroGenero;
    const ordenJuegos = this.ordenJuegos;

    if (!listaJuegos) {
      return;
    }

    if (estadoCatalogo) {
      estadoCatalogo.textContent = 'Cargando catálogo...';
    }

    const parametros = new URLSearchParams();
    const texto = inputBusqueda ? inputBusqueda.value.trim() : '';
    const genero = filtroGenero ? filtroGenero.value : '';
    const orden = ordenJuegos ? ordenJuegos.value : '';

    if (texto) {
      parametros.set('q', texto);
    }
    if (genero) {
      parametros.set('genero', genero);
    }
    if (orden) {
      const [campo, direccion] = orden.split('-');
      parametros.set('_sort', campo);
      parametros.set('_order', direccion);
    }

    try {
      const juegos = await obtenerTodos('juegos', parametros);

      if (juegos.length === 0) {
        listaJuegos.innerHTML = '';
        if (estadoCatalogo) {
          estadoCatalogo.textContent = 'No se encontraron juegos con esos criterios.';
        }
        return;
      }

      if (estadoCatalogo) {
        estadoCatalogo.textContent = '';
      }
      pintarJuegos(juegos, listaJuegos);
    } catch {
      listaJuegos.innerHTML = '';
      if (estadoCatalogo) {
        estadoCatalogo.textContent = 'Error al conectar con el servidor. Comprueba que la API está activa.';
      }
    }
  }

  desmontar() {
    clearTimeout(this.temporizadorBusqueda);
  }
}
