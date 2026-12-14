import { Vista } from './vista.js';
import { obtenerTodos, crear } from '../almacen.js';
import {
  validarObligatorio,
  validarLongitud
} from '../validacion.js';
import { pintarLogrosObjetivo, mostrarError, limpiarError } from '../ui.js';
import { sesion } from '../sesion.js';
import { Run } from '../modelos/run.js';

// vista del formulario para crear una run con logros objetivo
export class VistaCrearRun extends Vista {
  constructor() {
    super('Crear Run');
    this.juegos = [];
    this.logros = null;
    this.seleccionados = new Set();
    this.tocados = {};
    this.tokenJuegos = 0;
    this.tokenLogros = 0;
  }

  plantilla() {
    return `
      <section class="panel stack" aria-labelledby="titulo-crear-run">
        <h1 id="titulo-crear-run">Crear Run</h1>
        <div id="estado-crear-run" role="status" aria-live="polite"></div>

        <form id="form-crear-run" class="stack" novalidate>
          <div class="field">
            <label class="field__label" for="run-juego">Juego</label>
            <select class="select" id="run-juego" name="juego" required aria-describedby="error-run-juego">
              <option value="">Selecciona un juego</option>
            </select>
            <span id="error-run-juego" class="field__error" aria-live="polite"></span>
          </div>

          <div class="grid grid--two">
            <div class="field">
              <label class="field__label" for="run-nombre">Nombre de la run</label>
              <input
                class="input"
                type="text"
                id="run-nombre"
                name="nombre"
                autocomplete="off"
                required
                minlength="3"
                maxlength="40"
                placeholder="Run Durísima"
                aria-describedby="error-run-nombre"
              >
              <span id="error-run-nombre" class="field__error" aria-live="polite"></span>
            </div>

            <div class="field">
              <label class="field__label" for="run-dificultad">Dificultad</label>
              <input
                class="input"
                type="text"
                id="run-dificultad"
                name="dificultad"
                autocomplete="off"
                required
                minlength="3"
                maxlength="40"
                placeholder="Run de coleccionables"
                aria-describedby="error-run-dificultad"
              >
              <span id="error-run-dificultad" class="field__error" aria-live="polite"></span>
            </div>
          </div>

          <section class="stack" aria-labelledby="titulo-logros-run">
            <h2 id="titulo-logros-run">Logros objetivo</h2>

            <div class="field">
              <label class="field__label" for="filtro-logros-run">Filtrar por categoría</label>
              <select class="select" id="filtro-logros-run" disabled>
                <option value="todos">Todos</option>
                <option value="perdibles">Perdibles</option>
                <option value="Dificultad">Dificultad</option>
                <option value="Recompensa">Recompensas</option>
              </select>
            </div>

            <div id="estado-logros-run" role="status" aria-live="polite"></div>
            <div id="lista-logros-run" class="stack" tabindex="-1"></div>
            <p id="contador-objetivos" role="status" aria-live="polite">0 logros seleccionados</p>
            <span id="error-run-objetivos" class="field__error" aria-live="polite"></span>
          </section>

          <div class="panel__actions">
            <button type="submit" id="btn-guardar-run" class="button">
              <span>Guardar run</span>
            </button>
          </div>
        </form>
      </section>
    `;
  }

  enganchar() {
    this.estadoCrearRun = this.contenedor.querySelector('#estado-crear-run');
    this.formulario = this.contenedor.querySelector('#form-crear-run');

    this.selectJuego = this.contenedor.querySelector('#run-juego');
    this.inputNombre = this.contenedor.querySelector('#run-nombre');
    this.inputDificultad = this.contenedor.querySelector('#run-dificultad');
    this.filtroLogros = this.contenedor.querySelector('#filtro-logros-run');
    this.listaLogros = this.contenedor.querySelector('#lista-logros-run');
    this.estadoLogros = this.contenedor.querySelector('#estado-logros-run');
    this.contadorObjetivos = this.contenedor.querySelector('#contador-objetivos');
    this.btnGuardar = this.contenedor.querySelector('#btn-guardar-run');

    this.errorJuego = this.contenedor.querySelector('#error-run-juego');
    this.errorNombre = this.contenedor.querySelector('#error-run-nombre');
    this.errorDificultad = this.contenedor.querySelector('#error-run-dificultad');
    this.errorObjetivos = this.contenedor.querySelector('#error-run-objetivos');

    this.juegos = [];
    this.logros = null;
    this.seleccionados = new Set();
    this.tocados = {};

    this.selectJuego.addEventListener('change', () => {
      this.tocados.juego = true;
      this.comprobarJuego();
      this.alCambiarJuego();
    });

    this.inputNombre.addEventListener('blur', () => {
      this.tocados.nombre = true;
      this.comprobarNombre();
    });
    this.inputNombre.addEventListener('input', () => {
      if (this.tocados.nombre) {
        this.comprobarNombre();
      }
    });

    this.inputDificultad.addEventListener('blur', () => {
      this.tocados.dificultad = true;
      this.comprobarDificultad();
    });
    this.inputDificultad.addEventListener('input', () => {
      if (this.tocados.dificultad) {
        this.comprobarDificultad();
      }
    });

    this.filtroLogros.addEventListener('change', () => this.aplicarFiltroLogros());
    this.listaLogros.addEventListener('click', (evento) => this.alHacerClicEnLogro(evento));

    this.formulario.addEventListener('submit', (evento) => this.enviarFormulario(evento));
  }

  async cargar(contexto) {
    const token = ++this.tokenJuegos;
    const estadoCrearRun = this.estadoCrearRun;
    const selectJuego = this.selectJuego;

    if (!selectJuego || !this.listaLogros) {
      return;
    }

    if (estadoCrearRun) {
      estadoCrearRun.textContent = 'Cargando juegos...';
    }

    try {
      const juegos = await obtenerTodos('juegos');

      if (token !== this.tokenJuegos) {
        return;
      }

      this.juegos = juegos;

      juegos.forEach((juego) => {
        const opcion = document.createElement('option');
        opcion.value = juego.id;
        opcion.textContent = juego.titulo;
        selectJuego.appendChild(opcion);
      });

      if (estadoCrearRun) {
        estadoCrearRun.textContent = '';
      }

      const juegoIdConsulta = contexto.consulta.get('juegoId');
      if (juegoIdConsulta !== null) {
        const juegoExiste = juegos.some((juego) => Number(juego.id) === Number(juegoIdConsulta));

        if (juegoExiste) {
          selectJuego.value = juegoIdConsulta;
          await this.cargarLogrosJuego(Number(juegoIdConsulta));
        } else if (estadoCrearRun) {
          estadoCrearRun.textContent = 'Juego no encontrado.';
        }
      } else if (this.estadoLogros) {
        this.estadoLogros.textContent = 'Selecciona un juego para cargar sus logros.';
      }
    } catch {
      if (token !== this.tokenJuegos) {
        return;
      }

      selectJuego.disabled = true;
      if (estadoCrearRun) {
        estadoCrearRun.textContent = 'Error al conectar con el servidor al cargar los juegos.';
      }
    }
  }

  alCambiarJuego() {
    const juegoId = Number(this.selectJuego.value);

    this.seleccionados = new Set();
    this.logros = null;
    this.filtroLogros.value = 'todos';
    this.filtroLogros.disabled = true;
    this.listaLogros.innerHTML = '';
    this.actualizarContadorObjetivos();
    this.errorObjetivos.textContent = '';

    if (!Number.isInteger(juegoId) || juegoId <= 0) {
      this.tokenLogros++;
      if (this.estadoLogros) {
        this.estadoLogros.textContent = 'Selecciona un juego para cargar sus logros.';
      }
      return;
    }

    this.cargarLogrosJuego(juegoId);
  }

  async cargarLogrosJuego(juegoId) {
    const token = ++this.tokenLogros;
    const estadoLogros = this.estadoLogros;
    const filtroLogros = this.filtroLogros;
    const listaLogros = this.listaLogros;

    if (!listaLogros) {
      return;
    }

    if (estadoLogros) {
      estadoLogros.textContent = 'Cargando logros...';
    }

    const parametros = new URLSearchParams();
    parametros.set('juegoId', juegoId);

    try {
      const logros = await obtenerTodos('logros', parametros);

      if (token !== this.tokenLogros) {
        return;
      }

      this.logros = logros;
      if (filtroLogros) {
        filtroLogros.disabled = logros.length === 0;
      }
      this.aplicarFiltroLogros();
    } catch {
      if (token !== this.tokenLogros) {
        return;
      }

      listaLogros.innerHTML = '';
      if (filtroLogros) {
        filtroLogros.disabled = true;
      }
      if (estadoLogros) {
        estadoLogros.textContent = 'Error al conectar con el servidor al cargar los logros.';
      }
    }
  }

  aplicarFiltroLogros() {
    const listaLogros = this.listaLogros;
    const estadoLogros = this.estadoLogros;
    const filtro = this.filtroLogros ? this.filtroLogros.value : 'todos';

    if (!listaLogros || !Array.isArray(this.logros)) {
      return;
    }

    let logrosFiltrados = this.logros;

    if (filtro === 'perdibles') {
      logrosFiltrados = this.logros.filter((logro) => logro.perdible);
    } else if (filtro !== 'todos') {
      logrosFiltrados = this.logros.filter((logro) => logro.categoria === filtro);
    }

    if (logrosFiltrados.length === 0) {
      listaLogros.innerHTML = '';
      if (estadoLogros) {
        estadoLogros.textContent = this.logros.length === 0
          ? ''
          : 'No hay logros con ese filtro.';
      }
      if (this.logros.length === 0) {
        pintarLogrosObjetivo([], listaLogros, this.seleccionados);
      }
      return;
    }

    if (estadoLogros) {
      estadoLogros.textContent = '';
    }
    pintarLogrosObjetivo(logrosFiltrados, listaLogros, this.seleccionados);
  }

  alHacerClicEnLogro(evento) {
    const boton = evento.target.closest('button[data-accion="alternar"]');
    if (!boton) {
      return;
    }

    const logroId = Number(boton.dataset.id);

    if (this.seleccionados.has(logroId)) {
      this.seleccionados.delete(logroId);
    } else {
      this.seleccionados.add(logroId);
    }

    const seleccionado = this.seleccionados.has(logroId);
    boton.setAttribute('aria-pressed', String(seleccionado));
    const texto = boton.querySelector('span');
    if (texto) {
      texto.textContent = seleccionado ? 'Quitar' : 'Añadir';
    }

    this.actualizarContadorObjetivos();
    if (this.tocados.objetivos) {
      this.comprobarObjetivos();
    }
  }

  actualizarContadorObjetivos() {
    if (!this.contadorObjetivos) {
      return;
    }

    const cantidad = this.seleccionados.size;
    this.contadorObjetivos.textContent = cantidad === 1
      ? '1 logro seleccionado'
      : `${cantidad} logros seleccionados`;
  }

  comprobarJuego() {
    if (!this.selectJuego.value) {
      mostrarError(this.selectJuego, this.errorJuego, 'Selecciona un juego.');
      return false;
    }
    limpiarError(this.selectJuego, this.errorJuego);
    return true;
  }

  comprobarNombre() {
    let error = validarObligatorio(this.inputNombre.value);
    if (!error) {
      error = validarLongitud(this.inputNombre.value, this.inputNombre.minLength, this.inputNombre.maxLength);
    }
    if (error) {
      mostrarError(this.inputNombre, this.errorNombre, error);
      return false;
    }
    limpiarError(this.inputNombre, this.errorNombre);
    return true;
  }

  comprobarDificultad() {
    let error = validarObligatorio(this.inputDificultad.value);
    if (!error) {
      error = validarLongitud(
        this.inputDificultad.value,
        this.inputDificultad.minLength,
        this.inputDificultad.maxLength
      );
    }
    if (error) {
      mostrarError(this.inputDificultad, this.errorDificultad, error);
      return false;
    }
    limpiarError(this.inputDificultad, this.errorDificultad);
    return true;
  }

  comprobarObjetivos() {
    if (this.seleccionados.size === 0) {
      this.errorObjetivos.textContent = 'Selecciona al menos un logro objetivo.';
      return false;
    }
    this.errorObjetivos.textContent = '';
    return true;
  }

  limpiarTodosLosErrores() {
    limpiarError(this.selectJuego, this.errorJuego);
    limpiarError(this.inputNombre, this.errorNombre);
    limpiarError(this.inputDificultad, this.errorDificultad);
    this.errorObjetivos.textContent = '';
  }

  async enviarFormulario(evento) {
    evento.preventDefault();
    this.estadoCrearRun.textContent = '';

    this.tocados.juego = true;
    this.tocados.nombre = true;
    this.tocados.dificultad = true;
    this.tocados.objetivos = true;

    const juegoValido = this.comprobarJuego();
    const nombreValido = this.comprobarNombre();
    const dificultadValida = this.comprobarDificultad();
    const objetivosValidos = this.comprobarObjetivos();

    if (!juegoValido) {
      this.selectJuego.focus();
      return;
    }
    if (!nombreValido) {
      this.inputNombre.focus();
      return;
    }
    if (!dificultadValida) {
      this.inputDificultad.focus();
      return;
    }
    if (!objetivosValidos) {
      this.listaLogros.focus();
      return;
    }

    const usuario = sesion.obtener();
    if (!usuario) {
      this.estadoCrearRun.textContent = 'Inicia sesión para poder guardar una run.';
      return;
    }

    const run = new Run({
      usuarioId: usuario.id,
      juegoId: Number(this.selectJuego.value),
      nombre: this.inputNombre.value.trim(),
      dificultad: this.inputDificultad.value.trim(),
      logrosObjetivo: [...this.seleccionados],
      logrosCompletados: []
    });

    this.estadoCrearRun.textContent = 'Guardando run...';
    this.btnGuardar.disabled = true;

    try {
      await crear('runs', run.aJSON());

      this.formulario.reset();
      this.seleccionados = new Set();
      this.logros = null;
      this.tocados = {};
      this.filtroLogros.value = 'todos';
      this.filtroLogros.disabled = true;
      this.listaLogros.innerHTML = '';
      this.estadoLogros.textContent = 'Selecciona un juego para cargar sus logros.';
      this.limpiarTodosLosErrores();
      this.actualizarContadorObjetivos();
      this.estadoCrearRun.textContent = `Run "${run.nombre}" guardada correctamente.`;
      this.selectJuego.focus();
    } catch {
      this.estadoCrearRun.textContent = 'Error al guardar la run en el servidor. Inténtalo de nuevo.';
    } finally {
      this.btnGuardar.disabled = false;
    }
  }

  desmontar() {
    this.tokenJuegos++;
    this.tokenLogros++;
  }
}
