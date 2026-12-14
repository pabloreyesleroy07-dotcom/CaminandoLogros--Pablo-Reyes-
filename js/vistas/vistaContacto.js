import { Vista } from './vista.js';
import { obtenerTodos, obtenerPorId, crear, actualizar, borrar } from '../almacen.js';
import {
  validarObligatorio,
  validarLongitud,
  validarEmail,
  validarTelefono
} from '../validacion.js';
import { pintarMensajes, mostrarError, limpiarError } from '../ui.js';
import { sesion } from '../sesion.js';

// vista del formulario de contacto y de los mensajes enviados
export class VistaContacto extends Vista {
  constructor() {
    super('Contacto');
    this.idEditando = null;
    this.tocados = {};
    this.quitarOyenteSesion = null;
    this.tokenCarga = 0;
  }

  plantilla() {
    return `
      <section class="panel panel--narrow" aria-labelledby="titulo-form-contacto">
        <h1 id="titulo-form-contacto">Contacto</h1>

        <form id="form-contacto" class="stack" novalidate>
          <div class="field">
            <label class="field__label" for="con-nombre">Nombre</label>
            <input
              class="input"
              type="text"
              id="con-nombre"
              name="nombre"
              autocomplete="name"
              required
              minlength="2"
              maxlength="50"
              aria-describedby="error-con-nombre"
            >
            <span id="error-con-nombre" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field">
            <label class="field__label" for="con-correo">Correo electrónico</label>
            <input
              class="input"
              type="email"
              id="con-correo"
              name="correo"
              autocomplete="email"
              required
              aria-describedby="error-con-correo"
            >
            <span id="error-con-correo" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field">
            <label class="field__label" for="con-telefono">Teléfono (opcional)</label>
            <input
              class="input"
              type="tel"
              id="con-telefono"
              name="telefono"
              autocomplete="tel"
              aria-describedby="error-con-telefono"
            >
            <span id="error-con-telefono" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field field--checkbox">
            <label class="field__label" for="con-llamar">
              <input
                class="checkbox"
                type="checkbox"
                id="con-llamar"
                name="prefieroLlamada"
              >
              Prefiero que me llaméis
            </label>
          </div>

          <div class="field">
            <label class="field__label" for="con-motivo">Motivo</label>
            <select
              class="select"
              id="con-motivo"
              name="motivo"
              required
              aria-describedby="error-con-motivo"
            >
              <option value="">Selecciona un motivo</option>
              <option value="Reportar un logro con fallos">Reportar un logro con fallos</option>
              <option value="Proponer nuevo juego">Proponer nuevo juego</option>
              <option value="Sugerir mejora en una guía">Sugerir mejora en una guía</option>
              <option value="Incidencia con mi cuenta">Incidencia con mi cuenta</option>
            </select>
            <span id="error-con-motivo" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field">
            <label class="field__label" for="con-mensaje">Mensaje</label>
            <textarea
              class="textarea"
              id="con-mensaje"
              name="mensaje"
              rows="4"
              required
              minlength="15"
              maxlength="300"
              aria-describedby="error-con-mensaje contador-mensaje"
            ></textarea>
            <small id="contador-mensaje" class="field__counter">0 / 300 caracteres</small>
            <span id="error-con-mensaje" class="field__error" aria-live="polite"></span>
          </div>

          <div class="panel__actions">
            <button type="submit" id="btn-enviar-contacto" class="button">
              <span>Enviar mensaje</span>
            </button>
            <button type="button" id="btn-cancelar-contacto" class="button button--secondary" hidden>
              <span>Cancelar edición</span>
            </button>
          </div>
        </form>
      </section>

      <section class="stack" aria-labelledby="titulo-mensajes-enviados">
        <h2 id="titulo-mensajes-enviados">Mensajes enviados</h2>
        <div id="estado-contacto" role="status" aria-live="polite"></div>
        <div id="lista-mensajes" class="stack"></div>
      </section>
    `;
  }

  enganchar() {
    this.formContacto = this.contenedor.querySelector('#form-contacto');
    this.listaMensajes = this.contenedor.querySelector('#lista-mensajes');
    this.estadoContacto = this.contenedor.querySelector('#estado-contacto');

    this.conNombre = this.contenedor.querySelector('#con-nombre');
    this.conCorreo = this.contenedor.querySelector('#con-correo');
    this.conTelefono = this.contenedor.querySelector('#con-telefono');
    this.conLlamada = this.contenedor.querySelector('#con-llamar');
    this.conMotivo = this.contenedor.querySelector('#con-motivo');
    this.conMensaje = this.contenedor.querySelector('#con-mensaje');

    this.errorNombre = this.contenedor.querySelector('#error-con-nombre');
    this.errorCorreo = this.contenedor.querySelector('#error-con-correo');
    this.errorTelefono = this.contenedor.querySelector('#error-con-telefono');
    this.errorMotivo = this.contenedor.querySelector('#error-con-motivo');
    this.errorMensaje = this.contenedor.querySelector('#error-con-mensaje');
    this.contadorMensaje = this.contenedor.querySelector('#contador-mensaje');

    this.tituloForm = this.contenedor.querySelector('#titulo-form-contacto');
    this.btnEnviar = this.contenedor.querySelector('#btn-enviar-contacto');
    this.textoBtnEnviar = this.btnEnviar.querySelector('span');
    this.btnCancelar = this.contenedor.querySelector('#btn-cancelar-contacto');

    this.idEditando = null;
    this.tocados = {};

    const nombreGuardado = localStorage.getItem('contacto_nombre');
    const correoGuardado = localStorage.getItem('contacto_correo');
    const telefonoGuardado = localStorage.getItem('contacto_telefono');

    if (nombreGuardado) {
      this.conNombre.value = nombreGuardado;
    }
    if (correoGuardado) {
      this.conCorreo.value = correoGuardado;
    }
    if (telefonoGuardado) {
      this.conTelefono.value = telefonoGuardado;
    }

    this.actualizarContador();

    this.conNombre.addEventListener('blur', () => {
      this.tocados.nombre = true;
      this.comprobarNombre();
    });
    this.conNombre.addEventListener('input', () => {
      if (this.tocados.nombre) {
        this.comprobarNombre();
      }
    });

    this.conCorreo.addEventListener('blur', () => {
      this.tocados.correo = true;
      if (this.comprobarCorreo()) {
        localStorage.setItem('contacto_correo', this.conCorreo.value.trim());
      }
    });
    this.conCorreo.addEventListener('input', () => {
      if (this.tocados.correo) {
        this.comprobarCorreo();
      }
    });

    this.conTelefono.addEventListener('blur', () => {
      this.tocados.telefono = true;
      this.comprobarTelefono();
    });
    this.conTelefono.addEventListener('input', () => {
      if (this.tocados.telefono) {
        this.comprobarTelefono();
      }
    });

    this.conLlamada.addEventListener('change', () => {
      this.conTelefono.required = this.conLlamada.checked;
      this.tocados.telefono = true;
      this.comprobarTelefono();
    });

    this.conMotivo.addEventListener('blur', () => {
      this.tocados.motivo = true;
      this.comprobarMotivo();
    });
    this.conMotivo.addEventListener('change', () => {
      if (this.tocados.motivo) {
        this.comprobarMotivo();
      }
    });

    this.conMensaje.addEventListener('blur', () => {
      this.tocados.mensaje = true;
      this.comprobarMensaje();
    });
    this.conMensaje.addEventListener('input', () => {
      this.actualizarContador();
      if (this.tocados.mensaje) {
        this.comprobarMensaje();
      }
    });

    this.btnCancelar.addEventListener('click', () => this.salirModoEdicion());

    this.formContacto.addEventListener('submit', (evento) => this.enviarMensaje(evento));

    this.listaMensajes.addEventListener('click', (evento) => this.alHacerClicEnLista(evento));

    this.quitarOyenteSesion = sesion.alCambiar(() => {
      this.cargarMensajes();
    });
  }

  async cargar() {
    await this.cargarMensajes();
  }

  async cargarMensajes() {
    const token = ++this.tokenCarga;
    const listaMensajes = this.listaMensajes;
    const estadoContacto = this.estadoContacto;

    if (!listaMensajes) {
      return;
    }

    if (estadoContacto) {
      estadoContacto.textContent = 'Cargando mensajes...';
    }

    try {
      const mensajes = await obtenerTodos('mensajes');

      if (token !== this.tokenCarga) {
        return;
      }

      const usuarioSesion = sesion.obtener();

      if (estadoContacto) {
        estadoContacto.textContent = usuarioSesion
          ? `Sesión activa (${usuarioSesion.nombreUsuario}): puedes editar y borrar mensajes.`
          : 'Inicia sesión para habilitar el borrado de mensajes.';
      }

      pintarMensajes(mensajes, listaMensajes, Boolean(usuarioSesion));
    } catch {
      if (token !== this.tokenCarga) {
        return;
      }

      listaMensajes.innerHTML = '';
      if (estadoContacto) {
        estadoContacto.textContent = 'Error al conectar con el servidor al cargar los mensajes.';
      }
    }
  }

  actualizarContador() {
    if (!this.contadorMensaje || !this.conMensaje) {
      return;
    }

    const escritos = this.conMensaje.value.length;
    const maximo = this.conMensaje.maxLength;
    this.contadorMensaje.textContent = `${escritos} / ${maximo} caracteres`;
  }

  comprobarNombre() {
    let error = null;
    if (this.conNombre.required) {
      error = validarObligatorio(this.conNombre.value);
    }
    if (!error) {
      error = validarLongitud(this.conNombre.value, this.conNombre.minLength, this.conNombre.maxLength);
    }
    if (error) {
      mostrarError(this.conNombre, this.errorNombre, error);
      return false;
    }
    limpiarError(this.conNombre, this.errorNombre);
    return true;
  }

  comprobarCorreo() {
    let error = null;
    if (this.conCorreo.required) {
      error = validarObligatorio(this.conCorreo.value);
    }
    if (!error) {
      error = validarEmail(this.conCorreo.value);
    }
    if (error) {
      mostrarError(this.conCorreo, this.errorCorreo, error);
      return false;
    }
    limpiarError(this.conCorreo, this.errorCorreo);
    return true;
  }

  comprobarTelefono() {
    const error = validarTelefono(this.conTelefono.value, this.conLlamada.checked);
    if (error) {
      mostrarError(this.conTelefono, this.errorTelefono, error);
      return false;
    }
    limpiarError(this.conTelefono, this.errorTelefono);
    return true;
  }

  comprobarMotivo() {
    let error = null;
    if (this.conMotivo.required) {
      error = validarObligatorio(this.conMotivo.value);
    }
    if (error) {
      mostrarError(this.conMotivo, this.errorMotivo, error);
      return false;
    }
    limpiarError(this.conMotivo, this.errorMotivo);
    return true;
  }

  comprobarMensaje() {
    let error = null;
    if (this.conMensaje.required) {
      error = validarObligatorio(this.conMensaje.value);
    }
    if (!error) {
      error = validarLongitud(this.conMensaje.value, this.conMensaje.minLength, this.conMensaje.maxLength);
    }
    if (error) {
      mostrarError(this.conMensaje, this.errorMensaje, error);
      return false;
    }
    limpiarError(this.conMensaje, this.errorMensaje);
    return true;
  }

  limpiarTodosLosErrores() {
    limpiarError(this.conNombre, this.errorNombre);
    limpiarError(this.conCorreo, this.errorCorreo);
    limpiarError(this.conTelefono, this.errorTelefono);
    limpiarError(this.conMotivo, this.errorMotivo);
    limpiarError(this.conMensaje, this.errorMensaje);
  }

  limpiarTocados() {
    this.tocados.nombre = false;
    this.tocados.correo = false;
    this.tocados.telefono = false;
    this.tocados.motivo = false;
    this.tocados.mensaje = false;
  }

  salirModoEdicion() {
    this.idEditando = null;
    this.tituloForm.textContent = 'Contacto';
    this.textoBtnEnviar.textContent = 'Enviar mensaje';
    this.btnCancelar.hidden = true;
    this.formContacto.reset();
    this.conTelefono.required = false;
    this.limpiarTocados();
    this.limpiarTodosLosErrores();
    this.actualizarContador();
  }

  async enviarMensaje(evento) {
    evento.preventDefault();

    this.tocados.nombre = true;
    this.tocados.correo = true;
    this.tocados.telefono = true;
    this.tocados.motivo = true;
    this.tocados.mensaje = true;

    const nombreValido = this.comprobarNombre();
    const correoValido = this.comprobarCorreo();
    const telefonoValido = this.comprobarTelefono();
    const motivoValido = this.comprobarMotivo();
    const mensajeValido = this.comprobarMensaje();

    if (!nombreValido) {
      this.conNombre.focus();
      return;
    }
    if (!correoValido) {
      this.conCorreo.focus();
      return;
    }
    if (!telefonoValido) {
      this.conTelefono.focus();
      return;
    }
    if (!motivoValido) {
      this.conMotivo.focus();
      return;
    }
    if (!mensajeValido) {
      this.conMensaje.focus();
      return;
    }

    const datosMensaje = {
      nombre: this.conNombre.value.trim(),
      correo: this.conCorreo.value.trim(),
      telefono: this.conTelefono.value.trim(),
      prefieroLlamada: this.conLlamada.checked,
      motivo: this.conMotivo.value,
      mensaje: this.conMensaje.value.trim()
    };

    if (this.estadoContacto) {
      this.estadoContacto.textContent = this.idEditando !== null ? 'Guardando cambios...' : 'Enviando mensaje...';
    }

    try {
      if (this.idEditando !== null) {
        await actualizar('mensajes', this.idEditando, datosMensaje);
        this.salirModoEdicion();
      } else {
        await crear('mensajes', datosMensaje);
        this.formContacto.reset();
        this.conTelefono.required = false;
        this.limpiarTocados();
        this.actualizarContador();
      }

      localStorage.setItem('contacto_nombre', datosMensaje.nombre);
      localStorage.setItem('contacto_correo', datosMensaje.correo);
      localStorage.setItem('contacto_telefono', datosMensaje.telefono);

      await this.cargarMensajes();
    } catch {
      if (this.estadoContacto) {
        this.estadoContacto.textContent = 'Error al enviar el mensaje al servidor. Inténtalo de nuevo.';
      }
    }
  }

  async alHacerClicEnLista(evento) {
    const boton = evento.target;
    if (boton.tagName !== 'BUTTON') {
      return;
    }

    const accion = boton.dataset.accion;
    const id = Number(boton.dataset.id);

    if (accion === 'borrar') {
      if (!sesion.obtener()) {
        return;
      }

      if (confirm('¿Seguro que quieres borrar este mensaje?')) {
        if (this.estadoContacto) {
          this.estadoContacto.textContent = 'Eliminando mensaje...';
        }
        try {
          await borrar('mensajes', id);
          if (this.idEditando === id) {
            this.salirModoEdicion();
          }
          await this.cargarMensajes();
        } catch {
          if (this.estadoContacto) {
            this.estadoContacto.textContent = 'Error al eliminar el mensaje en el servidor.';
          }
        }
      }
    }

    if (accion === 'editar') {
      if (this.estadoContacto) {
        this.estadoContacto.textContent = 'Cargando mensaje...';
      }

      try {
        const mensaje = await obtenerPorId('mensajes', id);

        this.limpiarTodosLosErrores();
        this.limpiarTocados();

        this.conNombre.value = mensaje.nombre;
        this.conCorreo.value = mensaje.correo;
        this.conTelefono.value = mensaje.telefono;
        this.conLlamada.checked = mensaje.prefieroLlamada;
        this.conTelefono.required = mensaje.prefieroLlamada;
        this.conMotivo.value = mensaje.motivo;
        this.conMensaje.value = mensaje.mensaje;
        this.actualizarContador();

        this.idEditando = id;
        this.tituloForm.textContent = `Editando mensaje de: ${mensaje.nombre}`;
        this.textoBtnEnviar.textContent = 'Guardar cambios';
        this.btnCancelar.hidden = false;
        if (this.estadoContacto) {
          this.estadoContacto.textContent = '';
        }
        this.conNombre.focus();
      } catch {
        if (this.estadoContacto) {
          this.estadoContacto.textContent = 'Error al cargar el mensaje desde el servidor.';
        }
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
