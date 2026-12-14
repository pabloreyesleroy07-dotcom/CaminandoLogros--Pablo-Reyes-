// clase base de las vistas de la SPA: pinta la plantilla, engancha eventos y carga datos
export class Vista {
  constructor(titulo = '') {
    this.titulo = titulo;
  }

  async montar(contenedor, contexto) {
    this.contenedor = contenedor;
    this.contexto = contexto;
    contenedor.innerHTML = this.plantilla(contexto);
    this.enganchar(contexto);
    await this.cargar(contexto);
  }

  plantilla() {
    return '';
  }

  enganchar() {}

  async cargar() {}

  desmontar() {}
}
