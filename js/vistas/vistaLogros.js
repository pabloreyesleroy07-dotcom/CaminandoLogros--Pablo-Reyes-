import { Vista } from './vista.js';
import { obtenerTodos } from '../almacen.js';
import { pintaContenedorLogros } from '../ui.js';

// vista con el listado de logros de un juego y filtro por categoria
export class VistaLogros extends Vista {
  constructor() {
    super('Logros del juego');
    this.logros = null;
    this.tokenCarga = 0;
  }

  plantilla() {
    return `
      <section class="stack" aria-labelledby="titulo-logros-vista">
        <h1 id="titulo-logros-vista">Logros del juego</h1>
        <div>
          <a href="#/explorar" class="button button--secondary">Volver a explorar</a>
        </div>

        <div class="field">
          <label class="field__label" for="filtro-categoria">Filtrar por categoría</label>
          <select class="select" id="filtro-categoria">
            <option value="todos">Todos</option>
            <option value="perdibles">Perdibles</option>
            <option value="Dificultad">Dificultad</option>
            <option value="Recompensa">Recompensas</option>
          </select>
        </div>

        <h2 class="visually-hidden">Listado completo de logros</h2>
        <div id="estado-logros" role="status" aria-live="polite"></div>
        <ul id="contenedor-logros" class="stack"></ul>
      </section>
    `;
  }

  enganchar() {
    this.filtroCategoria = this.contenedor.querySelector('#filtro-categoria');
    this.estadoLogros = this.contenedor.querySelector('#estado-logros');
    this.contenedorLogros = this.contenedor.querySelector('#contenedor-logros');

    if (this.filtroCategoria) {
      this.filtroCategoria.addEventListener('change', () => this.aplicarFiltro());
    }
  }

  async cargar(contexto) {
    const token = ++this.tokenCarga;
    const estadoLogros = this.estadoLogros;
    const contenedorLogros = this.contenedorLogros;
    const filtroCategoria = this.filtroCategoria;
    const juegoId = Number(contexto.parametros.juegoId);

    this.logros = null;

    if (!contenedorLogros) {
      return;
    }

    contenedorLogros.innerHTML = '';
    if (filtroCategoria) {
      filtroCategoria.disabled = true;
    }

    if (!Number.isInteger(juegoId) || juegoId <= 0) {
      if (estadoLogros) {
        estadoLogros.textContent = 'Juego no encontrado.';
      }
      return;
    }

    if (estadoLogros) {
      estadoLogros.textContent = 'Cargando logros...';
    }

    const parametros = new URLSearchParams();
    parametros.set('juegoId', juegoId);

    try {
      const logros = await obtenerTodos('logros', parametros);

      if (token !== this.tokenCarga) {
        return;
      }

      this.logros = logros;
      if (filtroCategoria) {
        filtroCategoria.disabled = false;
      }
      this.aplicarFiltro();
    } catch {
      if (token !== this.tokenCarga) {
        return;
      }

      if (estadoLogros) {
        estadoLogros.textContent = 'Error al conectar con el servidor al cargar los logros.';
      }
    }
  }

  aplicarFiltro() {
    const contenedorLogros = this.contenedorLogros;
    const estadoLogros = this.estadoLogros;
    const filtro = this.filtroCategoria ? this.filtroCategoria.value : 'todos';

    if (!contenedorLogros || !Array.isArray(this.logros)) {
      return;
    }

    let logrosFiltrados = this.logros;

    if (filtro === 'perdibles') {
      logrosFiltrados = this.logros.filter((logro) => logro.perdible);
    } else if (filtro !== 'todos') {
      logrosFiltrados = this.logros.filter((logro) => logro.categoria === filtro);
    }

    if (logrosFiltrados.length === 0) {
      contenedorLogros.innerHTML = '';
      if (estadoLogros) {
        estadoLogros.textContent = this.logros.length === 0
          ? ''
          : 'No hay logros con ese filtro.';
      }
      if (this.logros.length === 0) {
        pintaContenedorLogros([], contenedorLogros);
      }
      return;
    }

    if (estadoLogros) {
      estadoLogros.textContent = '';
    }
    pintaContenedorLogros(logrosFiltrados, contenedorLogros);
  }

  desmontar() {
    this.tokenCarga++;
  }
}
