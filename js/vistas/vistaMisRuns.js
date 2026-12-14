import { Vista } from './vista.js';
import { obtenerTodos, actualizar, borrar } from '../almacen.js';
import { pintarRuns, actualizarProgresoRun } from '../ui.js';
import { sesion } from '../sesion.js';
import { Run } from '../modelos/run.js';

// vista con las runs del usuario, su progreso y el borrado
export class VistaMisRuns extends Vista {
  constructor() {
    super('Mis Runs');
    this.runs = [];
    this.juegosPorId = new Map();
    this.logrosPorId = new Map();
    this.quitarOyenteSesion = null;
    this.tokenCarga = 0;
  }

  plantilla() {
    return `
      <section class="stack" aria-labelledby="titulo-mis-runs">
        <div class="panel" aria-labelledby="titulo-mis-runs">
          <h1 id="titulo-mis-runs">Mis Runs</h1>
          <p>Consulta tus runs, marca los logros completados y sigue tu progreso.</p>
          <div class="panel__actions">
            <a href="#/crear-run" class="button">Crear Run</a>
            <a href="#/explorar" class="button button--secondary">Volver a explorar</a>
          </div>
        </div>

        <div id="estado-mis-runs" role="status" aria-live="polite"></div>
        <div id="lista-runs" class="stack"></div>
      </section>
    `;
  }

  enganchar() {
    this.estadoMisRuns = this.contenedor.querySelector('#estado-mis-runs');
    this.listaRuns = this.contenedor.querySelector('#lista-runs');

    this.listaRuns.addEventListener('click', (evento) => this.alHacerClic(evento));
    this.listaRuns.addEventListener('change', (evento) => this.alCambiarCheckbox(evento));

    this.quitarOyenteSesion = sesion.alCambiar(() => {
      this.cargarRuns();
    });
  }

  async cargar() {
    await this.cargarRuns();
  }

  async cargarRuns() {
    const token = ++this.tokenCarga;
    const listaRuns = this.listaRuns;
    const estadoMisRuns = this.estadoMisRuns;
    const usuario = sesion.obtener();

    if (!listaRuns) {
      return;
    }

    if (!usuario) {
      this.runs = [];
      listaRuns.innerHTML = '';
      if (estadoMisRuns) {
        estadoMisRuns.textContent = 'Inicia sesión para ver tus runs.';
      }
      return;
    }

    if (estadoMisRuns) {
      estadoMisRuns.textContent = 'Cargando tus runs...';
    }

    try {
      const [runs, juegos, logros] = await Promise.all([
        obtenerTodos('runs'),
        obtenerTodos('juegos'),
        obtenerTodos('logros')
      ]);

      if (token !== this.tokenCarga) {
        return;
      }

      this.juegosPorId = new Map(juegos.map((juego) => [Number(juego.id), juego]));
      this.logrosPorId = new Map(logros.map((logro) => [Number(logro.id), logro]));
      this.runs = runs
        .filter((run) => Number(run.usuarioId) === Number(usuario.id))
        .map((run) => Run.desdeJSON(run))
        .sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));

      if (estadoMisRuns) {
        estadoMisRuns.textContent = '';
      }

      pintarRuns(this.runs, this.juegosPorId, this.logrosPorId, listaRuns);
    } catch {
      if (token !== this.tokenCarga) {
        return;
      }

      this.runs = [];
      listaRuns.innerHTML = '';
      if (estadoMisRuns) {
        estadoMisRuns.textContent = 'Error al conectar con el servidor al cargar tus runs.';
      }
    }
  }

  async alCambiarCheckbox(evento) {
    const checkbox = evento.target;
    if (checkbox.tagName !== 'INPUT' || checkbox.type !== 'checkbox' || !checkbox.dataset.logroId) {
      return;
    }

    const tarjeta = checkbox.closest('[data-run-id]');
    if (!tarjeta) {
      return;
    }

    const run = this.runs.find((item) => Number(item.id) === Number(tarjeta.dataset.runId));
    const usuario = sesion.obtener();

    if (!run || !usuario || Number(run.usuarioId) !== Number(usuario.id)) {
      checkbox.checked = false;
      return;
    }

    const logroId = Number(checkbox.dataset.logroId);
    if (!run.alternarCompletado(logroId)) {
      checkbox.checked = false;
      return;
    }

    const checkboxes = tarjeta.querySelectorAll('input[data-logro-id]');
    checkboxes.forEach((campo) => {
      campo.disabled = true;
    });
    actualizarProgresoRun(tarjeta, run);

    try {
      await actualizar('runs', run.id, run.aJSON());
      if (this.estadoMisRuns) {
        this.estadoMisRuns.textContent = '';
      }
    } catch {
      run.alternarCompletado(logroId);
      checkbox.checked = run.estaCompletado(logroId);
      actualizarProgresoRun(tarjeta, run);
      if (this.estadoMisRuns) {
        this.estadoMisRuns.textContent = 'Error al guardar el progreso de la run.';
      }
    } finally {
      checkboxes.forEach((campo) => {
        campo.disabled = false;
      });
    }
  }

  async alHacerClic(evento) {
    const boton = evento.target.closest('button[data-accion="borrar"]');
    if (!boton) {
      return;
    }

    const id = Number(boton.dataset.id);
    const run = this.runs.find((item) => Number(item.id) === id);
    const usuario = sesion.obtener();

    if (!run || !usuario || Number(run.usuarioId) !== Number(usuario.id)) {
      return;
    }

    if (!confirm('¿Seguro que quieres borrar esta run?')) {
      return;
    }

    boton.disabled = true;
    if (this.estadoMisRuns) {
      this.estadoMisRuns.textContent = 'Eliminando run...';
    }

    try {
      await borrar('runs', id);
      await this.cargarRuns();
    } catch {
      boton.disabled = false;
      if (this.estadoMisRuns) {
        this.estadoMisRuns.textContent = 'Error al eliminar la run en el servidor.';
      }
    }
  }

  desmontar() {
    this.tokenCarga++;
    if (this.quitarOyenteSesion) {
      this.quitarOyenteSesion();
      this.quitarOyenteSesion = null;
    }
  }
}
