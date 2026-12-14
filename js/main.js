import {
  pintarJuegos,
  pintarDetalleJuego,
  pintarUsuarios,
  pintarMensajes,
  pintarLogrosPerdibles,
  pintarResumenCategorias,
  pintaContenedorLogros,
  contarLogrosPorCategoria
} from './ui.js';
import { obtenerTodos, obtenerPorId, crear, actualizar, borrar } from './almacen.js';
import {
  validarObligatorio,
  validarLongitud,
  validarEmail,
  validarPassword,
  validarRepetirPassword,
  validarFechaNacimiento,
  validarCondiciones,
  validarTelefono
} from './validacion.js';

const CLAVE_SESION = 'usuario_sesion';
let alCambiarSesion = null;

// marca el campo como invalido para css y lectores de pantalla y escribe el aviso
function mostrarError(campo, spanError, mensaje) {
  campo.setAttribute('aria-invalid', 'true');
  spanError.textContent = mensaje;
}

// quita el estado de error y vacia el texto del aviso
function limpiarError(campo, spanError) {
  campo.removeAttribute('aria-invalid');
  spanError.textContent = '';
}

// lee el usuario activo de sessionStorage
function obtenerUsuarioSesion() {
  const guardado = sessionStorage.getItem(CLAVE_SESION);
  if (!guardado) {
    return null;
  }
  return JSON.parse(guardado);
}

// guarda el usuario en sessionStorage y refresca la cabecera
function iniciarUsuarioSesion(usuario) {
  const datosSesion = {
    id: usuario.id,
    nombreUsuario: usuario.nombreUsuario,
    correo: usuario.correo
  };
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(datosSesion));
  actualizarCabeceraSesion();
  if (alCambiarSesion) {
    alCambiarSesion();
  }
}

// elimina la sesion activa y refresca la cabecera sin recargar
function cerrarUsuarioSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
  actualizarCabeceraSesion();
  if (alCambiarSesion) {
    alCambiarSesion();
  }
}

// pinta en la barra superior el enlace de acceso o el nombre del usuario conectado
function actualizarCabeceraSesion() {
  const navSesion = document.getElementById('nav-sesion');
  if (!navSesion) {
    return;
  }

  navSesion.innerHTML = '';
  const usuario = obtenerUsuarioSesion();

  if (usuario) {
    const saludo = document.createElement('span');
    saludo.className = 'main-nav__link';
    saludo.textContent = `Hola, ${usuario.nombreUsuario} `;

    const botonSalir = document.createElement('button');
    botonSalir.type = 'button';
    botonSalir.className = 'button button--secondary';
    botonSalir.textContent = 'Cerrar sesión';
    botonSalir.addEventListener('click', cerrarUsuarioSesion);

    navSesion.appendChild(saludo);
    navSesion.appendChild(botonSalir);
  } else {
    const enlaceLogin = document.createElement('a');
    enlaceLogin.className = 'main-nav__link';
    enlaceLogin.href = 'usuarios.html#seccion-login';
    enlaceLogin.textContent = 'Iniciar sesión';
    navSesion.appendChild(enlaceLogin);
  }
}

actualizarCabeceraSesion();

// alterna el tema claro/oscuro cambiando data-theme en <html>
const btnTema = document.getElementById('btn-tema');
const temaGuardado = localStorage.getItem('tema');

if (temaGuardado === 'light' || temaGuardado === 'dark') {
  document.documentElement.dataset.theme = temaGuardado;
}

if (btnTema) {
  btnTema.addEventListener('click', () => {
    const oscuroSistema = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const temaActual = document.documentElement.dataset.theme || (oscuroSistema ? 'dark' : 'light');
    const nuevoTema = temaActual === 'dark' ? 'light' : 'dark';

    document.documentElement.dataset.theme = nuevoTema;
    localStorage.setItem('tema', nuevoTema);
  });
}

// carga del fichero de texto plano con fetch y response.text() en index.html
const textoAyuda = document.getElementById('texto-ayuda');

async function cargarTextoAyuda() {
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

cargarTextoAyuda();

// catalogo principal con busqueda, filtro y ordenacion en servidor (index.html)
const listaJuegos = document.getElementById('lista-juegos');
const estadoCatalogo = document.getElementById('estado-catalogo');
const formBuscador = document.getElementById('form-buscador');
const inputBusqueda = document.getElementById('input-busqueda');
const filtroGenero = document.getElementById('filtro-genero');
const ordenJuegos = document.getElementById('orden-juegos');

async function cargarCatalogo() {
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

if (listaJuegos) {
  let temporizadorBusqueda = null;

  if (formBuscador) {
    formBuscador.addEventListener('submit', (evento) => {
      evento.preventDefault();
      cargarCatalogo();
    });
  }

  if (inputBusqueda) {
    inputBusqueda.addEventListener('input', () => {
      clearTimeout(temporizadorBusqueda);
      temporizadorBusqueda = setTimeout(cargarCatalogo, 200);
    });
  }

  if (filtroGenero) {
    filtroGenero.addEventListener('change', cargarCatalogo);
  }

  if (ordenJuegos) {
    ordenJuegos.addEventListener('change', cargarCatalogo);
  }

  cargarCatalogo();
}

// ficha de juego y logros asociados desde el servidor (juego.html)
const detalleJuego = document.getElementById('detalle-juego');
const listaLogrosJuego = document.getElementById('lista-logros-juego');
const listaLogrosPerdibles = document.getElementById('lista-logros-perdibles');
const resumenCategorias = document.getElementById('resumen-categorias');
const estadoJuego = document.getElementById('estado-juego');

async function cargarDetalleJuego() {
  if (!detalleJuego || !listaLogrosJuego) {
    return;
  }

  const parametrosUrl = new URLSearchParams(window.location.search);
  const idJuego = Number(parametrosUrl.get('id'));

  if (!idJuego) {
    pintarDetalleJuego(null, [], detalleJuego, listaLogrosJuego);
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

    pintarDetalleJuego(juegoSeleccionado, logrosAsociados, detalleJuego, listaLogrosJuego);

    if (listaLogrosPerdibles) {
      pintarLogrosPerdibles(logrosPerdibles, listaLogrosPerdibles);
    }

    if (resumenCategorias) {
      const conteoCategorias = contarLogrosPorCategoria(logrosAsociados);
      pintarResumenCategorias(conteoCategorias, resumenCategorias);
    }
  } catch (error) {
    if (error.message.includes('404')) {
      if (estadoJuego) {
        estadoJuego.textContent = '';
      }
      pintarDetalleJuego(null, [], detalleJuego, listaLogrosJuego);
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

cargarDetalleJuego();

// listado completo de logros por juego desde el servidor (logros.html)
const contenedorLogros = document.getElementById('contenedor-logros');
const estadoLogros = document.getElementById('estado-logros');

async function cargarVistaLogros() {
  if (!contenedorLogros) {
    return;
  }

  if (estadoLogros) {
    estadoLogros.textContent = 'Cargando logros...';
  }

  const parametrosUrl = new URLSearchParams(window.location.search);
  const juegoId = Number(parametrosUrl.get('juegoId'));
  const parametrosConsulta = new URLSearchParams();
  parametrosConsulta.set('juegoId', juegoId);

  try {
    const logrosFiltrados = await obtenerTodos('logros', parametrosConsulta);
    if (estadoLogros) {
      estadoLogros.textContent = '';
    }
    pintaContenedorLogros(logrosFiltrados, contenedorLogros);
  } catch {
    contenedorLogros.innerHTML = '';
    if (estadoLogros) {
      estadoLogros.textContent = 'Error al conectar con el servidor al cargar los logros.';
    }
  }
}

cargarVistaLogros();

// logica de inicio de sesion simulado, registro y listado de usuarios (usuarios.html)
const formLogin = document.getElementById('form-login');
const formRegistro = document.getElementById('form-registro');
const listaUsuarios = document.getElementById('lista-usuarios');
const estadoUsuarios = document.getElementById('estado-usuarios');

if (formRegistro && listaUsuarios) {
  const regUsuario = document.getElementById('reg-usuario');
  const regCorreo = document.getElementById('reg-correo');
  const regPassword = document.getElementById('reg-password');
  const regRepetir = document.getElementById('reg-repetir');
  const regFecha = document.getElementById('reg-fecha');
  const regCondiciones = document.getElementById('reg-condiciones');

  const campoRegPassword = document.getElementById('campo-reg-password');
  const campoRegRepetir = document.getElementById('campo-reg-repetir');

  const errorUsuario = document.getElementById('error-reg-usuario');
  const errorCorreo = document.getElementById('error-reg-correo');
  const errorPassword = document.getElementById('error-reg-password');
  const errorRepetir = document.getElementById('error-reg-repetir');
  const errorFecha = document.getElementById('error-reg-fecha');
  const errorCondiciones = document.getElementById('error-reg-condiciones');

  const tituloForm = document.getElementById('titulo-form-registro');
  const btnGuardar = document.getElementById('btn-guardar-usuario');
  const textoBtnGuardar = btnGuardar.querySelector('span');
  const btnCancelar = document.getElementById('btn-cancelar-edicion');

  let idEditando = null;
  const tocados = {};

  async function cargarUsuarios() {
    if (estadoUsuarios) {
      estadoUsuarios.textContent = 'Cargando usuarios...';
    }

    try {
      const usuarios = await obtenerTodos('usuarios');
      const sesion = obtenerUsuarioSesion();

      if (estadoUsuarios) {
        estadoUsuarios.textContent = sesion
          ? `Sesión activa (${sesion.nombreUsuario}): puedes editar y borrar usuarios.`
          : 'Inicia sesión arriba para habilitar el borrado de usuarios.';
      }

      pintarUsuarios(usuarios, listaUsuarios, Boolean(sesion));
    } catch {
      listaUsuarios.innerHTML = '';
      if (estadoUsuarios) {
        estadoUsuarios.textContent = 'Error al conectar con el servidor al cargar los usuarios.';
      }
    }
  }

  alCambiarSesion = cargarUsuarios;

  if (formLogin) {
    const loginUsuario = document.getElementById('login-usuario');
    const loginCorreo = document.getElementById('login-correo');
    const errorLoginUsuario = document.getElementById('error-login-usuario');
    const errorLoginCorreo = document.getElementById('error-login-correo');
    const estadoLogin = document.getElementById('estado-login');
    const tocadosLogin = {};

    function comprobarLoginUsuario() {
      let error = validarObligatorio(loginUsuario.value);
      if (!error) {
        error = validarLongitud(loginUsuario.value, loginUsuario.minLength, loginUsuario.maxLength);
      }
      if (error) {
        mostrarError(loginUsuario, errorLoginUsuario, error);
        return false;
      }
      limpiarError(loginUsuario, errorLoginUsuario);
      return true;
    }

    function comprobarLoginCorreo() {
      let error = validarObligatorio(loginCorreo.value);
      if (!error) {
        error = validarEmail(loginCorreo.value);
      }
      if (error) {
        mostrarError(loginCorreo, errorLoginCorreo, error);
        return false;
      }
      limpiarError(loginCorreo, errorLoginCorreo);
      return true;
    }

    loginUsuario.addEventListener('blur', () => {
      tocadosLogin.usuario = true;
      comprobarLoginUsuario();
    });
    loginUsuario.addEventListener('input', () => {
      if (tocadosLogin.usuario) {
        comprobarLoginUsuario();
      }
    });

    loginCorreo.addEventListener('blur', () => {
      tocadosLogin.correo = true;
      comprobarLoginCorreo();
    });
    loginCorreo.addEventListener('input', () => {
      if (tocadosLogin.correo) {
        comprobarLoginCorreo();
      }
    });

    formLogin.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      estadoLogin.textContent = '';

      tocadosLogin.usuario = true;
      tocadosLogin.correo = true;

      const usuarioValido = comprobarLoginUsuario();
      const correoValido = comprobarLoginCorreo();

      if (!usuarioValido) {
        loginUsuario.focus();
        return;
      }
      if (!correoValido) {
        loginCorreo.focus();
        return;
      }

      estadoLogin.textContent = 'Comprobando credenciales...';

      const parametros = new URLSearchParams();
      parametros.set('nombreUsuario', loginUsuario.value.trim());
      parametros.set('correo', loginCorreo.value.trim());

      try {
        const coincidencias = await obtenerTodos('usuarios', parametros);

        if (coincidencias.length === 0) {
          estadoLogin.textContent = 'Acceso denegado: no coincide ningún usuario con ese correo.';
          return;
        }

        formLogin.reset();
        tocadosLogin.usuario = false;
        tocadosLogin.correo = false;
        estadoLogin.textContent = '';
        iniciarUsuarioSesion(coincidencias[0]);
      } catch {
        estadoLogin.textContent = 'Error al conectar con el servidor para iniciar sesión.';
      }
    });
  }

  function comprobarUsuario() {
    let error = null;
    if (regUsuario.required) {
      error = validarObligatorio(regUsuario.value);
    }
    if (!error) {
      error = validarLongitud(regUsuario.value, regUsuario.minLength, regUsuario.maxLength);
    }
    if (error) {
      mostrarError(regUsuario, errorUsuario, error);
      return false;
    }
    limpiarError(regUsuario, errorUsuario);
    return true;
  }

  function comprobarCorreo() {
    let error = null;
    if (regCorreo.required) {
      error = validarObligatorio(regCorreo.value);
    }
    if (!error) {
      error = validarEmail(regCorreo.value);
    }
    if (error) {
      mostrarError(regCorreo, errorCorreo, error);
      return false;
    }
    limpiarError(regCorreo, errorCorreo);
    return true;
  }

  function comprobarPassword() {
    if (idEditando !== null) {
      limpiarError(regPassword, errorPassword);
      return true;
    }
    let error = null;
    if (regPassword.required) {
      error = validarObligatorio(regPassword.value);
    }
    if (!error && regPassword.value !== '') {
      error = validarPassword(regPassword.value);
    }
    if (error) {
      mostrarError(regPassword, errorPassword, error);
      return false;
    }
    limpiarError(regPassword, errorPassword);
    return true;
  }

  function comprobarRepetir() {
    if (idEditando !== null) {
      limpiarError(regRepetir, errorRepetir);
      return true;
    }
    let error = null;
    if (regRepetir.required) {
      error = validarObligatorio(regRepetir.value);
    }
    if (!error) {
      error = validarRepetirPassword(regRepetir.value, regPassword.value);
    }
    if (error) {
      mostrarError(regRepetir, errorRepetir, error);
      return false;
    }
    limpiarError(regRepetir, errorRepetir);
    return true;
  }

  function comprobarFecha() {
    let error = null;
    if (regFecha.required) {
      error = validarObligatorio(regFecha.value);
    }
    if (!error) {
      error = validarFechaNacimiento(regFecha.value);
    }
    if (error) {
      mostrarError(regFecha, errorFecha, error);
      return false;
    }
    limpiarError(regFecha, errorFecha);
    return true;
  }

  function comprobarCondiciones() {
    const error = validarCondiciones(regCondiciones.checked);
    if (error) {
      mostrarError(regCondiciones, errorCondiciones, error);
      return false;
    }
    limpiarError(regCondiciones, errorCondiciones);
    return true;
  }

  function limpiarTodosLosErrores() {
    limpiarError(regUsuario, errorUsuario);
    limpiarError(regCorreo, errorCorreo);
    limpiarError(regPassword, errorPassword);
    limpiarError(regRepetir, errorRepetir);
    limpiarError(regFecha, errorFecha);
    limpiarError(regCondiciones, errorCondiciones);
  }

  function limpiarTocados() {
    tocados.usuario = false;
    tocados.correo = false;
    tocados.password = false;
    tocados.repetir = false;
    tocados.fecha = false;
    tocados.condiciones = false;
  }

  function salirModoEdicion() {
    idEditando = null;
    tituloForm.textContent = 'Registro de usuario';
    textoBtnGuardar.textContent = 'Registrar usuario';
    btnCancelar.hidden = true;
    if (campoRegPassword) {
      campoRegPassword.hidden = false;
    }
    if (campoRegRepetir) {
      campoRegRepetir.hidden = false;
    }
    formRegistro.reset();
    limpiarTocados();
    limpiarTodosLosErrores();
  }

  regUsuario.addEventListener('blur', () => {
    tocados.usuario = true;
    comprobarUsuario();
  });
  regUsuario.addEventListener('input', () => {
    if (tocados.usuario) {
      comprobarUsuario();
    }
  });

  regCorreo.addEventListener('blur', () => {
    tocados.correo = true;
    comprobarCorreo();
  });
  regCorreo.addEventListener('input', () => {
    if (tocados.correo) {
      comprobarCorreo();
    }
  });

  regPassword.addEventListener('blur', () => {
    tocados.password = true;
    comprobarPassword();
  });
  regPassword.addEventListener('input', () => {
    if (tocados.password) {
      comprobarPassword();
    }
    if (tocados.repetir) {
      comprobarRepetir();
    }
  });

  regRepetir.addEventListener('blur', () => {
    tocados.repetir = true;
    comprobarRepetir();
  });
  regRepetir.addEventListener('input', () => {
    if (tocados.repetir) {
      comprobarRepetir();
    }
  });

  regFecha.addEventListener('blur', () => {
    tocados.fecha = true;
    comprobarFecha();
  });
  regFecha.addEventListener('input', () => {
    if (tocados.fecha) {
      comprobarFecha();
    }
  });

  regCondiciones.addEventListener('change', () => {
    tocados.condiciones = true;
    comprobarCondiciones();
  });

  btnCancelar.addEventListener('click', salirModoEdicion);

  formRegistro.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    tocados.usuario = true;
    tocados.correo = true;
    tocados.password = true;
    tocados.repetir = true;
    tocados.fecha = true;
    tocados.condiciones = true;

    const usuarioValido = comprobarUsuario();
    const correoValido = comprobarCorreo();
    const passwordValida = comprobarPassword();
    const repetirValido = comprobarRepetir();
    const fechaValida = comprobarFecha();
    const condicionesValidas = comprobarCondiciones();

    if (!usuarioValido) {
      regUsuario.focus();
      return;
    }
    if (!correoValido) {
      regCorreo.focus();
      return;
    }
    if (!passwordValida) {
      regPassword.focus();
      return;
    }
    if (!repetirValido) {
      regRepetir.focus();
      return;
    }
    if (!fechaValida) {
      regFecha.focus();
      return;
    }
    if (!condicionesValidas) {
      regCondiciones.focus();
      return;
    }

    const datosUsuario = {
      nombreUsuario: regUsuario.value.trim(),
      correo: regCorreo.value.trim(),
      fechaNacimiento: regFecha.value,
      condiciones: regCondiciones.checked
    };

    if (estadoUsuarios) {
      estadoUsuarios.textContent = idEditando !== null ? 'Guardando cambios...' : 'Registrando usuario...';
    }

    try {
      if (idEditando !== null) {
        await actualizar('usuarios', idEditando, datosUsuario);
        salirModoEdicion();
      } else {
        await crear('usuarios', datosUsuario);
        formRegistro.reset();
        limpiarTocados();
      }

      await cargarUsuarios();
    } catch {
      if (estadoUsuarios) {
        estadoUsuarios.textContent = 'Error al guardar el usuario en el servidor. Inténtalo de nuevo.';
      }
    }
  });

  listaUsuarios.addEventListener('click', async (evento) => {
    const boton = evento.target;
    if (boton.tagName !== 'BUTTON') {
      return;
    }

    const accion = boton.dataset.accion;
    const id = Number(boton.dataset.id);

    if (accion === 'borrar') {
      if (!obtenerUsuarioSesion()) {
        return;
      }

      if (confirm('¿Seguro que quieres borrar este usuario?')) {
        if (estadoUsuarios) {
          estadoUsuarios.textContent = 'Eliminando usuario...';
        }
        try {
          await borrar('usuarios', id);
          if (idEditando === id) {
            salirModoEdicion();
          }
          await cargarUsuarios();
        } catch {
          if (estadoUsuarios) {
            estadoUsuarios.textContent = 'Error al eliminar el usuario en el servidor.';
          }
        }
      }
    }

    if (accion === 'editar') {
      if (estadoUsuarios) {
        estadoUsuarios.textContent = 'Cargando datos del usuario...';
      }

      try {
        const usuario = await obtenerPorId('usuarios', id);

        limpiarTodosLosErrores();
        limpiarTocados();

        regUsuario.value = usuario.nombreUsuario;
        regCorreo.value = usuario.correo;
        regFecha.value = usuario.fechaNacimiento;
        regCondiciones.checked = usuario.condiciones;
        regPassword.value = '';
        regRepetir.value = '';

        if (campoRegPassword) {
          campoRegPassword.hidden = true;
        }
        if (campoRegRepetir) {
          campoRegRepetir.hidden = true;
        }

        idEditando = id;
        tituloForm.textContent = `Editando usuario: ${usuario.nombreUsuario}`;
        textoBtnGuardar.textContent = 'Guardar cambios';
        btnCancelar.hidden = false;
        if (estadoUsuarios) {
          estadoUsuarios.textContent = '';
        }
        regUsuario.focus();
      } catch {
        if (estadoUsuarios) {
          estadoUsuarios.textContent = 'Error al cargar el usuario desde el servidor.';
        }
      }
    }
  });

  cargarUsuarios();
}

// logica del formulario de contacto y mensajes enviados (contacto.html)
const formContacto = document.getElementById('form-contacto');
const listaMensajes = document.getElementById('lista-mensajes');
const estadoContacto = document.getElementById('estado-contacto');

if (formContacto && listaMensajes) {
  const conNombre = document.getElementById('con-nombre');
  const conCorreo = document.getElementById('con-correo');
  const conTelefono = document.getElementById('con-telefono');
  const conLlamada = document.getElementById('con-llamar');
  const conMotivo = document.getElementById('con-motivo');
  const conMensaje = document.getElementById('con-mensaje');

  const errorNombre = document.getElementById('error-con-nombre');
  const errorCorreo = document.getElementById('error-con-correo');
  const errorTelefono = document.getElementById('error-con-telefono');
  const errorMotivo = document.getElementById('error-con-motivo');
  const errorMensaje = document.getElementById('error-con-mensaje');
  const contadorMensaje = document.getElementById('contador-mensaje');

  const tituloForm = document.getElementById('titulo-form-contacto');
  const btnEnviar = document.getElementById('btn-enviar-contacto');
  const textoBtnEnviar = btnEnviar.querySelector('span');
  const btnCancelar = document.getElementById('btn-cancelar-contacto');

  let idEditando = null;
  const tocados = {};

  async function cargarMensajes() {
    if (estadoContacto) {
      estadoContacto.textContent = 'Cargando mensajes...';
    }

    try {
      const mensajes = await obtenerTodos('mensajes');
      const sesion = obtenerUsuarioSesion();

      if (estadoContacto) {
        estadoContacto.textContent = sesion
          ? `Sesión activa (${sesion.nombreUsuario}): puedes editar y borrar mensajes.`
          : 'Inicia sesión para habilitar el borrado de mensajes.';
      }

      pintarMensajes(mensajes, listaMensajes, Boolean(sesion));
    } catch {
      listaMensajes.innerHTML = '';
      if (estadoContacto) {
        estadoContacto.textContent = 'Error al conectar con el servidor al cargar los mensajes.';
      }
    }
  }

  alCambiarSesion = cargarMensajes;

  // recuerda nombre y correo guardados de un envio anterior
  const nombreGuardado = localStorage.getItem('contacto_nombre');
  const correoGuardado = localStorage.getItem('contacto_correo');
  const telefonoGuardado = localStorage.getItem('contacto_telefono');
  if (nombreGuardado) {
    conNombre.value = nombreGuardado;
  }
  if (correoGuardado) {
    conCorreo.value = correoGuardado;
  }
  if (telefonoGuardado) {
    conTelefono.value = telefonoGuardado;
  }

  function actualizarContador() {
    const escritos = conMensaje.value.length;
    const maximo = conMensaje.maxLength;
    contadorMensaje.textContent = `${escritos} / ${maximo} caracteres`;
  }

  conMensaje.addEventListener('input', actualizarContador);
  actualizarContador();

  function comprobarNombre() {
    let error = null;
    if (conNombre.required) {
      error = validarObligatorio(conNombre.value);
    }
    if (!error) {
      error = validarLongitud(conNombre.value, conNombre.minLength, conNombre.maxLength);
    }
    if (error) {
      mostrarError(conNombre, errorNombre, error);
      return false;
    }
    limpiarError(conNombre, errorNombre);
    return true;
  }

  function comprobarCorreo() {
    let error = null;
    if (conCorreo.required) {
      error = validarObligatorio(conCorreo.value);
    }
    if (!error) {
      error = validarEmail(conCorreo.value);
    }
    if (error) {
      mostrarError(conCorreo, errorCorreo, error);
      return false;
    }
    limpiarError(conCorreo, errorCorreo);
    return true;
  }

  function comprobarTelefono() {
    const error = validarTelefono(conTelefono.value, conLlamada.checked);
    if (error) {
      mostrarError(conTelefono, errorTelefono, error);
      return false;
    }
    limpiarError(conTelefono, errorTelefono);
    return true;
  }

  function comprobarMotivo() {
    let error = null;
    if (conMotivo.required) {
      error = validarObligatorio(conMotivo.value);
    }
    if (error) {
      mostrarError(conMotivo, errorMotivo, error);
      return false;
    }
    limpiarError(conMotivo, errorMotivo);
    return true;
  }

  function comprobarMensaje() {
    let error = null;
    if (conMensaje.required) {
      error = validarObligatorio(conMensaje.value);
    }
    if (!error) {
      error = validarLongitud(conMensaje.value, conMensaje.minLength, conMensaje.maxLength);
    }
    if (error) {
      mostrarError(conMensaje, errorMensaje, error);
      return false;
    }
    limpiarError(conMensaje, errorMensaje);
    return true;
  }

  function limpiarTodosLosErrores() {
    limpiarError(conNombre, errorNombre);
    limpiarError(conCorreo, errorCorreo);
    limpiarError(conTelefono, errorTelefono);
    limpiarError(conMotivo, errorMotivo);
    limpiarError(conMensaje, errorMensaje);
  }

  function limpiarTocados() {
    tocados.nombre = false;
    tocados.correo = false;
    tocados.telefono = false;
    tocados.motivo = false;
    tocados.mensaje = false;
  }

  function salirModoEdicion() {
    idEditando = null;
    tituloForm.textContent = 'Contacto';
    textoBtnEnviar.textContent = 'Enviar mensaje';
    btnCancelar.hidden = true;
    formContacto.reset();
    conTelefono.required = false;
    limpiarTocados();
    limpiarTodosLosErrores();
    actualizarContador();
  }

  conNombre.addEventListener('blur', () => {
    tocados.nombre = true;
    comprobarNombre();
  });
  conNombre.addEventListener('input', () => {
    if (tocados.nombre) {
      comprobarNombre();
    }
  });

  conCorreo.addEventListener('blur', () => {
    tocados.correo = true;
    comprobarCorreo(); {
      localStorage.setItem('contacto_correo', conCorreo.valueve());
    }
  });
  conCorreo.addEventListener('input', () => {
    if (tocados.correo) {
      comprobarCorreo();
    }
  });

  conTelefono.addEventListener('blur', () => {
    tocados.telefono = true;
    comprobarTelefono();
  });
  conTelefono.addEventListener('input', () => {
    if (tocados.telefono) {
      comprobarTelefono();
    }
  });

  conLlamada.addEventListener('change', () => {
    conTelefono.required = conLlamada.checked;
    tocados.telefono = true;
    comprobarTelefono();
  });

  conMotivo.addEventListener('blur', () => {
    tocados.motivo = true;
    comprobarMotivo();
  });
  conMotivo.addEventListener('change', () => {
    if (tocados.motivo) {
      comprobarMotivo();
    }
  });

  conMensaje.addEventListener('blur', () => {
    tocados.mensaje = true;
    comprobarMensaje();
  });
  conMensaje.addEventListener('input', () => {
    if (tocados.mensaje) {
      comprobarMensaje();
    }
  });

  btnCancelar.addEventListener('click', salirModoEdicion);

  formContacto.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    tocados.nombre = true;
    tocados.correo = true;
    tocados.telefono = true;
    tocados.motivo = true;
    tocados.mensaje = true;

    const nombreValido = comprobarNombre();
    const correoValido = comprobarCorreo();
    const telefonoValido = comprobarTelefono();
    const motivoValido = comprobarMotivo();
    const mensajeValido = comprobarMensaje();

    if (!nombreValido) {
      conNombre.focus();
      return;
    }
    if (!correoValido) {
      conCorreo.focus();
      return;
    }
    if (!telefonoValido) {
      conTelefono.focus();
      return;
    }
    if (!motivoValido) {
      conMotivo.focus();
      return;
    }
    if (!mensajeValido) {
      conMensaje.focus();
      return;
    }

    const datosMensaje = {
      nombre: conNombre.value.trim(),
      correo: conCorreo.value.trim(),
      telefono: conTelefono.value.trim(),
      prefieroLlamada: conLlamada.checked,
      motivo: conMotivo.value,
      mensaje: conMensaje.value.trim()
    };

    if (estadoContacto) {
      estadoContacto.textContent = idEditando !== null ? 'Guardando cambios...' : 'Enviando mensaje...';
    }

    try {
      if (idEditando !== null) {
        await actualizar('mensajes', idEditando, datosMensaje);
        salirModoEdicion();
      } else {
        await crear('mensajes', datosMensaje);
        formContacto.reset();
        conTelefono.required = false;
        limpiarTocados();
        actualizarContador();
      }

      localStorage.setItem('contacto_nombre', datosMensaje.nombre);
      localStorage.setItem('contacto_correo', datosMensaje.correo);
      localStorage.setItem('contacto_telefono', datosMensaje.telefono);

      await cargarMensajes();
    } catch {
      if (estadoContacto) {
        estadoContacto.textContent = 'Error al enviar el mensaje al servidor. Inténtalo de nuevo.';
      }
    }
  });

  listaMensajes.addEventListener('click', async (evento) => {
    const boton = evento.target;
    if (boton.tagName !== 'BUTTON') {
      return;
    }

    const accion = boton.dataset.accion;
    const id = Number(boton.dataset.id);

    if (accion === 'borrar') {
      if (!obtenerUsuarioSesion()) {
        return;
      }

      if (confirm('¿Seguro que quieres borrar este mensaje?')) {
        if (estadoContacto) {
          estadoContacto.textContent = 'Eliminando mensaje...';
        }
        try {
          await borrar('mensajes', id);
          if (idEditando === id) {
            salirModoEdicion();
          }
          await cargarMensajes();
        } catch {
          if (estadoContacto) {
            estadoContacto.textContent = 'Error al eliminar el mensaje en el servidor.';
          }
        }
      }
    }

    if (accion === 'editar') {
      if (estadoContacto) {
        estadoContacto.textContent = 'Cargando mensaje...';
      }

      try {
        const mensaje = await obtenerPorId('mensajes', id);

        limpiarTodosLosErrores();
        limpiarTocados();

        conNombre.value = mensaje.nombre;
        conCorreo.value = mensaje.correo;
        conTelefono.value = mensaje.telefono;
        conLlamada.checked = mensaje.prefieroLlamada;
        conTelefono.required = mensaje.prefieroLlamada;
        conMotivo.value = mensaje.motivo;
        conMensaje.value = mensaje.mensaje;
        actualizarContador();

        idEditando = id;
        tituloForm.textContent = `Editando mensaje de: ${mensaje.nombre}`;
        textoBtnEnviar.textContent = 'Guardar cambios';
        btnCancelar.hidden = false;
        if (estadoContacto) {
          estadoContacto.textContent = '';
        }
        conNombre.focus();
      } catch {
        if (estadoContacto) {
          estadoContacto.textContent = 'Error al cargar el mensaje desde el servidor.';
        }
      }
    }
  });

  cargarMensajes();
}