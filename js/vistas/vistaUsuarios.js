import { Vista } from './vista.js';
import { obtenerTodos, obtenerPorId, crear, actualizar, borrar } from '../almacen.js';
import {
  validarObligatorio,
  validarLongitud,
  validarEmail,
  validarPassword,
  validarRepetirPassword,
  validarFechaNacimiento,
  validarCondiciones
} from '../validacion.js';
import { pintarUsuarios, mostrarError, limpiarError } from '../ui.js';
import { sesion } from '../sesion.js';

// vista de login, registro, edicion y listado de usuarios
export class VistaUsuarios extends Vista {
  constructor() {
    super('Usuarios');
    this.idEditando = null;
    this.tocados = {};
    this.tocadosLogin = {};
    this.quitarOyenteSesion = null;
    this.tokenCarga = 0;
  }

  plantilla() {
    return `
      <h1>Gestión de usuarios</h1>

      <section id="seccion-login" class="panel panel--narrow" aria-labelledby="titulo-form-login">
        <h2 id="titulo-form-login">Iniciar sesión</h2>

        <form id="form-login" class="stack" novalidate>
          <div class="field">
            <label class="field__label" for="login-usuario">Nombre de usuario</label>
            <input
              class="input"
              type="text"
              id="login-usuario"
              name="nombreUsuario"
              autocomplete="username"
              required
              minlength="3"
              maxlength="20"
              aria-describedby="error-login-usuario"
            >
            <span id="error-login-usuario" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field">
            <label class="field__label" for="login-correo">Correo electrónico</label>
            <input
              class="input"
              type="email"
              id="login-correo"
              name="correo"
              autocomplete="email"
              required
              aria-describedby="error-login-correo"
            >
            <span id="error-login-correo" class="field__error" aria-live="polite"></span>
          </div>

          <p id="estado-login" class="field__error" role="status" aria-live="polite"></p>

          <div class="panel__actions">
            <button type="submit" id="btn-iniciar-sesion" class="button">
              <span>Entrar</span>
            </button>
          </div>
        </form>
      </section>

      <section class="panel panel--narrow" aria-labelledby="titulo-form-registro">
        <h2 id="titulo-form-registro">Registro de usuario</h2>

        <form id="form-registro" class="stack" novalidate>
          <div class="field">
            <label class="field__label" for="reg-usuario">Nombre de usuario</label>
            <input
              class="input"
              type="text"
              id="reg-usuario"
              name="nombreUsuario"
              autocomplete="username"
              required
              minlength="3"
              maxlength="20"
              aria-describedby="error-reg-usuario"
            >
            <span id="error-reg-usuario" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field">
            <label class="field__label" for="reg-correo">Correo electrónico</label>
            <input
              class="input"
              type="email"
              id="reg-correo"
              name="correo"
              autocomplete="email"
              required
              aria-describedby="error-reg-correo"
            >
            <span id="error-reg-correo" class="field__error" aria-live="polite"></span>
          </div>

          <div id="campo-reg-password" class="field">
            <label class="field__label" for="reg-password">Contraseña</label>
            <input
              class="input"
              type="password"
              id="reg-password"
              name="password"
              autocomplete="new-password"
              required
              minlength="8"
              aria-describedby="error-reg-password"
            >
            <span id="error-reg-password" class="field__error" aria-live="polite"></span>
          </div>

          <div id="campo-reg-repetir" class="field">
            <label class="field__label" for="reg-repetir">Repetir contraseña</label>
            <input
              class="input"
              type="password"
              id="reg-repetir"
              name="repetirPassword"
              autocomplete="new-password"
              required
              minlength="8"
              aria-describedby="error-reg-repetir"
            >
            <span id="error-reg-repetir" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field">
            <label class="field__label" for="reg-fecha">Fecha de nacimiento</label>
            <input
              class="input"
              type="date"
              id="reg-fecha"
              name="fechaNacimiento"
              autocomplete="bday"
              required
              aria-describedby="error-reg-fecha"
            >
            <span id="error-reg-fecha" class="field__error" aria-live="polite"></span>
          </div>

          <div class="field field--checkbox">
            <label class="field__label" for="reg-condiciones">
              <input
                class="checkbox"
                type="checkbox"
                id="reg-condiciones"
                name="condiciones"
                required
                aria-describedby="error-reg-condiciones"
              >
              Acepto las condiciones de uso
            </label>
            <span id="error-reg-condiciones" class="field__error" aria-live="polite"></span>
          </div>

          <div class="panel__actions">
            <button type="submit" id="btn-guardar-usuario" class="button">
              <span>Registrar usuario</span>
            </button>
            <button type="button" id="btn-cancelar-edicion" class="button button--secondary" hidden>
              <span>Cancelar edición</span>
            </button>
          </div>
        </form>
      </section>

      <section class="stack" aria-labelledby="titulo-listado-usuarios">
        <h2 id="titulo-listado-usuarios">Usuarios</h2>
        <div id="estado-usuarios" role="status" aria-live="polite"></div>
        <div id="lista-usuarios" class="stack"></div>
      </section>
    `;
  }

  enganchar() {
    this.formLogin = this.contenedor.querySelector('#form-login');
    this.loginUsuario = this.contenedor.querySelector('#login-usuario');
    this.loginCorreo = this.contenedor.querySelector('#login-correo');
    this.errorLoginUsuario = this.contenedor.querySelector('#error-login-usuario');
    this.errorLoginCorreo = this.contenedor.querySelector('#error-login-correo');
    this.estadoLogin = this.contenedor.querySelector('#estado-login');

    this.formRegistro = this.contenedor.querySelector('#form-registro');
    this.listaUsuarios = this.contenedor.querySelector('#lista-usuarios');
    this.estadoUsuarios = this.contenedor.querySelector('#estado-usuarios');

    this.regUsuario = this.contenedor.querySelector('#reg-usuario');
    this.regCorreo = this.contenedor.querySelector('#reg-correo');
    this.regPassword = this.contenedor.querySelector('#reg-password');
    this.regRepetir = this.contenedor.querySelector('#reg-repetir');
    this.regFecha = this.contenedor.querySelector('#reg-fecha');
    this.regCondiciones = this.contenedor.querySelector('#reg-condiciones');

    this.campoRegPassword = this.contenedor.querySelector('#campo-reg-password');
    this.campoRegRepetir = this.contenedor.querySelector('#campo-reg-repetir');

    this.errorUsuario = this.contenedor.querySelector('#error-reg-usuario');
    this.errorCorreo = this.contenedor.querySelector('#error-reg-correo');
    this.errorPassword = this.contenedor.querySelector('#error-reg-password');
    this.errorRepetir = this.contenedor.querySelector('#error-reg-repetir');
    this.errorFecha = this.contenedor.querySelector('#error-reg-fecha');
    this.errorCondiciones = this.contenedor.querySelector('#error-reg-condiciones');

    this.tituloFormRegistro = this.contenedor.querySelector('#titulo-form-registro');
    this.btnGuardarUsuario = this.contenedor.querySelector('#btn-guardar-usuario');
    this.textoBtnGuardar = this.btnGuardarUsuario.querySelector('span');
    this.btnCancelarEdicion = this.contenedor.querySelector('#btn-cancelar-edicion');

    this.idEditando = null;
    this.tocados = {};
    this.tocadosLogin = {};

    this.loginUsuario.addEventListener('blur', () => {
      this.tocadosLogin.usuario = true;
      this.comprobarLoginUsuario();
    });
    this.loginUsuario.addEventListener('input', () => {
      if (this.tocadosLogin.usuario) {
        this.comprobarLoginUsuario();
      }
    });

    this.loginCorreo.addEventListener('blur', () => {
      this.tocadosLogin.correo = true;
      this.comprobarLoginCorreo();
    });
    this.loginCorreo.addEventListener('input', () => {
      if (this.tocadosLogin.correo) {
        this.comprobarLoginCorreo();
      }
    });

    this.formLogin.addEventListener('submit', (evento) => this.enviarLogin(evento));

    this.regUsuario.addEventListener('blur', () => {
      this.tocados.usuario = true;
      this.comprobarUsuario();
    });
    this.regUsuario.addEventListener('input', () => {
      if (this.tocados.usuario) {
        this.comprobarUsuario();
      }
    });

    this.regCorreo.addEventListener('blur', () => {
      this.tocados.correo = true;
      this.comprobarCorreo();
    });
    this.regCorreo.addEventListener('input', () => {
      if (this.tocados.correo) {
        this.comprobarCorreo();
      }
    });

    this.regPassword.addEventListener('blur', () => {
      this.tocados.password = true;
      this.comprobarPassword();
    });
    this.regPassword.addEventListener('input', () => {
      if (this.tocados.password) {
        this.comprobarPassword();
      }
      if (this.tocados.repetir) {
        this.comprobarRepetir();
      }
    });

    this.regRepetir.addEventListener('blur', () => {
      this.tocados.repetir = true;
      this.comprobarRepetir();
    });
    this.regRepetir.addEventListener('input', () => {
      if (this.tocados.repetir) {
        this.comprobarRepetir();
      }
    });

    this.regFecha.addEventListener('blur', () => {
      this.tocados.fecha = true;
      this.comprobarFecha();
    });
    this.regFecha.addEventListener('input', () => {
      if (this.tocados.fecha) {
        this.comprobarFecha();
      }
    });

    this.regCondiciones.addEventListener('change', () => {
      this.tocados.condiciones = true;
      this.comprobarCondiciones();
    });

    this.btnCancelarEdicion.addEventListener('click', () => this.salirModoEdicion());

    this.formRegistro.addEventListener('submit', (evento) => this.enviarRegistro(evento));

    this.listaUsuarios.addEventListener('click', (evento) => this.alHacerClicEnLista(evento));

    this.quitarOyenteSesion = sesion.alCambiar(() => {
      this.cargarUsuarios();
    });
  }

  async cargar() {
    await this.cargarUsuarios();
  }

  async cargarUsuarios() {
    const token = ++this.tokenCarga;
    const listaUsuarios = this.listaUsuarios;
    const estadoUsuarios = this.estadoUsuarios;

    if (!listaUsuarios) {
      return;
    }

    if (estadoUsuarios) {
      estadoUsuarios.textContent = 'Cargando usuarios...';
    }

    try {
      const usuarios = await obtenerTodos('usuarios');

      if (token !== this.tokenCarga) {
        return;
      }

      const usuarioSesion = sesion.obtener();

      if (estadoUsuarios) {
        estadoUsuarios.textContent = usuarioSesion
          ? `Sesión activa (${usuarioSesion.nombreUsuario}): puedes editar y borrar usuarios.`
          : 'Inicia sesión arriba para habilitar el borrado de usuarios.';
      }

      pintarUsuarios(usuarios, listaUsuarios, Boolean(usuarioSesion));
    } catch {
      if (token !== this.tokenCarga) {
        return;
      }

      listaUsuarios.innerHTML = '';
      if (estadoUsuarios) {
        estadoUsuarios.textContent = 'Error al conectar con el servidor al cargar los usuarios.';
      }
    }
  }

  comprobarLoginUsuario() {
    let error = validarObligatorio(this.loginUsuario.value);
    if (!error) {
      error = validarLongitud(this.loginUsuario.value, this.loginUsuario.minLength, this.loginUsuario.maxLength);
    }
    if (error) {
      mostrarError(this.loginUsuario, this.errorLoginUsuario, error);
      return false;
    }
    limpiarError(this.loginUsuario, this.errorLoginUsuario);
    return true;
  }

  comprobarLoginCorreo() {
    let error = validarObligatorio(this.loginCorreo.value);
    if (!error) {
      error = validarEmail(this.loginCorreo.value);
    }
    if (error) {
      mostrarError(this.loginCorreo, this.errorLoginCorreo, error);
      return false;
    }
    limpiarError(this.loginCorreo, this.errorLoginCorreo);
    return true;
  }

  async enviarLogin(evento) {
    evento.preventDefault();
    this.estadoLogin.textContent = '';

    this.tocadosLogin.usuario = true;
    this.tocadosLogin.correo = true;

    const usuarioValido = this.comprobarLoginUsuario();
    const correoValido = this.comprobarLoginCorreo();

    if (!usuarioValido) {
      this.loginUsuario.focus();
      return;
    }
    if (!correoValido) {
      this.loginCorreo.focus();
      return;
    }

    this.estadoLogin.textContent = 'Comprobando credenciales...';

    const parametros = new URLSearchParams();
    parametros.set('nombreUsuario', this.loginUsuario.value.trim());
    parametros.set('correo', this.loginCorreo.value.trim());

    try {
      const coincidencias = await obtenerTodos('usuarios', parametros);

      if (coincidencias.length === 0) {
        this.estadoLogin.textContent = 'Acceso denegado: no coincide ningún usuario con ese correo.';
        return;
      }

      this.formLogin.reset();
      this.tocadosLogin.usuario = false;
      this.tocadosLogin.correo = false;
      this.estadoLogin.textContent = '';
      sesion.iniciar(coincidencias[0]);
    } catch {
      this.estadoLogin.textContent = 'Error al conectar con el servidor para iniciar sesión.';
    }
  }

  comprobarUsuario() {
    let error = null;
    if (this.regUsuario.required) {
      error = validarObligatorio(this.regUsuario.value);
    }
    if (!error) {
      error = validarLongitud(this.regUsuario.value, this.regUsuario.minLength, this.regUsuario.maxLength);
    }
    if (error) {
      mostrarError(this.regUsuario, this.errorUsuario, error);
      return false;
    }
    limpiarError(this.regUsuario, this.errorUsuario);
    return true;
  }

  comprobarCorreo() {
    let error = null;
    if (this.regCorreo.required) {
      error = validarObligatorio(this.regCorreo.value);
    }
    if (!error) {
      error = validarEmail(this.regCorreo.value);
    }
    if (error) {
      mostrarError(this.regCorreo, this.errorCorreo, error);
      return false;
    }
    limpiarError(this.regCorreo, this.errorCorreo);
    return true;
  }

  comprobarPassword() {
    if (this.idEditando !== null) {
      limpiarError(this.regPassword, this.errorPassword);
      return true;
    }
    let error = null;
    if (this.regPassword.required) {
      error = validarObligatorio(this.regPassword.value);
    }
    if (!error && this.regPassword.value !== '') {
      error = validarPassword(this.regPassword.value);
    }
    if (error) {
      mostrarError(this.regPassword, this.errorPassword, error);
      return false;
    }
    limpiarError(this.regPassword, this.errorPassword);
    return true;
  }

  comprobarRepetir() {
    if (this.idEditando !== null) {
      limpiarError(this.regRepetir, this.errorRepetir);
      return true;
    }
    let error = null;
    if (this.regRepetir.required) {
      error = validarObligatorio(this.regRepetir.value);
    }
    if (!error) {
      error = validarRepetirPassword(this.regRepetir.value, this.regPassword.value);
    }
    if (error) {
      mostrarError(this.regRepetir, this.errorRepetir, error);
      return false;
    }
    limpiarError(this.regRepetir, this.errorRepetir);
    return true;
  }

  comprobarFecha() {
    let error = null;
    if (this.regFecha.required) {
      error = validarObligatorio(this.regFecha.value);
    }
    if (!error) {
      error = validarFechaNacimiento(this.regFecha.value);
    }
    if (error) {
      mostrarError(this.regFecha, this.errorFecha, error);
      return false;
    }
    limpiarError(this.regFecha, this.errorFecha);
    return true;
  }

  comprobarCondiciones() {
    const error = validarCondiciones(this.regCondiciones.checked);
    if (error) {
      mostrarError(this.regCondiciones, this.errorCondiciones, error);
      return false;
    }
    limpiarError(this.regCondiciones, this.errorCondiciones);
    return true;
  }

  limpiarTodosLosErrores() {
    limpiarError(this.regUsuario, this.errorUsuario);
    limpiarError(this.regCorreo, this.errorCorreo);
    limpiarError(this.regPassword, this.errorPassword);
    limpiarError(this.regRepetir, this.errorRepetir);
    limpiarError(this.regFecha, this.errorFecha);
    limpiarError(this.regCondiciones, this.errorCondiciones);
  }

  limpiarTocados() {
    this.tocados.usuario = false;
    this.tocados.correo = false;
    this.tocados.password = false;
    this.tocados.repetir = false;
    this.tocados.fecha = false;
    this.tocados.condiciones = false;
  }

  salirModoEdicion() {
    this.idEditando = null;
    this.tituloFormRegistro.textContent = 'Registro de usuario';
    this.textoBtnGuardar.textContent = 'Registrar usuario';
    this.btnCancelarEdicion.hidden = true;
    if (this.campoRegPassword) {
      this.campoRegPassword.hidden = false;
    }
    if (this.campoRegRepetir) {
      this.campoRegRepetir.hidden = false;
    }
    this.formRegistro.reset();
    this.limpiarTocados();
    this.limpiarTodosLosErrores();
  }

  async enviarRegistro(evento) {
    evento.preventDefault();

    this.tocados.usuario = true;
    this.tocados.correo = true;
    this.tocados.password = true;
    this.tocados.repetir = true;
    this.tocados.fecha = true;
    this.tocados.condiciones = true;

    const usuarioValido = this.comprobarUsuario();
    const correoValido = this.comprobarCorreo();
    const passwordValida = this.comprobarPassword();
    const repetirValido = this.comprobarRepetir();
    const fechaValida = this.comprobarFecha();
    const condicionesValidas = this.comprobarCondiciones();

    if (!usuarioValido) {
      this.regUsuario.focus();
      return;
    }
    if (!correoValido) {
      this.regCorreo.focus();
      return;
    }
    if (!passwordValida) {
      this.regPassword.focus();
      return;
    }
    if (!repetirValido) {
      this.regRepetir.focus();
      return;
    }
    if (!fechaValida) {
      this.regFecha.focus();
      return;
    }
    if (!condicionesValidas) {
      this.regCondiciones.focus();
      return;
    }

    const datosUsuario = {
      nombreUsuario: this.regUsuario.value.trim(),
      correo: this.regCorreo.value.trim(),
      fechaNacimiento: this.regFecha.value,
      condiciones: this.regCondiciones.checked
    };

    if (this.estadoUsuarios) {
      this.estadoUsuarios.textContent = this.idEditando !== null ? 'Guardando cambios...' : 'Registrando usuario...';
    }

    try {
      if (this.idEditando !== null) {
        await actualizar('usuarios', this.idEditando, datosUsuario);
        this.salirModoEdicion();
      } else {
        await crear('usuarios', datosUsuario);
        this.formRegistro.reset();
        this.limpiarTocados();
      }

      await this.cargarUsuarios();
    } catch {
      if (this.estadoUsuarios) {
        this.estadoUsuarios.textContent = 'Error al guardar el usuario en el servidor. Inténtalo de nuevo.';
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

      if (confirm('¿Seguro que quieres borrar este usuario?')) {
        if (this.estadoUsuarios) {
          this.estadoUsuarios.textContent = 'Eliminando usuario...';
        }
        try {
          await borrar('usuarios', id);
          if (this.idEditando === id) {
            this.salirModoEdicion();
          }
          await this.cargarUsuarios();
        } catch {
          if (this.estadoUsuarios) {
            this.estadoUsuarios.textContent = 'Error al eliminar el usuario en el servidor.';
          }
        }
      }
    }

    if (accion === 'editar') {
      if (this.estadoUsuarios) {
        this.estadoUsuarios.textContent = 'Cargando datos del usuario...';
      }

      try {
        const usuario = await obtenerPorId('usuarios', id);

        this.limpiarTodosLosErrores();
        this.limpiarTocados();

        this.regUsuario.value = usuario.nombreUsuario;
        this.regCorreo.value = usuario.correo;
        this.regFecha.value = usuario.fechaNacimiento;
        this.regCondiciones.checked = usuario.condiciones;
        this.regPassword.value = '';
        this.regRepetir.value = '';

        if (this.campoRegPassword) {
          this.campoRegPassword.hidden = true;
        }
        if (this.campoRegRepetir) {
          this.campoRegRepetir.hidden = true;
        }

        this.idEditando = id;
        this.tituloFormRegistro.textContent = `Editando usuario: ${usuario.nombreUsuario}`;
        this.textoBtnGuardar.textContent = 'Guardar cambios';
        this.btnCancelarEdicion.hidden = false;
        if (this.estadoUsuarios) {
          this.estadoUsuarios.textContent = '';
        }
        this.regUsuario.focus();
      } catch {
        if (this.estadoUsuarios) {
          this.estadoUsuarios.textContent = 'Error al cargar el usuario desde el servidor.';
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
