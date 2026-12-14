function normalizarIds(lista = []) {
  return [...new Set(lista.map(Number).filter((id) => Number.isInteger(id) && id > 0))];
}

// modelo de una run: guarda referencias al catalogo y los logros objetivo y completados
export class Run {
  constructor({
    id = null,
    usuarioId = null,
    juegoId = null,
    nombre = '',
    dificultad = '',
    logrosObjetivo = [],
    logrosCompletados = [],
    fechaCreacion = new Date().toISOString()
  } = {}) {
    this.id = id;
    this.usuarioId = usuarioId === null ? null : Number(usuarioId);
    this.juegoId = juegoId === null ? null : Number(juegoId);
    this.nombre = nombre;
    this.dificultad = dificultad;
    this.logrosObjetivo = normalizarIds(logrosObjetivo);
    this.logrosCompletados = normalizarIds(logrosCompletados)
      .filter((logroId) => this.logrosObjetivo.includes(logroId));
    this.fechaCreacion = fechaCreacion;
  }

  contarCompletados() {
    return this.logrosCompletados.length;
  }

  porcentaje() {
    if (this.logrosObjetivo.length === 0) {
      return 0;
    }
    return Math.round((this.contarCompletados() / this.logrosObjetivo.length) * 100);
  }

  estaCompletado(logroId) {
    return this.logrosCompletados.includes(Number(logroId));
  }

  alternarCompletado(logroId) {
    const id = Number(logroId);
    if (!this.logrosObjetivo.includes(id)) {
      return false;
    }

    if (this.estaCompletado(id)) {
      this.logrosCompletados = this.logrosCompletados.filter((item) => item !== id);
    } else {
      this.logrosCompletados.push(id);
    }
    return true;
  }

  aJSON() {
    const datos = {
      usuarioId: this.usuarioId,
      juegoId: this.juegoId,
      nombre: this.nombre,
      dificultad: this.dificultad,
      logrosObjetivo: [...this.logrosObjetivo],
      logrosCompletados: [...this.logrosCompletados],
      fechaCreacion: this.fechaCreacion
    };

    if (this.id !== null) {
      datos.id = this.id;
    }

    return datos;
  }

  static desdeJSON(datos) {
    return new Run(datos);
  }
}
