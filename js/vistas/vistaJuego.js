import { Vista } from './vista.js';
import { obtenerTodos, obtenerPorId } from '../almacen.js';
import {
  pintarDetalleJuego,
  pintarLogrosPerdibles,
  pintarResumenCategorias,
  contarLogrosPorCategoria
} from '../ui.js';

// vista de la ficha de un juego con su resumen de categorias y logros
export class VistaJuego extends Vista {
  constructor() {
    super('Ficha de juego');
  }

  plantilla() {
    return `
      <div id="estado-juego" role="status" aria-live="polite"></div>

      <section id="detalle-juego" class="game-detail" aria-label="Información del juego">
        <h1 class="game-detail__title">Ficha de juego</h1>
      </section>

      <section class="stack" aria-labelledby="titulo-resumen-categorias">
        <h2 id="titulo-resumen-categorias">Resumen por categoría</h2>
        <div id="resumen-categorias" class="stack"></div>
      </section>

      <section class="stack" aria-labelledby="titulo-logros-destacados">
        <h2 id="titulo-logros-destacados">Logros destacados</h2>
        <ul id="lista-logros-juego" class="stack"></ul>
      </section>

      <section class="stack" aria-labelledby="titulo-logros-perdibles">
        <h2 id="titulo-logros-perdibles">Logros perdibles</h2>
        <div id="lista-logros-perdibles" class="stack"></div>
      </section>
    `;
  }

  enganchar() {
    this.estadoJuego = this.contenedor.querySelector('#estado-juego');
    this.detalleJuego = this.contenedor.querySelector('#detalle-juego');
    this.listaLogrosJuego = this.contenedor.querySelector('#lista-logros-juego');
    this.listaLogrosPerdibles = this.contenedor.querySelector('#lista-logros-perdibles');
    this.resumenCategorias = this.contenedor.querySelector('#resumen-categorias');
  }

  async cargar(contexto) {
    const idJuego = Number(contexto.parametros.id);
    const estadoJuego = this.estadoJuego;
    const detalleJuego = this.detalleJuego;
    const listaLogrosJuego = this.listaLogrosJuego;
    const listaLogrosPerdibles = this.listaLogrosPerdibles;
    const resumenCategorias = this.resumenCategorias;

    if (!detalleJuego || !listaLogrosJuego) {
      return;
    }

    const enlaces = {
      explorar: '#/explorar',
      crearRun: (id) => `#/crear-run?juegoId=${id}`,
      logros: (id) => `#/logros/${id}`
    };

    if (!Number.isInteger(idJuego) || idJuego <= 0) {
      this.titulo = 'Juego no encontrado';
      pintarDetalleJuego(null, [], detalleJuego, listaLogrosJuego, enlaces);
      if (listaLogrosPerdibles) {
        listaLogrosPerdibles.innerHTML = '';
      }
      if (resumenCategorias) {
        resumenCategorias.innerHTML = '';
      }
      return;
    }

    if (estadoJuego) {
      estadoJuego.textContent = 'Cargando ficha del juego...';
    }

    try {
      const juegoSeleccionado = await obtenerPorId('juegos', idJuego);
      const parametrosLogros = new URLSearchParams();
      parametrosLogros.set('juegoId', idJuego);

      const logrosAsociados = await obtenerTodos('logros', parametrosLogros);
      const logrosPerdibles = logrosAsociados.filter((logro) => logro.perdible);

      if (estadoJuego) {
        estadoJuego.textContent = '';
      }

      pintarDetalleJuego(juegoSeleccionado, logrosAsociados, detalleJuego, listaLogrosJuego, enlaces);

      if (listaLogrosPerdibles) {
        pintarLogrosPerdibles(logrosPerdibles, listaLogrosPerdibles);
      }

      if (resumenCategorias) {
        const conteoCategorias = contarLogrosPorCategoria(logrosAsociados);
        pintarResumenCategorias(conteoCategorias, resumenCategorias);
      }

      this.titulo = juegoSeleccionado.titulo;
    } catch (error) {
      if (error.message.includes('404')) {
        if (estadoJuego) {
          estadoJuego.textContent = '';
        }
        this.titulo = 'Juego no encontrado';
        pintarDetalleJuego(null, [], detalleJuego, listaLogrosJuego, enlaces);
        if (listaLogrosPerdibles) {
          listaLogrosPerdibles.innerHTML = '';
        }
        if (resumenCategorias) {
          resumenCategorias.innerHTML = '';
        }
      } else if (estadoJuego) {
        estadoJuego.textContent = 'Error al conectar con el servidor al cargar la ficha.';
      }
    }
  }
}
