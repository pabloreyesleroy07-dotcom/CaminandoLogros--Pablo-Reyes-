const CLAVE_SESION = 'usuario_sesion';

// lee, guarda y avisa de los cambios de la sesion simulada en sessionStorage
export class Sesion {
  constructor() {
    this.oyentes = new Set();
  }

  obtener() {
    const guardado = sessionStorage.getItem(CLAVE_SESION);
    if (!guardado) {
      return null;
    }

    try {
      return JSON.parse(guardado);
    } catch {
      sessionStorage.removeItem(CLAVE_SESION);
      return null;
    }
  }

  haySesion() {
    return Boolean(this.obtener());
  }

  iniciar(usuario) {
    const datosSesion = {
      id: usuario.id,
      nombreUsuario: usuario.nombreUsuario,
      correo: usuario.correo
    };
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(datosSesion));
    this.notificar();
  }

  cerrar() {
    sessionStorage.removeItem(CLAVE_SESION);
    this.notificar();
  }

  alCambiar(oyente) {
    this.oyentes.add(oyente);
    return () => this.oyentes.delete(oyente);
  }

  notificar() {
    this.oyentes.forEach((oyente) => oyente());
  }
}

export const sesion = new Sesion();
