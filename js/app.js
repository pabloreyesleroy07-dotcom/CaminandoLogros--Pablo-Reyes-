import { Router } from './router.js';
import { sesion } from './sesion.js';
import { VistaExplorar } from './vistas/vistaExplorar.js';
import { VistaJuego } from './vistas/vistaJuego.js';
import { VistaLogros } from './vistas/vistaLogros.js';
import { VistaUsuarios } from './vistas/vistaUsuarios.js';
import { VistaContacto } from './vistas/vistaContacto.js';
import { VistaCrearRun } from './vistas/vistaCrearRun.js';
import { VistaMisRuns } from './vistas/vistaMisRuns.js';
import { VistaNoEncontrada } from './vistas/vistaNoEncontrada.js';

// alterna el tema claro/oscuro cambiando data-theme en <html>
function iniciarTema() {
  const btnTema = document.getElementById('btn-tema');
  const temaGuardado = localStorage.getItem('tema');

  if (temaGuardado === 'light' || temaGuardado === 'dark') {
    document.documentElement.dataset.theme = temaGuardado;
  }

  if (!btnTema) {
    return;
  }

  btnTema.addEventListener('click', () => {
    const oscuroSistema = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const temaActual = document.documentElement.dataset.theme || (oscuroSistema ? 'dark' : 'light');
    const nuevoTema = temaActual === 'dark' ? 'light' : 'dark';

    document.documentElement.dataset.theme = nuevoTema;
    localStorage.setItem('tema', nuevoTema);
  });
}

// pinta en la barra superior el enlace de acceso o el nombre del usuario conectado
function actualizarCabeceraSesion() {
  const navSesion = document.getElementById('nav-sesion');
  if (!navSesion) {
    return;
  }

  navSesion.innerHTML = '';
  const usuario = sesion.obtener();

  if (usuario) {
    const saludo = document.createElement('span');
    saludo.className = 'main-nav__link';
    saludo.textContent = `Hola, ${usuario.nombreUsuario} `;

    const botonSalir = document.createElement('button');
    botonSalir.type = 'button';
    botonSalir.className = 'button button--secondary';
    botonSalir.textContent = 'Cerrar sesión';
    botonSalir.addEventListener('click', () => sesion.cerrar());

    navSesion.appendChild(saludo);
    navSesion.appendChild(botonSalir);
  } else {
    const enlaceLogin = document.createElement('a');
    enlaceLogin.className = 'main-nav__link';
    enlaceLogin.href = '#/usuarios';
    enlaceLogin.textContent = 'Iniciar sesión';
    navSesion.appendChild(enlaceLogin);
  }
}

function iniciarAplicacion() {
  iniciarTema();
  actualizarCabeceraSesion();
  sesion.alCambiar(actualizarCabeceraSesion);

  const contenedor = document.getElementById('app');
  const anuncio = document.getElementById('anuncio-ruta');

  if (!contenedor) {
    return;
  }

  const router = new Router({
    rutas: [
      { ruta: '/explorar', vista: new VistaExplorar(), seccion: '/explorar' },
      { ruta: '/juego/:id', vista: new VistaJuego(), seccion: '/explorar' },
      { ruta: '/logros/:juegoId', vista: new VistaLogros(), seccion: '/explorar' },
      { ruta: '/usuarios', vista: new VistaUsuarios(), seccion: '/usuarios' },
      { ruta: '/contacto', vista: new VistaContacto(), seccion: '/contacto' },
      {
        ruta: '/crear-run',
        vista: new VistaCrearRun(),
        seccion: '/crear-run',
        requiereSesion: true
      },
      {
        ruta: '/mis-runs',
        vista: new VistaMisRuns(),
        seccion: '/mis-runs',
        requiereSesion: true
      }
    ],
    contenedor,
    vistaNoEncontrada: new VistaNoEncontrada(),
    anuncio
  });

  router.iniciar();
}

iniciarAplicacion();
